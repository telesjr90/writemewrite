export interface ProjectMetadata {
  type: 'novel' | 'short_story' | 'screenplay';
  genre?: string;
  targetAudience?: string;
  exportPreferences?: {
    format?: string;
    template?: string;
    settings?: Record<string, unknown>;
  };
}

export interface Project {
  id: string;
  title: string;
  synopsis: string;
  metadata: ProjectMetadata;
  createdAt: number;
  updatedAt: number;
  lastModified: number;
  wordCount: number;
  chapterCount: number;
  characterCount: number;
  progress: number;
  isFavorite: boolean;
  chapterStatuses?: Map<string, 'draft' | 'review' | 'complete'>;
  documents: {
    id: string;
    title: string;
    content: string;
    createdAt: number;
    updatedAt: number;
  }[];
}

export interface ProjectData {
  title: string;
  synopsis: string;
  type: ProjectMetadata['type'];
  genre?: string;
  targetAudience?: string;
  exportPreferences?: ProjectMetadata['exportPreferences'];
}

export interface ProjectStats {
  totalProjects: number;
  totalWords: number;
  averageProgress: number;
}

export interface ProjectFilters {
  type?: ProjectMetadata['type'];
  genre?: string;
  favoritesOnly: boolean;
  sortBy: 'title' | 'lastModified' | 'progress' | 'wordCount';
  sortDirection?: 'asc' | 'desc';
  search: string;
}

export interface ProjectError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
