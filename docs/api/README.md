# API Documentation

## Analysis Service

The Analysis Service provides comprehensive analysis capabilities for belief systems, cognitive patterns, domains, and impacts.

### Methods

#### analyzeText(text: string, options?: ImpactAnalysisOptions): Promise<AnalysisResult>

Performs a complete analysis of the provided text.

```typescript
interface ImpactAnalysisOptions {
  filters?: ImpactFilter;
  sort?: ImpactSort;
  groupBy?: keyof Impact;
  includeMetrics?: boolean;
  includeTimeline?: boolean;
  timeframeStart?: Date;
  timeframeEnd?: Date;
}

const result = await analysisService.analyzeText("Sample text", {
  includeMetrics: true,
  includeTimeline: true
});
```

#### analyzeCognitive(text: string): Promise<CognitiveAnalysis>

Analyzes cognitive patterns in the text.

```typescript
const cognitiveResult = await analysisService.analyzeCognitive("Sample text");
```

### Error Handling

All methods throw errors with descriptive messages. Always wrap API calls in try-catch blocks:

```typescript
try {
  const result = await analysisService.analyzeText(text);
} catch (error) {
  console.error('Analysis failed:', error);
}
```

### Rate Limits

- Maximum text length: 10,000 characters
- Rate limit: 100 requests per minute
- Concurrent analysis limit: 5 per user