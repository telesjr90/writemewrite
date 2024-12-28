import { WorkerPoolManager } from '../../workers/poolManager';
import { Worker } from 'worker_threads';
import type { WorkerTask } from '../../types/worker';

jest.mock('worker_threads');

describe('WorkerPoolManager', () => {
    let manager: WorkerPoolManager;
    const mockWorkerScript = './worker.js';

    beforeEach(() => {
        jest.clearAllMocks();
        manager = new WorkerPoolManager(mockWorkerScript, {
            minWorkers: 2,
            maxWorkers: 4,
            healthCheckInterval: 1000
        });
    });

    afterEach(async () => {
        await manager.shutdown();
    });

    it('should initialize with minimum number of workers', () => {
        expect(Worker).toHaveBeenCalledTimes(2);
        expect(manager.getHealth().size).toBe(2);
    });

    it('should execute tasks using available workers', async () => {
        const task: WorkerTask = {
            id: 'test-task',
            type: 'test',
            data: { value: 42 }
        };

        const mockWorker = Worker.mock.instances[0];
        const mockResult = { success: true };

        // Simulate worker response
        setTimeout(() => {
            mockWorker.emit('message', {
                type: 'task-complete',
                taskId: task.id,
                result: mockResult,
                startTime: Date.now() - 100
            });
        }, 100);

        const result = await manager.executeTask(task);
        expect(result).toEqual(mockResult);
    });

    it('should handle worker errors', async () => {
        const mockWorker = Worker.mock.instances[0];
        const error = new Error('Test error');

        mockWorker.emit('error', error);

        const health = manager.getHealth();
        const workerHealth = Array.from(health.values())[0];
        
        expect(workerHealth.status).toBe('unhealthy');
        expect(workerHealth.errorCount).toBe(1);
    });

    it('should scale workers based on load', async () => {
        const tasks: WorkerTask[] = Array.from({ length: 5 }, (_, i) => ({
            id: `task-${i}`,
            type: 'test',
            data: { value: i }
        }));

        // Execute tasks concurrently
        const executions = tasks.map(task => manager.executeTask(task));

        // Simulate worker responses
        Worker.mock.instances.forEach((mockWorker, index) => {
            setTimeout(() => {
                tasks.slice(index * 2, (index + 1) * 2).forEach(task => {
                    mockWorker.emit('message', {
                        type: 'task-complete',
                        taskId: task.id,
                        result: { value: task.data.value * 2 },
                        startTime: Date.now() - 100
                    });
                });
            }, 100);
        });

        await Promise.all(executions);

        // Should have scaled up to handle load
        expect(Worker).toHaveBeenCalledTimes(4);
    });

    it('should track worker metrics', async () => {
        const task: WorkerTask = {
            id: 'metrics-test',
            type: 'test',
            data: { value: 42 }
        };

        const mockWorker = Worker.mock.instances[0];

        // Simulate worker response with metrics
        setTimeout(() => {
            mockWorker.emit('message', {
                type: 'metrics-update',
                metrics: {
                    taskCount: 1,
                    successCount: 1,
                    errorCount: 0,
                    averageProcessingTime: 100,
                    memoryUsage: 50,
                    cpuUsage: 0.5
                }
            });

            mockWorker.emit('message', {
                type: 'task-complete',
                taskId: task.id,
                result: { success: true },
                startTime: Date.now() - 100
            });
        }, 100);

        await manager.executeTask(task);

        const metrics = manager.getMetrics();
        const workerMetrics = Array.from(metrics.values())[0];

        expect(workerMetrics.taskCount).toBe(1);
        expect(workerMetrics.successCount).toBe(1);
        expect(workerMetrics.errorCount).toBe(0);
        expect(workerMetrics.averageProcessingTime).toBeGreaterThan(0);
    });

    it('should handle task timeouts', async () => {
        const task: WorkerTask = {
            id: 'timeout-test',
            type: 'test',
            data: { value: 42 },
            timeout: 100
        };

        await expect(manager.executeTask(task)).rejects.toThrow('Task timeout');
    });

    it('should maintain minimum number of workers', async () => {
        const mockWorker = Worker.mock.instances[0];
        mockWorker.emit('exit', 0);

        // Wait for worker replacement
        await new Promise(resolve => setTimeout(resolve, 100));

        expect(Worker).toHaveBeenCalledTimes(3); // 2 initial + 1 replacement
        expect(manager.getHealth().size).toBe(2);
    });

    it('should handle health checks', async () => {
        const mockWorker = Worker.mock.instances[0];

        // Simulate health check response
        mockWorker.on('message', (message: any) => {
            if (message.type === 'health-check') {
                mockWorker.emit('message', {
                    type: 'health-check-response'
                });
            }
        });

        // Wait for health check
        await new Promise(resolve => setTimeout(resolve, 1100));

        const health = manager.getHealth();
        const workerHealth = Array.from(health.values())[0];

        expect(workerHealth.status).toBe('healthy');
        expect(workerHealth.responseTime).toBeGreaterThanOrEqual(0);
    });

    it('should prioritize tasks based on priority', async () => {
        const tasks: WorkerTask[] = [
            { id: 'low', type: 'test', data: { value: 1 }, priority: 1 },
            { id: 'high', type: 'test', data: { value: 2 }, priority: 10 }
        ];

        const executionOrder: string[] = [];
        const mockWorker = Worker.mock.instances[0];

        mockWorker.on('message', (message: any) => {
            if (message.type === 'execute-task') {
                executionOrder.push(message.task.id);
                mockWorker.emit('message', {
                    type: 'task-complete',
                    taskId: message.task.id,
                    result: { value: message.task.data.value * 2 },
                    startTime: Date.now() - 100
                });
            }
        });

        await Promise.all(tasks.map(task => manager.executeTask(task)));

        expect(executionOrder[0]).toBe('high');
        expect(executionOrder[1]).toBe('low');
    });

    it('should clean up resources on shutdown', async () => {
        await manager.shutdown();

        Worker.mock.instances.forEach(mockWorker => {
            expect(mockWorker.terminate).toHaveBeenCalled();
        });

        expect(manager.getHealth().size).toBe(0);
    });
}); 