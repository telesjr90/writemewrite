import { TemplateDefinition, TemplateVariable, VariableType } from '../types';
import { ValidationError } from '../errors';

interface ProcessingContext {
  originalValues: Record<string, any>;
  processedValues: Record<string, any>;
  dependencies: Map<string, Set<string>>;
}

export class TemplateVariableProcessor {
  private interpolationRegex = /\${([^}]+)}/g;

  async process(
    template: TemplateDefinition,
    values: Record<string, any>
  ): Promise<Record<string, any>> {
    const context: ProcessingContext = {
      originalValues: values,
      processedValues: {},
      dependencies: this.buildDependencyGraph(template.variables)
    };

    // Validate no circular dependencies
    this.validateDependencies(context.dependencies);

    // Process variables in dependency order
    const processOrder = this.getProcessingOrder(context.dependencies);
    
    for (const variableName of processOrder) {
      const variable = template.variables.find(v => v.name === variableName);
      if (!variable) continue;

      context.processedValues[variableName] = await this.processVariable(
        variable,
        values[variableName],
        context
      );
    }

    return context.processedValues;
  }

  private async processVariable(
    variable: TemplateVariable,
    value: any,
    context: ProcessingContext
  ): Promise<any> {
    // Handle undefined values
    if (value === undefined) {
      if (variable.required && variable.default === undefined) {
        throw new ValidationError(`Required variable ${variable.name} is missing`);
      }
      value = variable.default;
    }

    // Process based on variable type
    const processed = await this.processValueByType(value, variable.type);

    // Apply variable-specific transformations
    if (variable.transform) {
      return this.applyTransformation(processed, variable.transform, context);
    }

    return processed;
  }

  private async processValueByType(value: any, type: VariableType): Promise<any> {
    switch (type) {
      case 'string':
        return String(value);
      
      case 'number':
        const num = Number(value);
        if (isNaN(num)) {
          throw new ValidationError(`Cannot convert ${value} to number`);
        }
        return num;
      
      case 'boolean':
        if (typeof value === 'string') {
          return ['true', '1', 'yes'].includes(value.toLowerCase());
        }
        return Boolean(value);
      
      case 'array':
        if (!Array.isArray(value)) {
          return [value];
        }
        return value;
      
      case 'object':
        if (typeof value !== 'object') {
          throw new ValidationError(`Expected object, got ${typeof value}`);
        }
        return value;
      
      case 'datetime':
        const date = new Date(value);
        if (isNaN(date.getTime())) {
          throw new ValidationError(`Invalid date value: ${value}`);
        }
        return date;
      
      default:
        return value;
    }
  }

  private async applyTransformation(
    value: any,
    transform: TemplateVariable['transform'],
    context: ProcessingContext
  ): Promise<any> {
    if (typeof transform === 'function') {
      return transform(value, context.processedValues);
    }

    if (typeof transform === 'string') {
      return this.interpolateString(transform, {
        value,
        ...context.processedValues
      });
    }

    return value;
  }

  private buildDependencyGraph(
    variables: TemplateVariable[]
  ): Map<string, Set<string>> {
    const dependencies = new Map<string, Set<string>>();

    for (const variable of variables) {
      const deps = new Set<string>();
      
      // Check for dependencies in default values
      if (typeof variable.default === 'string') {
        this.extractDependencies(variable.default, deps);
      }

      // Check for dependencies in transformations
      if (typeof variable.transform === 'string') {
        this.extractDependencies(variable.transform, deps);
      }

      // Add explicit dependencies
      if (variable.dependencies) {
        for (const dep of Object.values(variable.dependencies)) {
          deps.add(dep.field);
        }
      }

      dependencies.set(variable.name, deps);
    }

    return dependencies;
  }

  private extractDependencies(text: string, deps: Set<string>): void {
    const matches = text.matchAll(this.interpolationRegex);
    for (const match of matches) {
      const [, variable] = match;
      deps.add(variable.split('.')[0]);
    }
  }

  private validateDependencies(dependencies: Map<string, Set<string>>): void {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const checkCycles = (variable: string): void => {
      if (recursionStack.has(variable)) {
        throw new ValidationError(
          `Circular dependency detected involving ${variable}`
        );
      }

      if (visited.has(variable)) return;

      visited.add(variable);
      recursionStack.add(variable);

      for (const dep of dependencies.get(variable) || []) {
        checkCycles(dep);
      }

      recursionStack.delete(variable);
    };

    for (const variable of dependencies.keys()) {
      checkCycles(variable);
    }
  }

  private getProcessingOrder(
    dependencies: Map<string, Set<string>>
  ): string[] {
    const order: string[] = [];
    const visited = new Set<string>();

    const visit = (variable: string): void => {
      if (visited.has(variable)) return;

      visited.add(variable);
      
      for (const dep of dependencies.get(variable) || []) {
        visit(dep);
      }

      order.push(variable);
    };

    for (const variable of dependencies.keys()) {
      visit(variable);
    }

    return order;
  }

  private interpolateString(
    template: string,
    values: Record<string, any>
  ): string {
    return template.replace(this.interpolationRegex, (_, path) => {
      const value = path.split('.').reduce((obj, key) => obj?.[key], values);
      return value !== undefined ? String(value) : '';
    });
  }
} 