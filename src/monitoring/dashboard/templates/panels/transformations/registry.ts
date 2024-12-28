import { TransformationType } from '../types';

export interface TransformationProcessor {
  processConfig(config: Record<string, any>, variables: Record<string, any>): Promise<Record<string, any>>;
  transform(data: any[], config: Record<string, any>): Promise<any[]>;
}

export class TransformationRegistry {
  private processors: Map<TransformationType, TransformationProcessor> = new Map();

  constructor() {
    this.registerDefaultProcessors();
  }

  registerProcessor(type: TransformationType, processor: TransformationProcessor): void {
    this.processors.set(type, processor);
  }

  getProcessor(type: TransformationType): TransformationProcessor {
    const processor = this.processors.get(type);
    if (!processor) {
      throw new Error(`No processor registered for transformation type: ${type}`);
    }
    return processor;
  }

  private registerDefaultProcessors(): void {
    this.registerProcessor('filter', new FilterTransformation());
    this.registerProcessor('groupBy', new GroupByTransformation());
    this.registerProcessor('aggregate', new AggregateTransformation());
    this.registerProcessor('calculate', new CalculateTransformation());
    this.registerProcessor('rename', new RenameTransformation());
  }
}

// Example transformation processor implementation
class FilterTransformation implements TransformationProcessor {
  async processConfig(config: Record<string, any>, variables: Record<string, any>): Promise<Record<string, any>> {
    return {
      ...config,
      value: typeof config.value === 'string' 
        ? this.interpolateValue(config.value, variables)
        : config.value
    };
  }

  async transform(data: any[], config: Record<string, any>): Promise<any[]> {
    const { field, operator, value } = config;
    return data.filter(item => this.evaluateCondition(item[field], operator, value));
  }

  private interpolateValue(value: string, variables: Record<string, any>): any {
    return value.replace(/\${([^}]+)}/g, (_, path) => {
      return path.split('.').reduce((obj, key) => obj?.[key], variables);
    });
  }

  private evaluateCondition(fieldValue: any, operator: string, value: any): boolean {
    switch (operator) {
      case 'eq': return fieldValue === value;
      case 'neq': return fieldValue !== value;
      case 'gt': return fieldValue > value;
      case 'gte': return fieldValue >= value;
      case 'lt': return fieldValue < value;
      case 'lte': return fieldValue <= value;
      case 'contains': return String(fieldValue).includes(String(value));
      default: return false;
    }
  }
} 