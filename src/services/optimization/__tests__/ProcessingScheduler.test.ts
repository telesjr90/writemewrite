import { AnalysisTask, ProcessingScheduler } from '../ProcessingScheduler';

describe('ProcessingScheduler', () => {
  let scheduler: ProcessingScheduler;

  const createMockTask = (
    id: string,
    priority: number,
    type: AnalysisTask['type'] = 'theme',
    dependencies: string[] = []
  ): AnalysisTask => ({
    id,
    type,
    priority,
    content: 'Test content',
    dependencies,
    estimatedComplexity: 1,
  });

  beforeEach(() => {
    scheduler = new ProcessingScheduler(2); // Initialize with 2 workers for testing
  });

  it('initializes with correct default state', () => {
    const stats = scheduler.getQueueStats();
    expect(stats).toEqual({
      totalTasks: 0,
      activeTasks: 0,
      waitingTasks: 0,
      averageWaitTime: 0,
      workerUtilization: 0,
    });

    const workers = scheduler.getWorkerStats();
    expect(workers).toHaveLength(2);
    workers.forEach(worker => {
      expect(worker.status).toBe('idle');
      expect(worker.performance.taskCount).toBe(0);
    });
  });

  it('schedules and processes tasks in priority order', async () => {
    const taskProgress: string[] = [];
    scheduler.on('taskProgress', progress => {
      if (progress.status === 'completed') {
        taskProgress.push(progress.taskId);
      }
    });

    const highPriorityTask = createMockTask('high', 2);
    const lowPriorityTask = createMockTask('low', 1);

    await Promise.all([
      scheduler.scheduleTask(lowPriorityTask),
      scheduler.scheduleTask(highPriorityTask),
    ]);

    // Wait for tasks to complete
    await new Promise(resolve => setTimeout(resolve, 1500));

    expect(taskProgress[0]).toBe('high');
  });

  it('handles task dependencies correctly', async () => {
    const completedTasks: string[] = [];
    scheduler.on('taskProgress', progress => {
      if (progress.status === 'completed') {
        completedTasks.push(progress.taskId);
      }
    });

    const task1 = createMockTask('task1', 1);
    const task2 = createMockTask('task2', 2, 'theme', ['task1']);
    const task3 = createMockTask('task3', 3, 'theme', ['task2']);

    await Promise.all([
      scheduler.scheduleTask(task3),
      scheduler.scheduleTask(task2),
      scheduler.scheduleTask(task1),
    ]);

    // Wait for tasks to complete
    await new Promise(resolve => setTimeout(resolve, 2000));

    expect(completedTasks).toEqual(['task1', 'task2', 'task3']);
  });

  it('updates worker statistics after task completion', async () => {
    const task = createMockTask('test', 1);
    await scheduler.scheduleTask(task);

    // Wait for task to complete
    await new Promise(resolve => setTimeout(resolve, 1500));

    const workers = scheduler.getWorkerStats();
    const usedWorker = workers.find(w => w.performance.taskCount > 0);

    expect(usedWorker).toBeDefined();
    expect(usedWorker!.performance.taskCount).toBe(1);
    expect(usedWorker!.performance.successRate).toBe(1);
    expect(usedWorker!.performance.averageProcessingTime).toBeGreaterThan(0);
  });

  it('handles task failures and updates statistics', async () => {
    // Mock console.error to prevent error messages in test output
    const originalError = console.error;
    console.error = jest.fn();

    const failedTasks: string[] = [];
    scheduler.on('taskError', ({ taskId }) => {
      failedTasks.push(taskId);
    });

    // Create a task that will fail
    const failingTask = {
      ...createMockTask('failing', 1),
      content: null as any, // This will cause an error when processing
    };

    await scheduler.scheduleTask(failingTask);

    // Wait for task to fail
    await new Promise(resolve => setTimeout(resolve, 1500));

    expect(failedTasks).toContain('failing');

    const workers = scheduler.getWorkerStats();
    const usedWorker = workers.find(w => w.performance.taskCount > 0);

    expect(usedWorker).toBeDefined();
    expect(usedWorker!.performance.successRate).toBeLessThan(1);

    // Restore console.error
    console.error = originalError;
  });

  it('maintains correct queue statistics', async () => {
    const tasks = [
      createMockTask('task1', 1),
      createMockTask('task2', 1),
      createMockTask('task3', 1),
    ];

    // Schedule all tasks
    await Promise.all(tasks.map(task => scheduler.scheduleTask(task)));

    // Check initial stats
    const initialStats = scheduler.getQueueStats();
    expect(initialStats.totalTasks).toBe(3);
    expect(initialStats.activeTasks).toBeGreaterThan(0);
    expect(initialStats.waitingTasks).toBe(
      initialStats.totalTasks - initialStats.activeTasks
    );

    // Wait for tasks to complete
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Check final stats
    const finalStats = scheduler.getQueueStats();
    expect(finalStats.activeTasks).toBe(0);
    expect(finalStats.averageWaitTime).toBeGreaterThan(0);
  });

  it('clears queue and resets state', async () => {
    const tasks = [createMockTask('task1', 1), createMockTask('task2', 1)];

    await Promise.all(tasks.map(task => scheduler.scheduleTask(task)));
    scheduler.clearQueue();

    const stats = scheduler.getQueueStats();
    expect(stats).toEqual({
      totalTasks: 0,
      activeTasks: 0,
      waitingTasks: 0,
      averageWaitTime: 0,
      workerUtilization: 0,
    });
  });

  it('handles concurrent task scheduling', async () => {
    const completedTasks: string[] = [];
    scheduler.on('taskProgress', progress => {
      if (progress.status === 'completed') {
        completedTasks.push(progress.taskId);
      }
    });

    const tasks = Array.from({ length: 5 }, (_, i) =>
      createMockTask(`task${i}`, Math.floor(Math.random() * 3))
    );

    // Schedule tasks concurrently
    await Promise.all(tasks.map(task => scheduler.scheduleTask(task)));

    // Wait for all tasks to complete
    await new Promise(resolve => setTimeout(resolve, 3000));

    expect(completedTasks).toHaveLength(tasks.length);
    expect(new Set(completedTasks)).toEqual(new Set(tasks.map(t => t.id)));
  });
});
