import { ProjectData } from './project';

export interface BackupData extends ProjectData {
  backupDate: string;
  originalId: string;
  isBackup: true;
}

export function isBackupData(data: ProjectData): data is BackupData {
  return (
    'backupDate' in data &&
    'originalId' in data &&
    'isBackup' in data &&
    data.isBackup === true
  );
}
