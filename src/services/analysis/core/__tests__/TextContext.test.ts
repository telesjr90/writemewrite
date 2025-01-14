import {
  AnnotationType,
  EventType,
  TextAnnotation,
  TextContextBuilder,
  TextMetadata,
  TimelineEvent,
} from '../TextContext';

describe('TextContextBuilder', () => {
  describe('Basic Context Building', () => {
    it('should create an empty context', () => {
      const context = TextContextBuilder.createEmpty();

      expect(context.previousText).toBe('');
      expect(context.currentChapter).toBe(1);
      expect(context.totalChapters).toBe(1);
      expect(context.characters.active.size).toBe(0);
      expect(context.characters.all.size).toBe(0);
      expect(context.settings.size).toBe(0);
      expect(context.currentPosition).toBe(0);
    });

    it('should build context with previous text', () => {
      const text = 'Previous chapter content';
      const context = new TextContextBuilder().withPreviousText(text).build();

      expect(context.previousText).toBe(text);
    });

    it('should set chapter information', () => {
      const context = new TextContextBuilder().withChapter(3, 10).build();

      expect(context.currentChapter).toBe(3);
      expect(context.totalChapters).toBe(10);
    });

    it('should add characters', () => {
      const characters = ['John', 'Mary', 'Peter'];
      const context = new TextContextBuilder()
        .withCharacters(characters)
        .build();

      expect(context.characters.size).toBe(3);
      characters.forEach(char => {
        expect(context.characters.has(char)).toBe(true);
      });
    });

    it('should add settings', () => {
      const settings = ['Castle', 'Garden', 'Forest'];
      const context = new TextContextBuilder().withSettings(settings).build();

      expect(context.settings.size).toBe(3);
      settings.forEach(setting => {
        expect(context.settings.has(setting)).toBe(true);
      });
    });

    it('should set current position', () => {
      const position = 150;
      const context = new TextContextBuilder().withPosition(position).build();

      expect(context.currentPosition).toBe(position);
    });

    it('should default position to 0 when not set', () => {
      const context = new TextContextBuilder()
        .withPreviousText('Some text')
        .build();

      expect(context.currentPosition).toBe(0);
    });

    it('should add characters with active subset', () => {
      const allCharacters = ['John', 'Mary', 'Peter', 'Sarah'];
      const activeCharacters = ['John', 'Mary'];
      const context = new TextContextBuilder()
        .withCharacters(allCharacters, activeCharacters)
        .build();

      expect(context.characters.all.size).toBe(4);
      expect(context.characters.active.size).toBe(2);
      allCharacters.forEach(char => {
        expect(context.characters.all.has(char)).toBe(true);
      });
      activeCharacters.forEach(char => {
        expect(context.characters.active.has(char)).toBe(true);
      });
    });

    it('should add character relationships', () => {
      const characters = ['John', 'Mary', 'Peter'];
      const relationships: [string, string[]][] = [
        ['John', ['Mary']],
        ['Mary', ['John', 'Peter']],
      ];

      const context = new TextContextBuilder()
        .withCharacters(characters)
        .withCharacterRelationships(relationships)
        .build();

      expect(context.characters.relationships?.get('John')).toEqual(['Mary']);
      expect(context.characters.relationships?.get('Mary')).toEqual([
        'John',
        'Peter',
      ]);
    });

    it('should handle character relationships without characters', () => {
      const relationships: [string, string[]][] = [
        ['John', ['Mary']],
        ['Mary', ['John', 'Peter']],
      ];

      const context = new TextContextBuilder()
        .withCharacterRelationships(relationships)
        .build();

      expect(context.characters.active.size).toBe(0);
      expect(context.characters.all.size).toBe(0);
      expect(context.characters.relationships?.get('John')).toEqual(['Mary']);
      expect(context.characters.relationships?.get('Mary')).toEqual([
        'John',
        'Peter',
      ]);
    });
  });

  describe('Metadata Handling', () => {
    it('should add metadata', () => {
      const metadata: TextMetadata = {
        title: 'Test Story',
        author: 'John Doe',
        genre: 'Fantasy',
        language: 'English',
        wordCount: 1000,
        chapterCount: 10,
        version: '1.0.0',
      };

      const context = new TextContextBuilder().withMetadata(metadata).build();

      expect(context.metadata).toEqual(metadata);
    });

    it('should handle partial metadata', () => {
      const metadata: TextMetadata = {
        title: 'Test Story',
        author: 'John Doe',
      };

      const context = new TextContextBuilder().withMetadata(metadata).build();

      expect(context.metadata?.title).toBe('Test Story');
      expect(context.metadata?.author).toBe('John Doe');
      expect(context.metadata?.genre).toBeUndefined();
    });
  });

  describe('Analysis Context', () => {
    it('should add themes', () => {
      const themes = ['Love', 'Betrayal', 'Redemption'];
      const context = new TextContextBuilder().withThemes(themes).build();

      expect(context.themes.size).toBe(3);
      themes.forEach(theme => {
        expect(context.themes.has(theme)).toBe(true);
      });
    });

    it('should add emotions', () => {
      const emotions: [string, number][] = [
        ['joy', 0.8],
        ['sadness', 0.2],
        ['anger', 0.5],
      ];

      const context = new TextContextBuilder().withEmotions(emotions).build();

      expect(context.emotions.size).toBe(3);
      emotions.forEach(([emotion, value]) => {
        expect(context.emotions.get(emotion)).toBe(value);
      });
    });

    it('should add relationships', () => {
      const relationships: [string, string[]][] = [
        ['John', ['Mary', 'Peter']],
        ['Mary', ['John', 'Sarah']],
      ];

      const context = new TextContextBuilder()
        .withRelationships(relationships)
        .build();

      expect(context.relationships.size).toBe(2);
      expect(context.relationships.get('John')).toEqual(['Mary', 'Peter']);
      expect(context.relationships.get('Mary')).toEqual(['John', 'Sarah']);
    });
  });

  describe('Timeline and Annotations', () => {
    it('should add timeline events', () => {
      const events: TimelineEvent[] = [
        {
          id: '1',
          chapter: 1,
          position: 100,
          description: 'First meeting',
          characters: ['John', 'Mary'],
          type: EventType.PLOT_POINT,
          importance: 0.8,
        },
        {
          id: '2',
          chapter: 2,
          position: 200,
          description: 'Conflict begins',
          characters: ['John', 'Peter'],
          type: EventType.CONFLICT,
          importance: 0.9,
        },
      ];

      const context = new TextContextBuilder().withTimeline(events).build();

      expect(context.timeline).toHaveLength(2);
      expect(context.timeline[0].type).toBe(EventType.PLOT_POINT);
      expect(context.timeline[1].type).toBe(EventType.CONFLICT);
    });

    it('should add annotations', () => {
      const annotations: TextAnnotation[] = [
        {
          id: '1',
          type: AnnotationType.COMMENT,
          startPosition: 0,
          endPosition: 10,
          content: 'Important note',
          metadata: { author: 'Editor' },
        },
        {
          id: '2',
          type: AnnotationType.HIGHLIGHT,
          startPosition: 20,
          endPosition: 30,
          content: 'Key passage',
          metadata: { color: 'yellow' },
        },
      ];

      const context = new TextContextBuilder()
        .withAnnotations(annotations)
        .build();

      expect(context.annotations).toHaveLength(2);
      expect(context.annotations[0].type).toBe(AnnotationType.COMMENT);
      expect(context.annotations[1].type).toBe(AnnotationType.HIGHLIGHT);
    });
  });

  describe('Builder Pattern', () => {
    it('should support method chaining', () => {
      const context = new TextContextBuilder()
        .withPreviousText('Previous content')
        .withChapter(2, 5)
        .withCharacters(['John', 'Mary'])
        .withSettings(['Castle'])
        .withThemes(['Love'])
        .withEmotions([['joy', 0.8]])
        .build();

      expect(context.previousText).toBe('Previous content');
      expect(context.currentChapter).toBe(2);
      expect(context.characters.has('John')).toBe(true);
      expect(context.settings.has('Castle')).toBe(true);
      expect(context.themes.has('Love')).toBe(true);
      expect(context.emotions.get('joy')).toBe(0.8);
    });

    it('should create from existing context', () => {
      const initial = new TextContextBuilder()
        .withPreviousText('Initial')
        .withChapter(1, 3)
        .build();

      const modified = TextContextBuilder.from(initial)
        .withPreviousText('Modified')
        .build();

      expect(modified.previousText).toBe('Modified');
      expect(modified.currentChapter).toBe(1);
      expect(modified.totalChapters).toBe(3);
    });
  });
});
