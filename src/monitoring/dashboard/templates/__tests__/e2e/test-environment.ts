import { TemplateSystem } from '../../system';
import { InMemoryTemplateStore } from '../../store';
import { InMemoryAccessControlStore } from '../../access/store';
import { InMemoryVersionStore } from '../../versioning/store';
import { InMemoryInstanceStore } from '../../instances/store';

export class TestEnvironment {
  private constructor(
    private stores: {
      template: InMemoryTemplateStore;
      access: InMemoryAccessControlStore;
      version: InMemoryVersionStore;
      instance: InMemoryInstanceStore;
    }
  ) {}

  static async create(): Promise<TestEnvironment> {
    const stores = {
      template: new InMemoryTemplateStore(),
      access: new InMemoryAccessControlStore(),
      version: new InMemoryVersionStore(),
      instance: new InMemoryInstanceStore()
    };

    // Initialize test data
    await TestEnvironment.initializeTestData(stores);

    return new TestEnvironment(stores);
  }

  async createTemplateSystem(): Promise<TemplateSystem> {
    return new TemplateSystem({
      templateStore: this.stores.template,
      accessStore: this.stores.access,
      versionStore: this.stores.version,
      instanceStore: this.stores.instance,
      userService: this.createMockUserService(),
      notificationService: this.createMockNotificationService(),
      auditService: this.createMockAuditService()
    });
  }

  async cleanup(): Promise<void> {
    // Clean up test data
    this.stores.template.clear();
    this.stores.access.clear();
    this.stores.version.clear();
    this.stores.instance.clear();
  }

  private static async initializeTestData(stores: any): Promise<void> {
    // Add test users
    await stores.access.saveUser({
      id: 'test-admin',
      roles: ['admin']
    });

    await stores.access.saveUser({
      id: 'test-user',
      roles: ['monitoring-team']
    });

    // Add test roles
    await stores.access.saveRole({
      id: 'monitoring-team',
      permissions: ['view', 'create_instance']
    });
  }

  private createMockUserService() {
    return {
      getCurrentUser: () => Promise.resolve({ id: 'test-user', roles: ['monitoring-team'] }),
      getUserById: (id: string) => Promise.resolve({ id, roles: ['monitoring-team'] }),
      validateUser: () => Promise.resolve(true)
    };
  }

  private createMockNotificationService() {
    return {
      sendNotification: () => Promise.resolve(),
      notifyUser: () => Promise.resolve(),
      notifyGroup: () => Promise.resolve()
    };
  }

  private createMockAuditService() {
    return {
      logAction: () => Promise.resolve(),
      logAccess: () => Promise.resolve(),
      getAuditLog: () => Promise.resolve([])
    };
  }
} 