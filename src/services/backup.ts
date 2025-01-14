import type { BackupData } from '../types/backup';
import { isBackupData } from '../types/backup';
import type { ProjectData } from '../types/project';
import { fileSystem } from './fileSystem';

interface BackupConfig {
  maxBackups: number;
  backupInterval: number; // milliseconds
  backupPath: string;
}

class BackupService {
  private config: BackupConfig = {
    maxBackups: 5,
    backupInterval: 24 * 60 * 60 * 1000, // 24 hours
    backupPath: 'backups',
  };

  constructor(config?: Partial<BackupConfig>) {
    this.config = { ...this.config, ...config };
  }

  public async createBackup(project: ProjectData): Promise<boolean> {
    try {
      const backupName = this.generateBackupName(project);
      const backupData: BackupData = {
        ...project,
        backupDate: new Date().toISOString(),
        originalId: project.id,
        isBackup: true,
        id: backupName,
      };

      await this.cleanupOldBackups(project.id);
      await fileSystem.saveProject(backupData);

      return true;
    } catch (error) {
      console.error('Backup creation failed:', error);
      return false;
    }
  }

  public async restoreBackup(backupId: string): Promise<ProjectData | null> {
    try {
      const backup = await fileSystem.loadProject(backupId);
      if (!isBackupData(backup)) {
        throw new Error('Invalid backup file');
      }

      // Restore to original project
      const restoredProject: ProjectData = {
        ...backup,
        id: backup.originalId,
        lastModified: new Date().toISOString(),
        isBackup: false,
      };

      await fileSystem.saveProject(restoredProject);
      return restoredProject;
    } catch (error) {
      console.error('Backup restoration failed:', error);
      return null;
    }
  }

  public async listBackups(projectId: string): Promise<BackupData[]> {
    try {
      const allProjects = await fileSystem.listProjects();
      return allProjects.filter(
        (project): project is BackupData =>
          isBackupData(project) &&
          project.id.startsWith(`backup_${projectId}_`) &&
          project.originalId === projectId
      );
    } catch (error) {
      console.error('Failed to list backups:', error);
      return [];
    }
  }

  private async cleanupOldBackups(projectId: string) {
    const backups = await this.listBackups(projectId);
    if (backups.length >= this.config.maxBackups) {
      // Sort by date and remove oldest
      const sortedBackups = backups.sort(
        (a, b) =>
          new Date(b.lastModified).getTime() -
          new Date(a.lastModified).getTime()
      );

      const backupsToRemove = sortedBackups.slice(this.config.maxBackups - 1);
      for (const backup of backupsToRemove) {
        try {
          await fileSystem.deleteProject(backup.id);
        } catch (error) {
          console.error(`Failed to remove backup ${backup.id}:`, error);
        }
      }
    }
  }

  private generateBackupName(project: ProjectData): string {
    return `backup_${project.id}_${Date.now()}`;
  }
}

export const backup = new BackupService();
