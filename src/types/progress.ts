export interface Phase {
  id: string;
  name: string;
  progress: number;
  tasks: string[];
  startDate: Date;
  targetDate: Date;
}

export interface Task {
  id: string;
  phaseId: string;
  name: string;
  status: TaskStatus;
  progress: number;
  subtasks: Map<string, SubTask>;
}

export interface SubTask {
  id: string;
  name: string;
  status: TaskStatus;
  progress: number;
}

export interface Progress {
  timestamp: Date;
  taskId: string;
  progress: number;
  status: TaskStatus;
}

export enum TaskStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  BLOCKED = 'BLOCKED',
  UNDER_REVIEW = 'UNDER_REVIEW'
} 