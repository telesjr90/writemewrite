interface SecurityRole {
  id: string;
  name: string;
  permissions: string[];
  level: number;
}

interface SecurityResource {
  id: string;
  type: string;
  requiredPermissions: Map<string, string[]>;
  metadata: Record<string, any>;
}

interface SecurityState {
  id: string;
  timestamp: number;
  data: any;
}

export class SecurityContext {
  private roles: Map<string, SecurityRole>;
  private resources: Map<string, SecurityResource>;
  private userRoles: Map<string, Set<string>>;
  private resourceStates: Map<string, SecurityState>;
  private sessionTokens: Map<string, { userId: string; expires: number }>;

  constructor() {
    this.roles = new Map();
    this.resources = new Map();
    this.userRoles = new Map();
    this.resourceStates = new Map();
    this.sessionTokens = new Map();
    this.initializeDefaultRoles();
  }

  private initializeDefaultRoles(): void {
    this.addRole({
      id: 'admin',
      name: 'Administrator',
      permissions: ['*'],
      level: 100
    });

    this.addRole({
      id: 'user',
      name: 'Standard User',
      permissions: ['read', 'write'],
      level: 10
    });

    this.addRole({
      id: 'guest',
      name: 'Guest',
      permissions: ['read'],
      level: 1
    });
  }

  addRole(role: SecurityRole): void {
    this.roles.set(role.id, role);
  }

  addResource(resource: SecurityResource): void {
    this.resources.set(resource.id, resource);
  }

  assignUserRole(userId: string, roleId: string): void {
    if (!this.userRoles.has(userId)) {
      this.userRoles.set(userId, new Set());
    }
    this.userRoles.get(userId)!.add(roleId);
  }

  async getUserRole(userId: string): Promise<string[]> {
    return Array.from(this.userRoles.get(userId) || []);
  }

  async getRequiredPermissions(
    resourceId: string,
    action: string
  ): Promise<string[]> {
    const resource = this.resources.get(resourceId);
    return resource?.requiredPermissions.get(action) || [];
  }

  async checkAuthorization(
    userId: string,
    resourceId: string,
    action: string
  ): Promise<boolean> {
    const userRoles = this.userRoles.get(userId);
    if (!userRoles) return false;

    const resource = this.resources.get(resourceId);
    if (!resource) return false;

    const requiredPermissions = resource.requiredPermissions.get(action) || [];
    const userPermissions = this.getUserPermissions(Array.from(userRoles));

    return requiredPermissions.every(permission =>
      userPermissions.includes(permission) || userPermissions.includes('*')
    );
  }

  private getUserPermissions(roleIds: string[]): string[] {
    const permissions = new Set<string>();
    roleIds.forEach(roleId => {
      const role = this.roles.get(roleId);
      if (role) {
        role.permissions.forEach(p => permissions.add(p));
      }
    });
    return Array.from(permissions);
  }

  async createSession(userId: string): Promise<string> {
    const token = this.generateSessionToken();
    this.sessionTokens.set(token, {
      userId,
      expires: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
    });
    return token;
  }

  async validateSession(token: string): Promise<string | null> {
    const session = this.sessionTokens.get(token);
    if (!session || session.expires < Date.now()) {
      this.sessionTokens.delete(token);
      return null;
    }
    return session.userId;
  }

  async getResourceState(resourceId: string): Promise<any> {
    return this.resourceStates.get(resourceId)?.data;
  }

  async setResourceState(
    resourceId: string,
    state: any
  ): Promise<void> {
    this.resourceStates.set(resourceId, {
      id: resourceId,
      timestamp: Date.now(),
      data: state
    });
  }

  private generateSessionToken(): string {
    return Math.random().toString(36).substring(2) +
           Date.now().toString(36);
  }

  clearExpiredSessions(): void {
    const now = Date.now();
    for (const [token, session] of this.sessionTokens) {
      if (session.expires < now) {
        this.sessionTokens.delete(token);
      }
    }
  }

  dispose(): void {
    this.roles.clear();
    this.resources.clear();
    this.userRoles.clear();
    this.resourceStates.clear();
    this.sessionTokens.clear();
  }
} 