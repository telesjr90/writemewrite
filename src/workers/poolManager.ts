import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';
import { Worker } from 'worker_threads';
import { EventEmitter } from 'events';
import type { WorkerMetrics, WorkerHealth, WorkerTask } from '../types/worker';

interface PoolOptions {
    minWorkers?: number;
    maxWorkers?: number;
    idleTimeout?: number;
    taskTimeout?: number;
    healthCheckInterval?: number;
}

interface WorkerInfo {
    worker: Worker;
    id: number;
    busy: boolean;
    taskCount: number;
    lastActive: number;
    health: WorkerHealth;
    metrics: WorkerMetrics;
}

export class WorkerPoolManager extends EventEmitter {
    private workers: Map<number, WorkerInfo>;
    private taskQueue: WorkerTask[];
    private workerScript: string;
    private nextWorkerId: number;
    private options: Required<PoolOptions>;
    private healthCheckInterval: NodeJS.Timeout | null;

    constructor(workerScript: string, options: PoolOptions = {}) {
        super();
        this.workers = new Map();
        this.taskQueue = [];
        this.workerScript = workerScript;
        this.nextWorkerId = 1;
        this.healthCheckInterval = null;

        this.options = {
            minWorkers: options.minWorkers ?? 2,
            maxWorkers: options.maxWorkers ?? 8,
            idleTimeout: options.idleTimeout ?? 60000, // 1 minute
            taskTimeout: options.taskTimeout ?? 30000, // 30 seconds
            healthCheckInterval: options.healthCheckInterval ?? 10000 // 10 seconds
        };

        this.initialize();
    }

    private async initialize(): Promise<void> {
        const measurementId = 'pool-initialization';
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Create initial worker pool
            for (let i = 0; i < this.options.minWorkers; i++) {
                await this.createWorker();
            }

            // Start health monitoring
            this.startHealthCheck();

            logger.info('Worker pool initialized', {
                minWorkers: this.options.minWorkers,
                maxWorkers: this.options.maxWorkers
            });

        } catch (error) {
            logger.error('Worker pool initialization error', { error });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private async createWorker(): Promise<WorkerInfo> {
        const worker = new Worker(this.workerScript);
        const id = this.nextWorkerId++;

        const workerInfo: WorkerInfo = {
            worker,
            id,
            busy: false,
            taskCount: 0,
            lastActive: Date.now(),
            health: {
                status: 'healthy',
                lastCheck: Date.now(),
                errorCount: 0,
                responseTime: 0
            },
            metrics: {
                taskCount: 0,
                successCount: 0,
                errorCount: 0,
                averageProcessingTime: 0,
                memoryUsage: 0,
                cpuUsage: 0
            }
        };

        worker.on('message', (message: any) => {
            this.handleWorkerMessage(workerInfo, message);
        });

        worker.on('error', (error: Error) => {
            this.handleWorkerError(workerInfo, error);
        });

        worker.on('exit', (code: number) => {
            this.handleWorkerExit(workerInfo, code);
        });

        this.workers.set(id, workerInfo);
        
        logger.debug('Worker created', { workerId: id });
        
        return workerInfo;
    }

    private startHealthCheck(): void {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
        }

        this.healthCheckInterval = setInterval(
            () => this.checkWorkersHealth(),
            this.options.healthCheckInterval
        );
    }

