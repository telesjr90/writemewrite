import semver from 'semver';
import { 
  TemplateVersion,
  TemplateChanges,
  TemplateMigration,
  MigrationStep 
} from './types';
import { TemplateDefinition } from '../types';
import { VersioningError } from '../errors';

export class TemplateVersionManager {
  constructor(
    private store: VersionStore,
    private migrationEngine: MigrationEngine
  ) {}

  async createVersion(
    template: TemplateDefinition,
    previousVersion: string | null,
    metadata: VersionMetadata,
    options: VersioningOptions = {}
  ): Promise<TemplateVersion> {
    try {
      // Generate new version number
      const newVersion = await this.generateVersion(template.id, previousVersion);

      // Calculate changes if previous version exists
      const changes = previousVersion
        ? await this.calculateChanges(template, previousVersion)
        : this.createInitialChanges(template);

      // Create migration if needed
      const migration = previousVersion
        ? await this.createMigration(template, previousVersion, newVersion)
        : undefined;

      // Create version object
      const version: TemplateVersion = {
        id: this.generateVersionId(template.id, newVersion),
        templateId: template.id,
        version: newVersion,
        changes,
        metadata: {
          ...metadata,
          timestamp: new Date()
        },
        state: {
          status: options.publish ? 'published' : 'draft',
          isLatest: true,
          isStable: false
        },
        migration
      };

      // Validate version
      await this.validateVersion(version);

      // Update previous version's isLatest flag
      if (previousVersion) {
        await this.updatePreviousVersion(template.id, previousVersion);
      }

      // Store new version
      await this.store.saveVersion(version);

      return version;

    } catch (error) {
      throw this.wrapError(error, template.id);
    }
  }

  async compareVersions(
    templateId: string,
    version1: string,
    version2: string
  ): Promise<TemplateChanges> {
    const [v1, v2] = await Promise.all([
      this.store.getVersion(templateId, version1),
      this.store.getVersion(templateId, version2)
    ]);

    if (!v1 || !v2) {
      throw new VersioningError('Version not found');
    }

    return this.calculateChangesBetweenVersions(v1, v2);
  }

  async migrateToVersion(
    template: TemplateDefinition,
    targetVersion: string
  ): Promise<TemplateDefinition> {
    const currentVersion = template.version;
    
    if (semver.eq(currentVersion, targetVersion)) {
      return template;
    }

    const migrationPath = await this.findMigrationPath(
      template.id,
      currentVersion,
      targetVersion
    );

    let migratedTemplate = { ...template };

    for (const step of migrationPath) {
      migratedTemplate = await this.migrationEngine.applyMigration(
        migratedTemplate,
        step
      );
    }

    return migratedTemplate;
  }

  private async generateVersion(
    templateId: string,
    previousVersion: string | null
  ): Promise<string> {
    if (!previousVersion) {
      return '1.0.0';
    }

    const versions = await this.store.listVersions(templateId);
    const latest = versions.reduce((max, v) => 
      semver.gt(v.version, max) ? v.version : max
    , previousVersion);

    return semver.inc(latest, 'minor');
  }

  private async calculateChanges(
    template: TemplateDefinition,
    previousVersion: string
  ): Promise<TemplateChanges> {
    const previousTemplate = await this.store.getTemplateAtVersion(
      template.id,
      previousVersion
    );

    if (!previousTemplate) {
      throw new VersioningError('Previous version not found');
    }

    return {
      addedVariables: this.findAddedItems(
        previousTemplate.variables,
        template.variables,
        'name'
      ),
      removedVariables: this.findRemovedItems(
        previousTemplate.variables,
        template.variables,
        'name'
      ),
      modifiedVariables: this.findModifiedVariables(
        previousTemplate.variables,
        template.variables
      ),
      addedPanels: this.findAddedItems(
        previousTemplate.panels,
        template.panels,
        'id'
      ),
      removedPanels: this.findRemovedItems(
        previousTemplate.panels,
        template.panels,
        'id'
      ),
      modifiedPanels: this.findModifiedPanels(
        previousTemplate.panels,
        template.panels
      ),
      configChanges: this.findConfigChanges(
        previousTemplate.config,
        template.config
      )
    };
  }

  private createInitialChanges(template: TemplateDefinition): TemplateChanges {
    return {
      addedVariables: template.variables.map(v => v.name),
      removedVariables: [],
      modifiedVariables: [],
      addedPanels: template.panels.map(p => p.id),
      removedPanels: [],
      modifiedPanels: [],
      configChanges: []
    };
  }

  private async createMigration(
    template: TemplateDefinition,
    fromVersion: string,
    toVersion: string
  ): Promise<TemplateMigration> {
    const steps = await this.generateMigrationSteps(
      template,
      fromVersion,
      toVersion
    );

    return {
      fromVersion,
      toVersion,
      steps,
      validation: {
        rules: this.generateValidationRules(steps),
        onFailure: 'abort'
      }
    };
  }

  private async generateMigrationSteps(
    template: TemplateDefinition,
    fromVersion: string,
    toVersion: string
  ): Promise<MigrationStep[]> {
    const changes = await this.calculateChanges(template, fromVersion);
    const steps: MigrationStep[] = [];

    // Generate steps for variable changes
    changes.addedVariables.forEach(name => {
      steps.push({
        type: 'add',
        target: `variables.${name}`,
        config: template.variables.find(v => v.name === name)
      });
    });

    // Generate steps for panel changes
    changes.modifiedPanels.forEach(panel => {
      steps.push({
        type: 'modify',
        target: `panels.${panel.id}`,
        config: {
          changes: panel.changes
        }
      });
    });

    return steps;
  }

  private generateVersionId(templateId: string, version: string): string {
    return `${templateId}_v${version}`;
  }

  private async validateVersion(version: TemplateVersion): Promise<void> {
    // Implement version validation logic
    if (!semver.valid(version.version)) {
      throw new VersioningError('Invalid version number');
    }

    // Additional validation as needed
  }

  private async updatePreviousVersion(
    templateId: string,
    version: string
  ): Promise<void> {
    const previousVersion = await this.store.getVersion(templateId, version);
    if (previousVersion) {
      previousVersion.state.isLatest = false;
      await this.store.saveVersion(previousVersion);
    }
  }

  private wrapError(error: Error, templateId: string): Error {
    if (error instanceof VersioningError) {
      return error;
    }

    return new VersioningError(`Version creation failed for template ${templateId}`, {
      cause: error
    });
  }
} 