import { within } from '@testing-library/dom';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type {
  LinguisticFeatures,
  ReadabilityScore,
  StyleMetrics,
} from '../../../features/analysis/types/text-analysis';
import { TextMetricsVisualization } from '../TextMetricsVisualization';

const mockLinguisticFeatures: LinguisticFeatures = {
  passiveVoice: 0.2,
  complexWords: 0.3,
  adverbUsage: 0.15,
  sentenceVariety: 0.7,
  transitionWords: 0.25,
  sentenceLengthVariance: 0.5,
};

const mockMetrics: StyleMetrics = {
  wordCount: 500,
  sentenceCount: 50,
  paragraphCount: 10,
  vocabularyDiversity: 0.8,
  linguisticFeatures: mockLinguisticFeatures,
};

const mockReadability: ReadabilityScore = {
  overallScore: 75,
  fleschKincaid: 75,
  gunningFog: 12,
  colemanLiau: 10,
  smog: 11,
  ari: 9,
};

describe('TextMetricsVisualization', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <TextMetricsVisualization
        metrics={mockMetrics}
        readability={mockReadability}
      />
    );
    expect(container).toBeTruthy();
  });

  it('includes proper accessibility attributes', () => {
    const { container } = render(
      <TextMetricsVisualization
        metrics={mockMetrics}
        readability={mockReadability}
      />
    );

    const chart = within(container).getByRole('img', {
      name: /text metrics visualization/i,
    });
    expect(chart).toHaveAttribute('aria-label');
    expect(chart).toHaveAttribute('role', 'img');
  });

  it('renders metric bars correctly', () => {
    const { container } = render(
      <TextMetricsVisualization
        metrics={mockMetrics}
        readability={mockReadability}
      />
    );

    const bars = within(container).getAllByRole('graphics-symbol');
    expect(bars.length).toBeGreaterThan(0);
    bars.forEach(bar => {
      expect(bar).toHaveAttribute('aria-label');
    });
  });

  it('handles empty or zero values gracefully', () => {
    const emptyLinguisticFeatures: LinguisticFeatures = {
      passiveVoice: 0,
      complexWords: 0,
      adverbUsage: 0,
      sentenceVariety: 0,
      transitionWords: 0,
      sentenceLengthVariance: 0,
    };

    const emptyMetrics: StyleMetrics = {
      wordCount: 0,
      sentenceCount: 0,
      paragraphCount: 0,
      vocabularyDiversity: 0,
      linguisticFeatures: emptyLinguisticFeatures,
    };

    const { container } = render(
      <TextMetricsVisualization
        metrics={emptyMetrics}
        readability={mockReadability}
      />
    );

    expect(container).toBeTruthy();

    // Verify empty state rendering
    const chart = within(container).getByRole('img', {
      name: /text metrics visualization/i,
    });
    expect(chart).toBeInTheDocument();
  });
});
