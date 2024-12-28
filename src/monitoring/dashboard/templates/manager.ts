export class TemplateManager {
  private validator: TemplateValidator;

  constructor() {
    this.validator = new TemplateValidator();
  }

  async createTemplate(definition: TemplateDefinition): Promise<Template> {
    // Validate template
    const validationResult = await this.validator.validateTemplate(definition);
    if (!validationResult.isValid) {
      throw new TemplateValidationError(validationResult.errors);
    }

    // Process and store template
    const template = new Template(definition);
    await this.store.saveTemplate(template);

    return template;
  }

  async updateTemplate(id: string, updates: Partial<TemplateDefinition>): Promise<Template> {
    const existing = await this.store.getTemplate(id);
    if (!existing) {
      throw new TemplateNotFoundError(id);
    }

    const updated = {
      ...existing,
      ...updates,
      metadata: {
        ...existing.metadata,
        updated: new Date()
      }
    };

    // Validate updated template
    const validationResult = await this.validator.validateTemplate(updated);
    if (!validationResult.isValid) {
      throw new TemplateValidationError(validationResult.errors);
    }

    // Store updated template
    await this.store.saveTemplate(updated);

    return updated;
  }
} 