import { TextContext } from '../../core/TextContext';
import { LiteraryThemeAnalyzer } from '../ThemeDetection';

describe('LiteraryThemeAnalyzer', () => {
  let analyzer: LiteraryThemeAnalyzer;
  let mockContext: TextContext;

  beforeEach(() => {
    analyzer = new LiteraryThemeAnalyzer();
    mockContext = {
      previousText: '',
      currentChapter: 1,
      totalChapters: 1,
      characters: new Set(['John', 'Mary']),
      settings: new Set(['garden']),
      currentPosition: 0,
    };
  });

  describe('Theme Detection', () => {
    it('should detect explicit themes', async () => {
      const text =
        'The love between them grew stronger each day. Their passion was undeniable.';
      const themes = await analyzer.detectThemes(text, mockContext);

      expect(themes).toHaveLength(1);
      expect(themes[0].name).toBe('love');
      expect(themes[0].strength).toBeGreaterThan(0);
    });

    it('should detect implicit themes through symbolism', async () => {
      const text =
        'The light pierced through the darkness, illuminating their path forward. ' +
        'As dawn broke, shadows retreated and hope returned.';
      const themes = await analyzer.detectThemes(text, mockContext);

      const lightTheme = themes.find(t =>
        t.name.toLowerCase().includes('light')
      );
      expect(lightTheme).toBeDefined();
      expect(lightTheme?.relatedThemes).toContain('hope');
    });

    it('should consolidate related themes', async () => {
      const text =
        'The fire of passion burned within. The flames of desire could not be extinguished.';
      const themes = await analyzer.detectThemes(text, mockContext);

      // Should consolidate fire/flame references into a single theme
      const fireThemes = themes.filter(
        t =>
          t.name.toLowerCase().includes('fire') ||
          t.name.toLowerCase().includes('flame')
      );
      expect(fireThemes).toHaveLength(1);
    });
  });

  describe('Symbolic Pattern Analysis', () => {
    it('should identify recurring symbolic patterns', async () => {
      const text =
        'The mirror reflected her true self. ' +
        'Looking into the mirror, she saw her fears. ' +
        'The mirror showed what others could not see.';
      const themes = await analyzer.detectThemes(text, mockContext);

      const mirrorTheme = themes.find(t =>
        t.name.toLowerCase().includes('mirror')
      );
      expect(mirrorTheme).toBeDefined();
      expect(mirrorTheme?.occurrences).toHaveLength(3);
    });

    it('should calculate symbol significance based on context', async () => {
      mockContext.currentPosition = 500; // Middle of the text
      mockContext.previousText = 'Previous text...';

      const text =
        'The water cleansed their wounds. ' +
        'John stepped into the healing waters. ' +
        'Mary watched the purifying stream.';
      const themes = await analyzer.detectThemes(text, mockContext);

      const waterTheme = themes.find(t =>
        t.name.toLowerCase().includes('water')
      );
      expect(waterTheme).toBeDefined();
      expect(waterTheme?.strength).toBeGreaterThan(0.5);
      expect(waterTheme?.relatedThemes).toContain('purification');
    });

    it('should consider character associations in symbol significance', async () => {
      const text =
        'John carried the light of truth. ' +
        'Mary followed the light. ' +
        'Together they brought light to others.';
      const themes = await analyzer.detectThemes(text, mockContext);

      const lightTheme = themes.find(t =>
        t.name.toLowerCase().includes('light')
      );
      expect(lightTheme).toBeDefined();
      expect(
        lightTheme?.occurrences.some(o => o.characters.includes('John'))
      ).toBe(true);
      expect(
        lightTheme?.occurrences.some(o => o.characters.includes('Mary'))
      ).toBe(true);
    });
  });

  describe('Theme Progression', () => {
    it('should track theme progression through text', async () => {
      const text =
        'The darkness surrounded them. ' +
        'A small light appeared. ' +
        'The light grew stronger. ' +
        'Finally, light conquered darkness.';
      mockContext.currentPosition = 100;

      const themes = await analyzer.detectThemes(text, mockContext);
      const lightTheme = themes.find(t =>
        t.name.toLowerCase().includes('light')
      );

      expect(lightTheme).toBeDefined();
      const progression = analyzer.trackThemeProgression(
        [lightTheme!],
        mockContext
      );
      expect(progression.trend).toBe('increasing');
    });

    it('should calculate theme strength across chapters', async () => {
      mockContext.currentChapter = 2;
      mockContext.totalChapters = 3;

      const text =
        'The garden bloomed with life. ' +
        'In the garden, they found peace. ' +
        'The garden held many secrets.';
      const themes = await analyzer.detectThemes(text, mockContext);

      const gardenTheme = themes.find(t =>
        t.name.toLowerCase().includes('garden')
      );
      expect(gardenTheme).toBeDefined();

      const strength = analyzer.calculateThemeStrength(
        gardenTheme!,
        mockContext
      );
      expect(strength.overall).toBeGreaterThan(0);
      expect(strength.byChapter.get(2)).toBeDefined();
    });
  });

  describe('Theme Sentiment Analysis', () => {
    it('should analyze theme sentiment correctly', async () => {
      const text =
        'The beautiful garden brought joy and peace. ' +
        'The garden was a sanctuary of happiness. ' +
        'In the garden, all troubles melted away.';
      const themes = await analyzer.detectThemes(text, mockContext);

      const gardenTheme = themes.find(t =>
        t.name.toLowerCase().includes('garden')
      );
      expect(gardenTheme).toBeDefined();
      expect(gardenTheme?.sentiment.positive).toBeGreaterThan(
        gardenTheme?.sentiment.negative
      );
    });

    it('should handle mixed sentiments', async () => {
      const text =
        'The dark forest was frightening. ' +
        'Yet in the darkness, they found strength. ' +
        'The darkness taught them courage.';
      const themes = await analyzer.detectThemes(text, mockContext);

      const darkTheme = themes.find(t => t.name.toLowerCase().includes('dark'));
      expect(darkTheme).toBeDefined();
      expect(darkTheme?.sentiment.positive).toBeGreaterThan(0);
      expect(darkTheme?.sentiment.negative).toBeGreaterThan(0);
    });
  });
});
