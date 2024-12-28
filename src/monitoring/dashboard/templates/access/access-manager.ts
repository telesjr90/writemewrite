import { 
  TemplatePermission,
  Permission,
  AccessRequest,
  PermissionAction 
} from './types';
import { AccessControlError } from '../errors';

export class TemplateAccessManager {
  constructor(
    private store: AccessControlStore,
    private userService: UserService,
    private roleService: RoleService,
    private auditService: AuditService
  ) {}

  async checkAccess(
    templateId: string,
    userId: string,
    action: PermissionAction
  ): Promise<boolean> {
    try {
      // Get user's permissions
      const permissions = await this.getUserPermissions(templateId, userId);
      
      // Check if user has required permission
      const hasPermission = this.evaluatePermissions(permissions, action);

      // Check conditions if permission exists
      if (hasPermission) {
        await this.evaluateConditions(permissions, userId);
      }

      // Audit access check
      await this.auditService.logAccessCheck({
        templateId,
        userId,
        action,
        result: hasPermission,
        timestamp: new Date()
      });

      return hasPermission;

    } catch (error) {
      throw this.wrapError(error, templateId, userId);
    }
  }

  async grantAccess(
    templateId: string,
    grantConfig: {
      subjectType: 'user' | 'role' | 'team';
      subjectId: string;
      permissions: Permission[];
      conditions?: AccessCondition[];
    },
    grantedBy: string
  ): Promise<TemplatePermission> {
    // Validate granter's permissions
    const canGrant = await this.checkAccess(templateId, grantedBy, 'manage_access');
    if (!canGrant) {
      throw new AccessControlError('No permission to grant access');
    }

    const permission: TemplatePermission = {
      id: this.generatePermissionId(),
      templateId,
      ...grantConfig,
      metadata: {
        grantedBy,
        grantedAt: new Date(),
        audit: [{
          action: 'grant',
          timestamp: new Date(),
          userId: grantedBy
        }]
      }
    };

    // Validate permission configuration
    await this.validatePermission(permission);

    // Store permission
    await this.store.savePermission(permission);

    // Audit permission grant
    await this.auditService.logPermissionGrant(permission);

    return permission;
  }

  async revokeAccess(
    templateId: string,
    subjectId: string,
    revokedBy: string,
    reason?: string
  ): Promise<void> {
    // Validate revoker's permissions
    const canRevoke = await this.checkAccess(templateId, revokedBy, 'manage_access');
    if (!canRevoke) {
      throw new AccessControlError('No permission to revoke access');
    }

    // Get existing permission
    const permission = await this.store.getPermission(templateId, subjectId);
    if (!permission) {
      throw new AccessControlError('Permission not found');
    }

    // Update audit trail
    permission.metadata.audit.push({
      action: 'revoke',
      timestamp: new Date(),
      userId: revokedBy,
      reason
    });

    // Delete permission
    await this.store.deletePermission(permission.id);

    // Audit permission revocation
    await this.auditService.logPermissionRevoke({
      templateId,
      subjectId,
      revokedBy,
      reason,
      timestamp: new Date()
    });
  }

  async requestAccess(
    templateId: string,
    userId: string,
    requestedPermissions: Permission[],
    reason?: string
  ): Promise<AccessRequest> {
    const request: AccessRequest = {
      id: this.generateRequestId(),
      templateId,
      userId,
      requestedPermissions,
      status: 'pending',
      metadata: {
        requestedAt: new Date(),
        reason
      }
    };

    // Store request
    await this.store.saveAccessRequest(request);

    // Notify approvers
    await this.notifyApprovers(request);

    return request;
  }

  private async getUserPermissions(
    templateId: string,
    userId: string
  ): Promise<TemplatePermission[]> {
    const [userPerms, rolePerms, teamPerms] = await Promise.all([
      // Direct user permissions
      this.store.getPermissionsBySubject('user', userId),
      
      // Role-based permissions
      this.getRolePermissions(userId),
      
      // Team-based permissions
      this.getTeamPermissions(userId)
    ]);

    return [...userPerms, ...rolePerms, ...teamPerms]
      .filter(perm => perm.templateId === templateId);
  }

  private async getRolePermissions(
    userId: string
  ): Promise<TemplatePermission[]> {
    const userRoles = await this.roleService.getUserRoles(userId);
    const rolePermissions = await Promise.all(
      userRoles.map(role => 
        this.store.getPermissionsBySubject('role', role.id)
      )
    );

    return rolePermissions.flat();
  }

  private async getTeamPermissions(
    userId: string
  ): Promise<TemplatePermission[]> {
    const userTeams = await this.userService.getUserTeams(userId);
    const teamPermissions = await Promise.all(
      userTeams.map(team => 
        this.store.getPermissionsBySubject('team', team.id)
      )
    );

    return teamPermissions.flat();
  }

  private evaluatePermissions(
    permissions: TemplatePermission[],
    action: PermissionAction
  ): boolean {
    return permissions.some(permission =>
      permission.permissions.some(perm =>
        perm.action === action && this.evaluateConstraints(perm.constraints)
      )
    );
  }

  private evaluateConstraints(
    constraints?: PermissionConstraint[]
  ): boolean {
    if (!constraints?.length) return true;

    return constraints.every(constraint => {
      switch (constraint.type) {
        case 'time':
          return this.evaluateTimeConstraint(constraint.value);
        case 'ip':
          return this.evaluateIpConstraint(constraint.value);
        case 'environment':
          return this.evaluateEnvironmentConstraint(constraint.value);
        case 'custom':
          return this.evaluateCustomConstraint(constraint.value);
        default:
          return false;
      }
    });
  }

  private async evaluateConditions(
    permissions: TemplatePermission[],
    userId: string
  ): Promise<void> {
    for (const permission of permissions) {
      if (!permission.conditions?.length) continue;

      for (const condition of permission.conditions) {
        await this.evaluateCondition(condition, userId);
      }
    }
  }

  private generatePermissionId(): string {
    return `perm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async validatePermission(
    permission: TemplatePermission
  ): Promise<void> {
    // Implement permission validation logic
    // Check for circular dependencies, invalid configurations, etc.
  }

  private async notifyApprovers(request: AccessRequest): Promise<void> {
    // Implement approver notification logic
  }

  private wrapError(
    error: Error,
    templateId: string,
    userId: string
  ): Error {
    if (error instanceof AccessControlError) {
      return error;
    }

    return new AccessControlError(
      `Access control operation failed for template ${templateId}`,
      { cause: error, userId }
    );
  }
} 