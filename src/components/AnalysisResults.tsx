import React from 'react';
import type { TextAnalysis } from '../types/text';
import { Badge } from './design-system/Badge';
import { Card } from './design-system/Card';
import { Chip } from './design-system/Chip';
import { Skeleton } from './design-system/Skeleton';
import { Table } from './design-system/Table';

interface AnalysisResultsProps {
  analysis?: TextAnalysis;
  isLoading?: boolean;
}

const Section: React.FC<{
  title: string;
  children: React.ReactNode;
  className?: string;
}> = React.memo(({ title, children, className = '' }) => (
  <Card className={`p-4 ${className}`}>
    <h2 className="text-xl font-semibold mb-4">{title}</h2>
    {children}
  </Card>
));

Section.displayName = 'Section';

export const AnalysisResults: React.FC<AnalysisResultsProps> = React.memo(({
  analysis,
  isLoading = false
}) => {
  if (isLoading) {
    return (
      <div className="space-y-8" role="status" aria-busy="true">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <Card className="flex items-center justify-center h-64">
        <p className="text-gray-500" role="status">No analysis results available</p>
      </Card>
    );
  }

  const {
    characters = [],
    themes = [],
    relationships = new Map(),
    metadata = {
      processedLength: 0,
      chunkCount: 0,
      processingTime: 0
    }
  } = analysis;

  const characterRows = characters.map(char => ({
    id: char.id || char.name,
    name: char.name,
    type: char.type || 'Unknown'
  }));

  const themeRows = themes.map((theme, index) => ({
    id: index,
    name: theme.name,
    strength: theme.strength
  }));

  return (
    <div className="space-y-8" role="region" aria-label="Analysis Results">
      <Section title="Characters" className="overflow-hidden">
        {characters.length > 0 ? (
          <Table
            data={characterRows}
            columns={[
              { header: 'Name', accessor: 'name' },
              {
                header: 'Type',
                accessor: 'type',
                cell: (value) => (
                  <Badge variant="outline" color="primary">
                    {value}
                  </Badge>
                )
              }
            ]}
            aria-label="Characters list"
          />
        ) : (
          <p className="text-gray-500">No characters detected</p>
        )}
      </Section>

      <Section title="Themes">
        {themes.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {themes.map((theme, index) => (
              <Chip
                key={index}
                label={theme.name}
                color={theme.strength > 0.7 ? 'primary' : 'default'}
                size="medium"
                onDelete={undefined}
              >
                {theme.name}
                <span className="ml-2 text-xs opacity-75">
                  {Math.round(theme.strength * 100)}%
                </span>
              </Chip>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No themes detected</p>
        )}
      </Section>

      <Section title="Relationships">
        {relationships.size > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from(relationships).map(([key, value], index) => (
              <Card
                key={index}
                className="p-3 text-sm"
                variant="outlined"
                role="listitem"
              >
                <div className="font-medium">{key}</div>
                <div className="text-gray-600 mt-1">{value}</div>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No relationships detected</p>
        )}
      </Section>

      {metadata && (
        <div className="text-sm text-gray-500 mt-4" aria-label="Analysis metadata">
          <div>Processed length: {metadata.processedLength} characters</div>
          <div>Chunks analyzed: {metadata.chunkCount}</div>
          <div>Processing time: {metadata.processingTime}ms</div>
        </div>
      )}
    </div>
  );
});

AnalysisResults.displayName = 'AnalysisResults';
