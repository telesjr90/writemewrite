import { TextContext } from '../../core/TextContext';
import { NLPContextTracker } from '../ContextTracker';
import { EmotionMap } from '../SentimentAnalysis';

describe('NLPContextTracker', () => {
  let contextTracker: NLPContextTracker;
  let baseEmotions: EmotionMap;

  beforeEach(() => {
    contextTracker = new NLPContextTracker();
    baseEmotions = {
      joy: 0.5,
      sadness: 0.3,
      anger: 0.2,
      fear: 0.4,
      trust: 0.6,
      disgust: 0.1,
      anticipation: 0.4,
      surprise: 0.3,
    };
  });

  describe('applyContext', () => {
    it('should modify emotions based on scene context', () => {
      const context: TextContext = {
        scene: {
          type: 'funeral',
          intensity: 0.8,
        },
        characters: null,
        timeframe: null,
        themes: null,
      };

      const modifiedEmotions = contextTracker.applyContext(
        baseEmotions,
        context
      );

      expect(modifiedEmotions.sadness).toBeGreaterThan(baseEmotions.sadness);
      expect(modifiedEmotions.joy).toBeLessThan(baseEmotions.joy);
    });

    it('should modify emotions based on character context', () => {
      const context: TextContext = {
        scene: null,
        characters: {
          active: ['Enemy', 'Rival'],
          relationships: {},
        },
        timeframe: null,
        themes: null,
      };

      const modifiedEmotions = contextTracker.applyContext(
        baseEmotions,
        context
      );

      expect(modifiedEmotions.anger).toBeGreaterThan(baseEmotions.anger);
      expect(modifiedEmotions.trust).toBeLessThan(baseEmotions.trust);
    });

    it('should modify emotions based on time context', () => {
      const context: TextContext = {
        scene: null,
        characters: null,
        timeframe: {
          period: 'night',
          significance: 0.7,
        },
        themes: null,
      };

      const modifiedEmotions = contextTracker.applyContext(
        baseEmotions,
        context
      );

      expect(modifiedEmotions.fear).toBeGreaterThan(baseEmotions.fear);
      expect(modifiedEmotions.anticipation).toBeGreaterThan(
        baseEmotions.anticipation
      );
    });

    it('should normalize emotions to prevent exceeding 1.0', () => {
      const context: TextContext = {
        scene: {
          type: 'battle',
          intensity: 1.0,
        },
        characters: {
          active: ['Enemy'],
          relationships: {},
        },
        timeframe: {
          period: 'night',
          significance: 1.0,
        },
        themes: null,
      };

      const modifiedEmotions = contextTracker.applyContext(
        baseEmotions,
        context
      );

      const maxEmotion = Math.max(...Object.values(modifiedEmotions));
      expect(maxEmotion).toBeLessThanOrEqual(1.0);
    });
  });

  describe('updateContext', () => {
    it('should update scene context based on new text', () => {
      const initialContext: TextContext = {
        scene: null,
        characters: null,
        timeframe: null,
        themes: null,
      };

      const newText =
        'The funeral procession moved slowly through the cemetery.';
      const updatedContext = contextTracker.updateContext(
        initialContext,
        newText
      );

      expect(updatedContext.scene).toBeTruthy();
      expect(updatedContext.scene?.type).toMatch(/funeral|cemetery/);
      expect(updatedContext.scene?.intensity).toBeGreaterThan(0);
    });

    it('should update character context based on new text', () => {
      const initialContext: TextContext = {
        scene: null,
        characters: null,
        timeframe: null,
        themes: null,
      };

      const newText =
        'John and Mary walked together while Peter watched from afar.';
      const updatedContext = contextTracker.updateContext(
        initialContext,
        newText
      );

      expect(updatedContext.characters).toBeTruthy();
      expect(updatedContext.characters?.active).toContain('John');
      expect(updatedContext.characters?.active).toContain('Mary');
      expect(updatedContext.characters?.active).toContain('Peter');
    });

    it('should update time context based on new text', () => {
      const initialContext: TextContext = {
        scene: null,
        characters: null,
        timeframe: null,
        themes: null,
      };

      const newText =
        'As morning approached, they had been walking for 2 hours.';
      const updatedContext = contextTracker.updateContext(
        initialContext,
        newText
      );

      expect(updatedContext.timeframe).toBeTruthy();
      expect(updatedContext.timeframe?.period).toBe('morning');
      expect(updatedContext.timeframe?.duration).toMatch(/2 hours/);
    });

    it('should preserve existing context when updating with new text', () => {
      const initialContext: TextContext = {
        scene: {
          type: 'battle',
          intensity: 0.8,
        },
        characters: {
          active: ['Warrior'],
          relationships: {},
        },
        timeframe: null,
        themes: null,
      };

      const newText = 'The night grew darker as the storm approached.';
      const updatedContext = contextTracker.updateContext(
        initialContext,
        newText
      );

      expect(updatedContext.scene?.type).toBe('battle');
      expect(updatedContext.scene?.intensity).toBe(0.8);
      expect(updatedContext.characters?.active).toContain('Warrior');
      expect(updatedContext.timeframe?.period).toBe('night');
    });
  });

  describe('getRelevantContext', () => {
    it('should extract scene context from text', () => {
      const text = 'The wedding celebration was filled with joy and laughter.';
      const context = contextTracker.getRelevantContext(text);

      expect(context.scene).toBeTruthy();
      expect(context.scene?.type).toMatch(/wedding|celebration/);
      expect(context.scene?.intensity).toBeGreaterThan(0);
    });

    it('should extract character context from text', () => {
      const text =
        'Sarah confronted Michael about the betrayal while Emma watched.';
      const context = contextTracker.getRelevantContext(text);

      expect(context.characters).toBeTruthy();
      expect(context.characters?.active).toContain('Sarah');
      expect(context.characters?.active).toContain('Michael');
      expect(context.characters?.active).toContain('Emma');
    });

    it('should extract time context from text', () => {
      const text =
        'During the evening, they spent 3 hours discussing their plans.';
      const context = contextTracker.getRelevantContext(text);

      expect(context.timeframe).toBeTruthy();
      expect(context.timeframe?.period).toBe('evening');
      expect(context.timeframe?.duration).toMatch(/3 hours/);
      expect(context.timeframe?.sequence).toBe('during');
    });

    it('should extract theme context from text', () => {
      const text =
        'Love and betrayal were constant themes in their relationship, as trust wavered between moments of passion and doubt.';
      const context = contextTracker.getRelevantContext(text);

      expect(context.themes).toBeTruthy();
      expect(context.themes).toContain('love');
      expect(context.themes).toContain('betrayal');
      expect(context.themes).toContain('trust');
    });

    it('should return null for context aspects not present in text', () => {
      const text = 'The simple statement contained no specific context.';
      const context = contextTracker.getRelevantContext(text);

      expect(context.scene).toBeNull();
      expect(context.characters).toBeNull();
      expect(context.timeframe).toBeNull();
    });
  });
});
