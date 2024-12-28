export interface TemplatePermission {
  id: string;
  templateId: string;
  subjectType: 'user' | 'role' | 'team';
  subjectId: string;
  permissions: Permission[];
  conditions?: AccessCondition[];
  metadata: PermissionMetadata;
}

export interface Permission {
  action: PermissionAction;
  scope?: string;
  constraints?: PermissionConstraint[];
}

export type PermissionAction = 
  | 'view'
  | 'edit'
  | 'delete'
  | 'share'
  | 'create_instance'
  | 'manage_versions'
  | 'manage_access'
  | 'export';

export interface PermissionConstraint {
  type: 'time' | 'ip' | 'environment' | 'custom';
  value: any;
}

export interface AccessCondition {
  type: 'require_approval' | 'require_auth' | 'require_mfa' | 'custom';
  config: Record<string, any>;
}

export interface PermissionMetadata {
  grantedBy: string;
  grantedAt: Date;
  expiresAt?: Date;
  reason?: string;
  audit?: AuditInfo[];
}

export interface AuditInfo {
  action: 'grant' | 'revoke' | 'modify';
  timestamp: Date;
  userId: string;
  reason?: string;
}

export interface AccessRequest {
  id: string;
  templateId: string;
  userId: string;
  requestedPermissions: Permission[];
  status: 'pending' | 'approved' | 'denied';
  metadata: AccessRequestMetadata;
}

export interface AccessRequestMetadata {
  requestedAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  reason?: string;
  expiresAt?: Date;
} 