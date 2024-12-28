import { monitoring } from './monitoring';
import { logging } from './logging';

interface Span {
  id: string;
  parentId?: string;
  name: string;
  startTime: number;
  endTime?: number;
  attributes: Record<string, any>;
  events: SpanEvent[];
  status: 'active' | 'completed' | 'error';
}

interface SpanEvent {
  name: string;
  timestamp: number;
  attributes?: Record<string, any>;
}

class TracingService {
  private static instance: TracingService;
  private activeSpans: Map<string, Span> = new Map();
  private completedSpans: Span[] = [];
  private readonly MAX_SPANS = 1000;

  private constructor() {}

  static getInstance(): TracingService {
    if (!TracingService.instance) {
      TracingService.instance = new TracingService();
    }
    return TracingService.instance;
  }

  startSpan(name: string, parentId?: string): string {
    const id = this.generateSpanId();
    const span: Span = {
      id,
      parentId,
      name,
      startTime: performance.now(),
      attributes: {},
      events: [],
      status: 'active'
    };

    this.activeSpans.set(id, span);
    logging.debug(`Started span: ${name}`, { spanId: id, parentId });
    return id;
  }

  endSpan(spanId: string, error?: Error): void {
    const span = this.activeSpans.get(spanId);
    if (!span) {
      logging.warn(`Attempted to end non-existent span: ${spanId}`);
      return;
    }

    span.endTime = performance.now();
    span.status = error ? 'error' : 'completed';
    if (error) {
      span.attributes.error = error.message;
      span.attributes.stackTrace = error.stack;
    }

    this.activeSpans.delete(spanId);
    this.completedSpans.unshift(span);
    if (this.completedSpans.length > this.MAX_SPANS) {
      this.completedSpans.pop();
    }

    // Report span metrics
    monitoring.logMetrics('span_duration', {
      value: span.endTime - span.startTime,
      tags: {
        name: span.name,
        status: span.status
      }
    });

    logging.debug(`Ended span: ${span.name}`, {
      spanId,
      duration: span.endTime - span.startTime,
      status: span.status
    });
  }

  addSpanEvent(spanId: string, name: string, attributes?: Record<string, any>): void {
    const span = this.activeSpans.get(spanId);
    if (!span) {
      logging.warn(`Attempted to add event to non-existent span: ${spanId}`);
      return;
    }

    const event: SpanEvent = {
      name,
      timestamp: performance.now(),
      attributes
    };

    span.events.push(event);
  }

  setSpanAttribute(spanId: string, key: string, value: any): void {
    const span = this.activeSpans.get(spanId);
    if (!span) {
      logging.warn(`Attempted to set attribute on non-existent span: ${spanId}`);
      return;
    }

    span.attributes[key] = value;
  }

  getActiveSpans(): Span[] {
    return Array.from(this.activeSpans.values());
  }

  getCompletedSpans(): Span[] {
    return this.completedSpans;
  }

  private generateSpanId(): string {
    return Math.random().toString(36).substring(2);
  }
}

export const tracing = TracingService.getInstance(); 