    private async checkWorkersHealth(): Promise<void> {
        const measurementId = 'health-check';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const checks = Array.from(this.workers.values()).map(async worker => {
                const startTime = Date.now();
                
                try {
                    await this.sendHealthCheck(worker);
                    
                    worker.health.status = 'healthy';
                    worker.health.lastCheck = Date.now();
                    worker.health.responseTime = Date.now() - startTime;
                    
                    // Reset error count on successful health check
                    worker.health.errorCount = 0;

                } catch (error) {
                    worker.health.status = 'unhealthy';
                    worker.health.errorCount++;
                    
                    logger.warn('Worker health check failed', {
                        workerId: worker.id,
                        error,
                        errorCount: worker.health.errorCount
                    });

                    // Terminate worker if too many errors
                    if (worker.health.errorCount >= 3) {
                        await this.terminateWorker(worker);
                    }
                }
            });

            await Promise.all(checks);

            // Scale workers based on health and load
            await this.scaleWorkers();

            logger.debug('Health check complete', {
                workerCount: this.workers.size,
                healthyWorkers: Array.from(this.workers.values())
                    .filter(w => w.health.status === 'healthy').length
            });

        } catch (error) {
            logger.error('Health check error', { error });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private async sendHealthCheck(worker: WorkerInfo): Promise<void> {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('Health check timeout'));
            }, 5000);

            worker.worker.postMessage({ type: 'health-check' });

            const handler = (message: any) => {
                if (message.type === 'health-check-response') {
                    clearTimeout(timeout);
                    worker.worker.removeListener('message', handler);
                    resolve();
                }
            };

            worker.worker.on('message', handler);
        });
    }

    private async scaleWorkers(): Promise<void> {
        const activeWorkers = Array.from(this.workers.values())
            .filter(w => w.health.status === 'healthy');
        
        const busyWorkers = activeWorkers.filter(w => w.busy);
        const utilization = busyWorkers.length / activeWorkers.length;

        // Scale up if high utilization
        if (utilization > 0.8 && this.workers.size < this.options.maxWorkers) {
            await this.createWorker();
        }

        // Scale down if low utilization
        if (utilization < 0.2 && this.workers.size > this.options.minWorkers) {
            const idleWorkers = activeWorkers
                .filter(w => !w.busy)
                .sort((a, b) => a.lastActive - b.lastActive);

            if (idleWorkers.length > 0) {
                await this.terminateWorker(idleWorkers[0]);
            }
        }
    }

    private async terminateWorker(worker: WorkerInfo): Promise<void> {
        try {
            await worker.worker.terminate();
            this.workers.delete(worker.id);
            
            logger.info('Worker terminated', { workerId: worker.id });

            // Create new worker if below minimum
            if (this.workers.size < this.options.minWorkers) {
                await this.createWorker();
            }

        } catch (error) {
            logger.error('Worker termination error', {
                error,
                workerId: worker.id
            });
        }
    }

    private handleWorkerMessage(worker: WorkerInfo, message: any): void {
        worker.lastActive = Date.now();

        switch (message.type) {
            case 'task-complete':
                this.handleTaskComplete(worker, message);
                break;
            case 'task-error':
                this.handleTaskError(worker, message);
                break;
            case 'metrics-update':
                this.updateWorkerMetrics(worker, message.metrics);
                break;
            default:
                logger.warn('Unknown worker message', {
                    workerId: worker.id,
                    messageType: message.type
                });
        }
    }

    private handleTaskComplete(worker: WorkerInfo, message: any): void {
        worker.busy = false;
        worker.metrics.successCount++;
        worker.metrics.taskCount++;
        
        // Update average processing time
        const processingTime = Date.now() - message.startTime;
        worker.metrics.averageProcessingTime = (
            worker.metrics.averageProcessingTime * (worker.metrics.taskCount - 1) +
            processingTime
        ) / worker.metrics.taskCount;

        this.emit('task-complete', {
            workerId: worker.id,
            taskId: message.taskId,
            result: message.result,
            processingTime
        });

        // Process next task if available
        this.processNextTask();
    }

    private handleTaskError(worker: WorkerInfo, message: any): void {
        worker.busy = false;
        worker.metrics.errorCount++;
        worker.metrics.taskCount++;

        this.emit('task-error', {
            workerId: worker.id,
            taskId: message.taskId,
            error: message.error
        });

        // Process next task if available
        this.processNextTask();
    }

    private handleWorkerError(worker: WorkerInfo, error: Error): void {
        logger.error('Worker error', {
            workerId: worker.id,
            error
        });

        worker.health.status = 'unhealthy';
        worker.health.errorCount++;
    }

    private handleWorkerExit(worker: WorkerInfo, code: number): void {
        logger.info('Worker exited', {
            workerId: worker.id,
            code
        });

        this.workers.delete(worker.id);

        // Create new worker if below minimum
        if (this.workers.size < this.options.minWorkers) {
            this.createWorker().catch(error => {
                logger.error('Failed to create replacement worker', { error });
            });
        }
    }

    private updateWorkerMetrics(worker: WorkerInfo, metrics: Partial<WorkerMetrics>): void {
        worker.metrics = {
            ...worker.metrics,
            ...metrics
        };
    }

    async executeTask(task: WorkerTask): Promise<any> {
        const measurementId = `task-execution-${task.id}`;
        performanceMonitor.startMeasurement(measurementId);

        try {
            return await new Promise((resolve, reject) => {
                const timeout = setTimeout(() => {
                    reject(new Error('Task timeout'));
                }, this.options.taskTimeout);

                const handler = (event: any) => {
                    if (event.taskId === task.id) {
                        clearTimeout(timeout);
                        this.removeListener('task-complete', handler);
                        this.removeListener('task-error', errorHandler);
                        resolve(event.result);
                    }
                };

                const errorHandler = (event: any) => {
                    if (event.taskId === task.id) {
                        clearTimeout(timeout);
                        this.removeListener('task-complete', handler);
                        this.removeListener('task-error', errorHandler);
                        reject(event.error);
                    }
                };

                this.on('task-complete', handler);
                this.on('task-error', errorHandler);

                this.taskQueue.push(task);
                this.processNextTask();
            });

        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private async processNextTask(): Promise<void> {
        if (this.taskQueue.length === 0) return;

        const availableWorker = Array.from(this.workers.values())
            .find(w => !w.busy && w.health.status === 'healthy');

        if (!availableWorker) return;

        const task = this.taskQueue.shift();
        if (!task) return;

        availableWorker.busy = true;
        availableWorker.worker.postMessage({
            type: 'execute-task',
            task,
            startTime: Date.now()
        });
    }

    getMetrics(): Map<number, WorkerMetrics> {
        const metrics = new Map<number, WorkerMetrics>();
        this.workers.forEach((worker, id) => {
            metrics.set(id, { ...worker.metrics });
        });
        return metrics;
    }

    getHealth(): Map<number, WorkerHealth> {
        const health = new Map<number, WorkerHealth>();
        this.workers.forEach((worker, id) => {
            health.set(id, { ...worker.health });
        });
        return health;
    }

    async shutdown(): Promise<void> {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
            this.healthCheckInterval = null;
        }

        const terminations = Array.from(this.workers.values())
            .map(worker => this.terminateWorker(worker));

        await Promise.all(terminations);
        
        logger.info('Worker pool shut down');
    }
} 