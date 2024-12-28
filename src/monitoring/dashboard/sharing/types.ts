export interface SharingConfig {
  type: SharingType;
  expiration?: Date;
  permissions: SharingPermissions;
  recipients?: string[];
  password?: string;
  watermark?: string;
  metadata?: Record<string, any>;
}

export type SharingType = 'link' | 'snapshot' | 'embed' | 'export';

export interface SharingPermissions {
  view: boolean;
  edit?: boolean;
  share?: boolean;
  export?: boolean;
  timeRange?: {
    from: Date;
    to: Date;
  };
  allowedPanels?: string[];
}

export interface SharedDashboard {
  id: string;
  originalId: string;
  type: SharingType;
  config: SharingConfig;
  snapshot?: DashboardSnapshot;
  accessToken: string;
  created: Date;
  expires?: Date;
  lastAccessed?: Date;
  accessCount: number;
  status: 'active' | 'expired' | 'revoked';
}

export interface DashboardSnapshot {
  timestamp: Date;
  data: any;
  panels: SnapshotPanel[];
  variables: Record<string, any>;
  metadata: SnapshotMetadata;
}

export interface SnapshotPanel {
  id: string;
  type: string;
  data: any;
  queryResults?: any;
}

export interface SnapshotMetadata {
  creator: string;
  created: Date;
  version: string;
  datasourceVersions: Record<string, string>;
} 