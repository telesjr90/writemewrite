import { Character } from './character';
import { TextMetrics, Theme } from './text-analysis';

// Base project interfaces
export interface ProjectMetadata {
  type: 'novel' | 'short-story' | 'screenplay';
  genre: string;
  targetAudience: string;
  exportPreferences: {
    format: 'pdf' | 'docx' | 'epub';
    includeNotes: boolean;
    includeMeta: boolean;
  };
}

export interface Document {
  id: string;
  name: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  projectId: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  synopsis: string;
  metadata: ProjectMetadata;
  createdAt: number;
  updatedAt: number;
  documents: Document[];
  wordCount: number;
  progress: number;
}

export type ProjectData = Omit<
  Project,
  'id' | 'createdAt' | 'updatedAt' | 'documents' | 'wordCount' | 'progress'
>;

export interface ProjectFile {
  name: string;
  path: string;
  content: string;
  lastModified: Date;
}

export interface AnalysisResult {
  metrics: TextMetrics;
  characters?: Character[];
  themes?: Theme[];
  suggestions: string[];
  timestamp: Date;
}
