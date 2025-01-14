import { ipcRenderer } from 'electron';
import { createGzip } from 'zlib';
import { promisify } from 'util';
import { pipeline } from 'stream';

export interface BackupOptions {
  maxBackups?: number;
  compressionLevel?: number;
  retentionDays?: number;
}

export class BackupService {
  private maxBackups: number;
  private compressionLevel: number;
  private retentionDays: number;
  private pipelineAsync: typeof pipeline;

  constructor(options: BackupOptions = {}) {
    this.maxBackups = options.maxBackups || 10;
    this.compressionLevel = options.compressionLevel || 6;
    this.retentionDays = options.retentionDays || 30;
    this.pipelineAsync = promisify(pipeline);
  }

  async createBackup(projectId: number): Promise<void> {
    try {
      const timestamp = Date.now();
      const backupFileName = `backup_${timestamp}.gz`;

      // Get project content
      const content = await ipcRenderer.invoke('file:read', {
        projectId,
        fileName: 'latest.txt'
      });

      // Create compressed backup
      const gzip = createGzip({ level: this.compressionLevel });
      await this.pipelineAsync(
        content,
        gzip,
        await ipcRenderer.invoke('backup:createWriteStream', {
          projectId,
          fileName: backupFileName
        })
      );

      // Clean up old backups
      await this.cleanupOldBackups(projectId);
    } catch (error) {
      console.error('Failed to create backup:', error);
      throw error;
    }
  }

  async restoreBackup(projectId: number, backupFileName: string): Promise<void> {
    try {
      // Read and decompress backup
      const content = await ipcRenderer.invoke('backup:read', {
        projectId,
        fileName: backupFileName
      });

      // Restore project content
      await ipcRenderer.invoke('file:write', {
        projectId,
        fileName: 'latest.txt',
        content
      });
    } catch (error) {
      console.error('Failed to restore backup:', error);
      throw error;
    }
  }

  async listBackups(projectId: number): Promise<string[]> {
    try {
      return await ipcRenderer.invoke('backup:list', { projectId });
    } catch (error) {
      console.error('Failed to list backups:', error);
      throw error;
    }
  }

  private async cleanupOldBackups(projectId: number): Promise<void> {
    try {
      const backups = await this.listBackups(projectId);
      const now = Date.now();
      const retentionPeriod = this.retentionDays * 24 * 60 * 60 * 1000;

      // Filter backups to delete based on retention period and max count
      const backupsToDelete = backups
        .filter(backup => {
          const timestamp = parseInt(backup.split('_')[1]);
          return now - timestamp > retentionPeriod;
        })
        .sort()
        .slice(0, Math.max(0, backups.length - this.maxBackups));

      // Delete old backups
      for (const backup of backupsToDelete) {
        await ipcRenderer.invoke('backup:delete', {
          projectId,
          fileName: backup
        });
      }
    } catch (error) {
      console.error('Failed to cleanup old backups:', error);
      // Don't throw error as this is a maintenance operation
    }
  }

  async verifyBackup(projectId: number, backupFileName: string): Promise<boolean> {
    try {
      // Read backup content
      const backupContent = await ipcRenderer.invoke('backup:read', {
        projectId,
        fileName: backupFileName
      });

      // Read current project content
      const projectContent = await ipcRenderer.invoke('file:read', {
        projectId,
        fileName: 'latest.txt'
      });

      // Compare contents
      return backupContent === projectContent;
    } catch (error) {
      console.error('Failed to verify backup:', error);
      return false;
    }
  }

  async deleteBackup(projectId: number, backupFileName: string): Promise<void> {
    try {
      await ipcRenderer.invoke('backup:delete', {
        projectId,
        fileName: backupFileName
      });
    } catch (error) {
      console.error('Failed to delete backup:', error);
      throw error;
    }
  }
} 