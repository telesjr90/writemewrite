export interface InstanceHistory {
  instanceId: string;
  timestamp: Date;
  changes: InstanceChanges;
  comment?: string;
  userId?: string;
  version: number;
}

export interface HistoryOptions {
  limit?: number;
  before?: Date;
  after?: Date;
}

export interface InstanceStoreWithHistory extends InstanceStore {
  trackHistory: boolean;
  saveHistory(history: Omit<InstanceHistory, 'version'>): Promise<void>;
  getHistory(instanceId: string, options?: HistoryOptions): Promise<InstanceHistory[]>;
  revertToVersion(instanceId: string, version: number): Promise<TemplateInstance>;
} 