import { MetricsProcessor, TextAnalysis } from '../MetricsProcessor';

describe('MetricsProcessor', () => {
  let processor: MetricsProcessor;

  const mockAnalysis: TextAnalysis = {
    text: 'This is a sample text with some dialogue. "Hello," said John. "Hi," replied Mary. The action began swiftly.',
    chapter: 'Chapter 1',
    type: 'dialogue',
    emotions: [
      { name: 'Joy', score: 0.6 },
      { name: 'Neutral', score: 0.4 },
    ],
  };

  const mockAnalysis2: TextAnalysis = {
    text: 'The battle raged on. Swords clashed and shields splintered. Warriors charged forward with fierce determination.',
    chapter: 'Chapter 2',
    type: 'action',
    emotions: [
      { name: 'Anger', score: 0.7 },
      { name: 'Fear', score: 0.3 },
    ],
  };

  beforeEach(() => {
    processor = new MetricsProcessor();
  });

  it('initializes with default metrics', () => {
    const metrics = processor.getCurrentMetrics();
    expect(metrics).toEqual({
      pacing: {
        overall: 0,
        byChapter: [],
        sceneBreakdown: {
          action: 0,
          dialogue: 0,
          exposition: 0,
        },
      },
      complexity: {
        readability: 0,
        sentenceVariety: 0,
        vocabularyRichness: 0,
      },
      emotions: {
        primary: '',
        intensity: 0,
        distribution: {},
      },
    });
  });

  it('processes text analysis and updates metrics', () => {
    processor.processTextAnalysis(mockAnalysis);
    const metrics = processor.getCurrentMetrics();

    expect(metrics.pacing.byChapter).toHaveLength(1);
    expect(metrics.pacing.byChapter[0].chapter).toBe('Chapter 1');
    expect(metrics.pacing.sceneBreakdown.dialogue).toBe(100);
    expect(metrics.emotions.primary).toBe('Joy');
  });

  it('handles multiple text analyses', () => {
    processor.processTextAnalysis(mockAnalysis);
    processor.processTextAnalysis(mockAnalysis2);
    const metrics = processor.getCurrentMetrics();

    expect(metrics.pacing.byChapter).toHaveLength(2);
    expect(metrics.pacing.sceneBreakdown.action).toBe(50);
    expect(metrics.pacing.sceneBreakdown.dialogue).toBe(50);
  });

  it('calculates complexity metrics correctly', () => {
    processor.processTextAnalysis(mockAnalysis);
    const metrics = processor.getCurrentMetrics();

    expect(metrics.complexity.readability).toBeGreaterThan(0);
    expect(metrics.complexity.sentenceVariety).toBeGreaterThan(0);
    expect(metrics.complexity.vocabularyRichness).toBeGreaterThan(0);
  });

  it('aggregates emotion distributions', () => {
    processor.processTextAnalysis(mockAnalysis);
    processor.processTextAnalysis(mockAnalysis2);
    const metrics = processor.getCurrentMetrics();

    expect(metrics.emotions.distribution).toHaveProperty('Joy');
    expect(metrics.emotions.distribution).toHaveProperty('Anger');
    expect(metrics.emotions.distribution).toHaveProperty('Fear');
    expect(metrics.emotions.distribution).toHaveProperty('Neutral');
  });

  it('notifies subscribers of updates', () => {
    const mockCallback = jest.fn();
    const unsubscribe = processor.subscribe(mockCallback);

    processor.processTextAnalysis(mockAnalysis);
    expect(mockCallback).toHaveBeenCalledTimes(1);
    expect(mockCallback).toHaveBeenCalledWith(
      expect.objectContaining({
        pacing: expect.any(Object),
        complexity: expect.any(Object),
        emotions: expect.any(Object),
      })
    );

    unsubscribe();
    processor.processTextAnalysis(mockAnalysis2);
    expect(mockCallback).toHaveBeenCalledTimes(1);
  });

  it('clears cache and resets metrics', () => {
    processor.processTextAnalysis(mockAnalysis);
    processor.processTextAnalysis(mockAnalysis2);

    processor.clearCache();
    const metrics = processor.getCurrentMetrics();

    expect(metrics.pacing.byChapter).toHaveLength(0);
    expect(metrics.pacing.overall).toBe(0);
    expect(metrics.emotions.distribution).toEqual({});
  });

  describe('Metrics Calculations', () => {
    it('calculates pacing score based on text type', () => {
      processor.processTextAnalysis(mockAnalysis); // dialogue
      processor.processTextAnalysis(mockAnalysis2); // action
      const metrics = processor.getCurrentMetrics();

      const dialogueScore = metrics.pacing.byChapter.find(
        ch => ch.chapter === 'Chapter 1'
      )?.value;
      const actionScore = metrics.pacing.byChapter.find(
        ch => ch.chapter === 'Chapter 2'
      )?.value;

      expect(actionScore).toBeGreaterThan(dialogueScore!);
    });

    it('calculates sentence variety accurately', () => {
      const complexAnalysis: TextAnalysis = {
        text: 'Short sentence. This is a longer sentence with more words. Very, very, very long and complex sentence with multiple clauses and interesting punctuation!',
        chapter: 'Chapter 3',
        type: 'exposition',
        emotions: [],
      };

      processor.processTextAnalysis(complexAnalysis);
      const metrics = processor.getCurrentMetrics();

      expect(metrics.complexity.sentenceVariety).toBeGreaterThan(0);
    });

    it('calculates vocabulary richness correctly', () => {
      const repetitiveAnalysis: TextAnalysis = {
        text: 'The cat saw the cat and the cat saw that the cat was a cat.',
        chapter: 'Chapter 4',
        type: 'exposition',
        emotions: [],
      };

      const variedAnalysis: TextAnalysis = {
        text: 'The quick brown fox jumps over the lazy dog.',
        chapter: 'Chapter 5',
        type: 'exposition',
        emotions: [],
      };

      processor.processTextAnalysis(repetitiveAnalysis);
      const repetitiveMetrics = processor.getCurrentMetrics();

      processor.clearCache();
      processor.processTextAnalysis(variedAnalysis);
      const variedMetrics = processor.getCurrentMetrics();

      expect(variedMetrics.complexity.vocabularyRichness).toBeGreaterThan(
        repetitiveMetrics.complexity.vocabularyRichness
      );
    });
  });
});
