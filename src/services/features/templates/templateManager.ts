export interface Template {
  id: string;
  name: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

interface TemplateStorage {
  templates: Template[];
  categories: string[];
}

const STORAGE_KEY = 'writing_assistant_templates';

export class TemplateManager {
  private static instance: TemplateManager;
  private templates: Template[] = [];
  private categories: Set<string> = new Set();

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): TemplateManager {
    if (!TemplateManager.instance) {
      TemplateManager.instance = new TemplateManager();
    }
    return TemplateManager.instance;
  }

  private loadFromStorage(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: TemplateStorage = JSON.parse(stored);
      this.templates = data.templates;
      this.categories = new Set(data.categories);
    } else {
      // Initialize with default templates
      this.initializeDefaultTemplates();
    }
  }

  private saveToStorage(): void {
    const data: TemplateStorage = {
      templates: this.templates,
      categories: Array.from(this.categories)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  private initializeDefaultTemplates(): void {
    const defaultTemplates: Template[] = [
      {
        id: 'story-basic',
        name: 'Basic Story Structure',
        description: 'A basic template for story writing with sections for setup, conflict, and resolution',
        content: `# [Story Title]

## Setup
[Introduce your main character and setting]

## Conflict
[Present the main conflict or challenge]

## Rising Action
[Develop the story through escalating events]

## Climax
[The turning point of the story]

## Resolution
[Wrap up the story and resolve the conflict]`,
        category: 'Fiction',
        tags: ['story', 'basic', 'structure'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'article-basic',
        name: 'Basic Article Structure',
        description: 'A template for writing articles with introduction, main points, and conclusion',
        content: `# [Article Title]

## Introduction
[Hook your readers and state your main thesis]

## Main Point 1
[Present your first main point with supporting evidence]

## Main Point 2
[Present your second main point with supporting evidence]

## Main Point 3
[Present your third main point with supporting evidence]

## Conclusion
[Summarize your main points and restate your thesis]`,
        category: 'Non-fiction',
        tags: ['article', 'basic', 'structure'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    ];

    this.templates = defaultTemplates;
    defaultTemplates.forEach(template => this.categories.add(template.category));
    this.saveToStorage();
  }

  getTemplates(): Template[] {
    return [...this.templates];
  }

  getTemplate(id: string): Template | null {
    return this.templates.find(t => t.id === id) || null;
  }

  getCategories(): string[] {
    return Array.from(this.categories);
  }

  addTemplate(template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Template {
    const newTemplate: Template = {
      ...template,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.templates.push(newTemplate);
    this.categories.add(template.category);
    this.saveToStorage();

    return newTemplate;
  }

  updateTemplate(id: string, updates: Partial<Omit<Template, 'id' | 'createdAt'>>): Template {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error('Template not found');
    }

    const updatedTemplate: Template = {
      ...this.templates[index],
      ...updates,
      updatedAt: Date.now()
    };

    this.templates[index] = updatedTemplate;
    if (updates.category) {
      this.categories.add(updates.category);
    }
    this.saveToStorage();

    return updatedTemplate;
  }

  deleteTemplate(id: string): void {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) {
      throw new Error('Template not found');
    }

    this.templates.splice(index, 1);
    this.saveToStorage();
  }

  searchTemplates(query: string): Template[] {
    const searchTerms = query.toLowerCase().split(' ');
    return this.templates.filter(template => {
      const searchText = `${template.name} ${template.description} ${template.category} ${template.tags.join(' ')}`.toLowerCase();
      return searchTerms.every(term => searchText.includes(term));
    });
  }

  filterTemplatesByCategory(category: string): Template[] {
    return this.templates.filter(t => t.category === category);
  }

  filterTemplatesByTags(tags: string[]): Template[] {
    return this.templates.filter(t =>
      tags.every(tag => t.tags.includes(tag))
    );
  }
}
