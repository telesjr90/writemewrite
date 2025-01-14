import React, { useCallback, useState } from 'react';
import type { NarrativeResult } from '../types/narrative';
import type { TextAnalysis } from '../types/text';
import { analyzeNarrative } from '../utils/narrativeAnalysis';
import { Badge } from './design-system/Badge';
import { Button } from './design-system/Button';
import { Card } from './design-system/Card';
import { Chip } from './design-system/Chip';
import { Skeleton } from './design-system/Skeleton';
import { Snackbar } from './design-system/Snackbar';
import { Table } from './design-system/Table';
import { TextField } from './design-system/TextField';

interface NarrativeAnalyzerProps {
  onAnalysis: (analysis: TextAnalysis) => void;
  className?: string;
}

const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  className?: string;
}> = React.memo(({ title, children, className = '' }) => (
  <div className={`mb-6 ${className}`}>
    <h3 className="text-xl font-semibold mb-4">{title}</h3>
    {children}
  </div>
));

Section.displayName = 'Section';

export const NarrativeAnalyzer: React.FC<NarrativeAnalyzerProps> = React.memo(({
  onAnalysis,
  className
}) => {
  const [text, setText] = useState('');
  const [analysis, setAnalysis] = useState<NarrativeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async (text: string) => {
    if (!text.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const result = await analyzeNarrative(text);
      const enrichedAnalysis = {
        ...result,
        commonWords: [],
        wordCount: text.split(/\s+/).length,
        charCount: text.length,
        sentenceCount: text.split(/[.!?]+/).length,
        paragraphCount: text.split(/\n\s*\n/).length,
        averageWordLength: text.length / text.split(/\s+/).length,
        readingTime: Math.ceil(text.split(/\s+/).length / 200)
      };

      setAnalysis(result);
      onAnalysis(enrichedAnalysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
      console.error('Analysis failed:', err);
    } finally {
      setLoading(false);
    }
  }, [onAnalysis]);

  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  }, []);

  return (
    <Card className={`max-w-4xl mx-auto ${className}`}>
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold">Narrative Analyzer</h1>

        <div className="space-y-4">
          <TextField
            multiline
            rows={8}
            value={text}
            onChange={handleTextChange}
            placeholder="Enter your narrative text here..."
            disabled={loading}
            fullWidth
            aria-label="Narrative text to analyze"
            error={Boolean(error)}
            helperText={error}
          />

          <Button
            variant="contained"
            onClick={() => handleAnalyze(text)}
            disabled={!text.trim() || loading}
            aria-busy={loading}
          >
            {loading ? 'Analyzing...' : 'Analyze'}
          </Button>
        </div>

        {loading ? (
          <div className="space-y-4" role="status" aria-label="Loading analysis">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : analysis ? (
          <div className="space-y-6" role="region" aria-label="Analysis Results">
            <h2 className="text-xl font-semibold">Analysis Results</h2>

            <Section title="Characters">
              <Table
                data={analysis.characters}
                columns={[
                  {
                    header: 'Name',
                    accessor: 'name'
                  },
                  {
                    header: 'Type',
                    accessor: 'type',
                    cell: (value) => (
                      <Badge color="primary">{value}</Badge>
                    )
                  }
                ]}
                aria-label="Characters list"
              />
            </Section>

            <Section title="Themes">
              <div className="flex flex-wrap gap-2">
                {analysis.themes.map(theme => (
                  <Chip
                    key={theme.id}
                    label={theme.name}
                    color={theme.strength > 0.7 ? 'primary' : 'default'}
                    size="medium"
                  >
                    {theme.name}
                    <span className="ml-2 text-xs opacity-75">
                      {Math.round(theme.strength * 100)}%
                    </span>
                  </Chip>
                ))}
              </div>

              <div className="mt-4 space-y-2">
                {analysis.themes.map(theme => (
                  <Card key={theme.id} variant="outlined" className="p-3">
                    <div className="font-medium">{theme.name}</div>
                    <ul className="mt-2 space-y-1 text-sm text-gray-600">
                      {theme.references.slice(0, 3).map((ref, idx) => (
                        <li key={idx}>{ref}</li>
                      ))}
                    </ul>
                  </Card>
                ))}
              </div>
            </Section>

            <Section title="Plot Points">
              <div className="space-y-3">
                {analysis.plotPoints.slice(0, 5).map(point => (
                  <Card key={point.id} variant="outlined" className="p-3">
                    <div className="flex items-center justify-between">
                      <div>{point.description}</div>
                      <Badge color={point.importance > 0.7 ? 'primary' : 'default'}>
                        Importance: {Math.round(point.importance * 100)}%
                      </Badge>
                    </div>
                  </Card>
                ))}
              </div>
            </Section>
          </div>
        ) : null}

        <Snackbar
          open={Boolean(error)}
          onClose={() => setError(null)}
          message={error || ''}
          severity="error"
          autoHideDuration={6000}
        />
      </div>
    </Card>
  );
});

NarrativeAnalyzer.displayName = 'NarrativeAnalyzer';
