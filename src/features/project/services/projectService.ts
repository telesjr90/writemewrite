import { Project, ProjectData, ProjectError, ProjectStats } from '../types';

class ProjectService {
  private static instance: ProjectService;
  private storageKey = 'projects';

  private constructor() {}

  public static getInstance(): ProjectService {
    if (!ProjectService.instance) {
      ProjectService.instance = new ProjectService();
    }
    return ProjectService.instance;
  }

  private getFromStorage(): Project[] {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading from storage:', error);
      return [];
    }
  }

  private saveToStorage(projects: Project[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(projects));
    } catch (error) {
      console.error('Error saving to storage:', error);
      throw new Error('Failed to save projects');
    }
  }

  public async getAllProjects(): Promise<Project[]> {
    try {
      return this.getFromStorage();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async getProject(id: string): Promise<Project> {
    try {
      const projects = this.getFromStorage();
      const project = projects.find(p => p.id === id);
      if (!project) {
        throw new Error('Project not found');
      }
      return project;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async createProject(data: ProjectData): Promise<Project> {
    try {
      const projects = this.getFromStorage();
      const now = Date.now();
      const newProject: Project = {
        id: `project_${now}_${Math.random().toString(36).substring(2, 9)}`,
        title: data.title,
        synopsis: data.synopsis,
        metadata: {
          type: data.type,
          genre: data.genre,
          targetAudience: data.targetAudience,
          exportPreferences: data.exportPreferences,
        },
        createdAt: now,
        updatedAt: now,
        wordCount: 0,
        progress: 0,
        documents: [],
      };

      projects.push(newProject);
      this.saveToStorage(projects);
      return newProject;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async updateProject(
    id: string,
    data: Partial<Project>
  ): Promise<Project> {
    try {
      const projects = this.getFromStorage();
      const index = projects.findIndex(p => p.id === id);
      if (index === -1) {
        throw new Error('Project not found');
      }

      const updatedProject = {
        ...projects[index],
        ...data,
        updatedAt: Date.now(),
      };

      projects[index] = updatedProject;
      this.saveToStorage(projects);
      return updatedProject;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async deleteProject(id: string): Promise<void> {
    try {
      const projects = this.getFromStorage();
      const filteredProjects = projects.filter(p => p.id !== id);
      if (filteredProjects.length === projects.length) {
        throw new Error('Project not found');
      }
      this.saveToStorage(filteredProjects);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async getRecentProjects(limit: number = 5): Promise<Project[]> {
    try {
      const projects = this.getFromStorage();
      return projects.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, limit);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async getProjectStats(): Promise<ProjectStats> {
    try {
      const projects = this.getFromStorage();
      const totalProjects = projects.length;
      const totalWords = projects.reduce((sum, p) => sum + p.wordCount, 0);
      const totalProgress = projects.reduce((sum, p) => sum + p.progress, 0);
      const averageProgress =
        totalProjects > 0 ? totalProgress / totalProjects : 0;

      return {
        totalProjects,
        totalWords,
        averageProgress,
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: unknown): ProjectError {
    console.error('Project service error:', error);
    if (error instanceof Error) {
      return {
        code: 'PROJECT_ERROR',
        message: error.message,
      };
    }
    return {
      code: 'UNKNOWN_ERROR',
      message: 'An unknown error occurred',
    };
  }
}

export const projectService = ProjectService.getInstance();
