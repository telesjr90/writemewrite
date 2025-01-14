import { ProcessingTask, TaskStatus } from '../../core/ProcessingQueue';
import { WorkerPool } from '../../core/WorkerPool';
import { ProgressTracker } from '../ProgressTracker';

describe('ProgressTracker', () => {
  let progressTracker: ProgressTracker;
  let mockWorkerPool: jest.Mocked<WorkerPool>;

  beforeEach(() => {
    mockWorkerPool = {
      getWorkerStats: jest.fn().mockReturnValue(
        new Map([
          [
            'worker-1',
            { tasksCompleted: 0, successRate: 1, lastActive: new Date() },
          ],
          [
            'worker-2',
            { tasksCompleted: 0, successRate: 1, lastActive: new Date() },
          ],
        ])
      ),
    } as unknown as jest.Mocked<WorkerPool>;

    progressTracker = new ProgressTracker(mockWorkerPool);
  });

  it('should track a new task', () => {
    const task: ProcessingTask = {
      id: 'task-1',
      text: 'test',
      options: {
        maxChunkSize: 1000,
        contextWindow: 100,
        overlapSize: 50,
        parallelProcessing: true,
        maxWorkers: 4,
      },
      status: TaskStatus.QUEUED,
      progress: 0,
      priority: 1,
    };

    progressTracker.trackTask(task);
    const stats = progressTracker.getProgressStats();

    expect(stats.totalTasks).toBe(1);
    expect(stats.completedTasks).toBe(0);
    expect(stats.failedTasks).toBe(0);
  });

  it('should update task progress', () => {
    const task: ProcessingTask = {
      id: 'task-1',
      text: 'test',
      options: {
        maxChunkSize: 1000,
        contextWindow: 100,
        overlapSize: 50,
        parallelProcessing: true,
        maxWorkers: 4,
      },
      status: TaskStatus.QUEUED,
      progress: 0,
      priority: 1,
    };

    progressTracker.trackTask(task);
    progressTracker.updateTaskProgress(
      task.id,
      TaskStatus.PROCESSING,
      'worker-1'
    );
    let stats = progressTracker.getProgressStats();

    expect(stats.taskDistribution['worker-1'].activeTask).toBeDefined();
    expect(stats.activeWorkers).toBe(1);

    progressTracker.updateTaskProgress(
      task.id,
      TaskStatus.COMPLETED,
      'worker-1'
    );
    stats = progressTracker.getProgressStats();

    expect(stats.completedTasks).toBe(1);
    expect(stats.taskDistribution['worker-1'].completedTasks).toBe(1);
  });

  it('should handle failed tasks', () => {
    const task: ProcessingTask = {
      id: 'task-1',
      text: 'test',
      options: {
        maxChunkSize: 1000,
        contextWindow: 100,
        overlapSize: 50,
        parallelProcessing: true,
        maxWorkers: 4,
      },
      status: TaskStatus.QUEUED,
      progress: 0,
      priority: 1,
    };

    const error = new Error('Test error');
    progressTracker.trackTask(task);
    progressTracker.updateTaskProgress(
      task.id,
      TaskStatus.FAILED,
      'worker-1',
      error
    );
    const stats = progressTracker.getProgressStats();

    expect(stats.failedTasks).toBe(1);
    expect(stats.taskDistribution['worker-1'].failedTasks).toBe(1);
  });

  it('should calculate average processing time', () => {
    jest.useFakeTimers();
    const task: ProcessingTask = {
      id: 'task-1',
      text: 'test',
      options: {
        maxChunkSize: 1000,
        contextWindow: 100,
        overlapSize: 50,
        parallelProcessing: true,
        maxWorkers: 4,
      },
      status: TaskStatus.QUEUED,
      progress: 0,
      priority: 1,
    };

    progressTracker.trackTask(task);
    progressTracker.updateTaskProgress(
      task.id,
      TaskStatus.PROCESSING,
      'worker-1'
    );

    jest.advanceTimersByTime(5000); // Simulate 5 seconds of processing

    progressTracker.updateTaskProgress(
      task.id,
      TaskStatus.COMPLETED,
      'worker-1'
    );
    const stats = progressTracker.getProgressStats();

    expect(stats.averageProcessingTime).toBe(5000);
    jest.useRealTimers();
  });

  it('should notify subscribers of progress updates', () => {
    const mockCallback = jest.fn();
    const task: ProcessingTask = {
      id: 'task-1',
      text: 'test',
      options: {
        maxChunkSize: 1000,
        contextWindow: 100,
        overlapSize: 50,
        parallelProcessing: true,
        maxWorkers: 4,
      },
      status: TaskStatus.QUEUED,
      progress: 0,
      priority: 1,
    };

    const unsubscribe = progressTracker.onProgressUpdate(mockCallback);
    progressTracker.trackTask(task);
    progressTracker.updateTaskProgress(
      task.id,
      TaskStatus.PROCESSING,
      'worker-1'
    );
    progressTracker.updateTaskProgress(
      task.id,
      TaskStatus.COMPLETED,
      'worker-1'
    );

    expect(mockCallback).toHaveBeenCalledTimes(3);

    unsubscribe();
    progressTracker.trackTask({ ...task, id: 'task-2' });
    expect(mockCallback).toHaveBeenCalledTimes(3);
  });

  it('should estimate remaining time correctly', () => {
    jest.useFakeTimers();
    const tasks: ProcessingTask[] = Array.from({ length: 3 }, (_, i) => ({
      id: `task-${i + 1}`,
      text: 'test',
      options: {
        maxChunkSize: 1000,
        contextWindow: 100,
        overlapSize: 50,
        parallelProcessing: true,
        maxWorkers: 4,
      },
      status: TaskStatus.QUEUED,
      progress: 0,
      priority: 1,
    }));

    // Track all tasks
    tasks.forEach(task => progressTracker.trackTask(task));

    // Complete first task after 5 seconds
    progressTracker.updateTaskProgress(
      tasks[0].id,
      TaskStatus.PROCESSING,
      'worker-1'
    );
    jest.advanceTimersByTime(5000);
    progressTracker.updateTaskProgress(
      tasks[0].id,
      TaskStatus.COMPLETED,
      'worker-1'
    );

    const stats = progressTracker.getProgressStats();
    // With 2 remaining tasks and 1 active worker, estimate should be 2 * 5000 = 10000
    expect(stats.estimatedTimeRemaining).toBe(10000);

    jest.useRealTimers();
  });
});
