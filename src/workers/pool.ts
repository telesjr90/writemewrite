import { WorkerMessage, WorkerResponse } from '../types/worker';
import { logging as logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';
import { optimizeWorkerCount } from '../performance/optimizations';

class WorkerPool {
    private workers: Worker[] = [];
    private taskQueue: Array<{
        message: WorkerMessage;
        resolve: (value: any) => void;
        reject: (error: Error) => void;
    }> = [];
    private activeWorkers: Set<Worker> = new Set();
    private workerCount: number;

    constructor() {
        this.workerCount = optimizeWorkerCount();
        this.initializeWorkers();
    }

    private initializeWorkers() {
        for (let i = 0; i < this.workerCount; i++) {
            const worker = new Worker(new URL('./analyzer.worker.ts', import.meta.url));
            
            worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
                this.handleWorkerMessage(worker, event.data);
            };

            worker.onerror = (error) => {
                this.handleWorkerError(worker, error);
            };

            this.workers.push(worker);
        }

        logger.info('Worker pool initialized', { workerCount: this.workerCount });
    }

    async processTask(message: WorkerMessage): Promise<any> {
        performanceMonitor.startMeasurement(`worker-task-${message.id}`);

        return new Promise((resolve, reject) => {
            this.taskQueue.push({ message, resolve, reject });
            this.assignTasks();
        });
    }

    private assignTasks() {
        while (this.taskQueue.length > 0 && this.activeWorkers.size < this.workers.length) {
            const availableWorker = this.workers.find(w => !this.activeWorkers.has(w));
            if (!availableWorker) break;

            const task = this.taskQueue.shift();
            if (!task) break;

            this.activeWorkers.add(availableWorker);
            availableWorker.postMessage(task.message);

            logger.debug('Task assigned to worker', {
                taskId: task.message.id,
                workerId: this.workers.indexOf(availableWorker)
            });
        }
    }

    private handleWorkerMessage(worker: Worker, response: WorkerResponse) {
        this.activeWorkers.delete(worker);
        performanceMonitor.endMeasurement(`worker-task-${response.id}`);

        const task = this.taskQueue.find(t => t.message.id === response.id);
        if (task) {
            if (response.error) {
                task.reject(new Error(response.error));
            } else {
                task.resolve(response.result);
            }
        }

        this.assignTasks();
    }

    private handleWorkerError(worker: Worker, error: ErrorEvent) {
        logger.error('Worker error', {
            error,
            workerId: this.workers.indexOf(worker)
        });

        this.activeWorkers.delete(worker);
        this.replaceWorker(worker);
        this.assignTasks();
    }

    private replaceWorker(failedWorker: Worker) {
        const index = this.workers.indexOf(failedWorker);
        failedWorker.terminate();

        const newWorker = new Worker(new URL('./analyzer.worker.ts', import.meta.url));
        newWorker.onmessage = (event) => this.handleWorkerMessage(newWorker, event.data);
        newWorker.onerror = (error) => this.handleWorkerError(newWorker, error);

        this.workers[index] = newWorker;
        logger.info('Worker replaced', { workerId: index });
    }

    terminate() {
        this.workers.forEach(worker => worker.terminate());
        this.workers = [];
        this.taskQueue = [];
        this.activeWorkers.clear();
        logger.info('Worker pool terminated');
    }
}

export const workerPool = new WorkerPool(); 