export interface User {
  id: string;
  name: string;
  avatar?: string;
  status: 'online' | 'offline' | 'away';
  lastActive: Date;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  timestamp: Date;
  replyTo?: string;
  reactions: Record<string, string[]>; // emoji -> userIds
  location?: {
    startLine: number;
    endLine: number;
    startChar: number;
    endChar: number;
  };
  type?: 'suggestion' | 'feedback' | 'question' | 'general';
  status?: 'open' | 'resolved' | 'rejected';
  replies?: Comment[];
}

export interface Version {
  id: string;
  userId: string;
  timestamp: Date;
  changes: {
    type: 'patterns' | 'biases' | 'heuristics';
    action: 'add' | 'update' | 'delete';
    data: any;
  }[];
  message: string;
}

export interface CollaborationState {
  users: User[];
  activeUsers: Set<string>;
  comments: Record<string, Comment[]>; // analysisId -> comments
  versions: Record<string, Version[]>; // analysisId -> versions
  currentVersion: string | null;
  pendingChanges: boolean;
}

export interface Collaborator {
  userId: string;
  role: 'owner' | 'editor' | 'reviewer' | 'viewer';
  permissions: Set<string>;
  lastActive: number;
  status: 'online' | 'offline' | 'away';
}

export interface DocumentVersion {
  id: string;
  timestamp: number;
  userId: string;
  changes: Array<{
    type: 'insert' | 'delete' | 'modify';
    content: string;
    location: {
      startLine: number;
      endLine: number;
      startChar: number;
      endChar: number;
    };
  }>;
  metadata: {
    description?: string;
    tags?: string[];
  };
}

export interface CollaborationSession {
  documentId: string;
  activeCollaborators: Map<string, Collaborator>;
  comments: Map<string, Comment>;
  versionHistory: DocumentVersion[];
  lastModified: number;
  settings: {
    autoSave: boolean;
    realTimeSyncing: boolean;
    commentNotifications: boolean;
    conflictResolution: 'manual' | 'auto';
  };
}

export interface SyncMessage {
  type: 'state' | 'change' | 'version';
  data: any;
  source: string;
  timestamp: string;
  vector: Map<string, number>;
}

export interface SyncState {
  version: string;
  timestamp: string;
  vector: Map<string, number>;
  changes: any[];
}

export interface Change {
  id: string;
  type: 'insert' | 'delete' | 'modify';
  data: any;
  source: string;
  timestamp: string;
}
