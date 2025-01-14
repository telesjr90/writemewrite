import { TextContext } from '../../core/TextContext';
import {
  ArcStatus,
  InteractionType,
  LiteraryCharacterAnalyzer,
  RelationType,
} from '../CharacterNetwork';

describe('LiteraryCharacterAnalyzer', () => {
  let analyzer: LiteraryCharacterAnalyzer;
  let mockContext: TextContext;

  beforeEach(() => {
    analyzer = new LiteraryCharacterAnalyzer();
    mockContext = {
      previousText: '',
      currentChapter: 1,
      totalChapters: 1,
      characters: {
        active: new Set(['John', 'Mary']),
        all: new Set(['John', 'Mary', 'Peter']),
        relationships: new Map([
          ['John', ['Mary']],
          ['Mary', ['John', 'Peter']],
        ]),
      },
      settings: new Set(['garden']),
      currentPosition: 0,
    };
  });

  describe('Character Detection', () => {
    it('should detect characters from text and context', async () => {
      const text =
        'John and Mary talked in the garden. Peter watched from afar.';
      const network = await analyzer.buildNetwork(text, mockContext);

      expect(network.characters.size).toBe(3);
      expect(network.characters.has('John')).toBe(true);
      expect(network.characters.has('Mary')).toBe(true);
      expect(network.characters.has('Peter')).toBe(true);
    });

    it('should assign higher importance to active characters', async () => {
      const text =
        'John and Mary talked in the garden. Peter watched from afar.';
      const network = await analyzer.buildNetwork(text, mockContext);

      const john = network.characters.get('John')!;
      const peter = network.characters.get('Peter')!;

      expect(john.importance).toBeGreaterThan(peter.importance);
    });

    it('should initialize relationships from context', async () => {
      const text = 'John and Mary talked in the garden.';
      const network = await analyzer.buildNetwork(text, mockContext);

      const john = network.characters.get('John')!;
      const mary = network.characters.get('Mary')!;

      expect(john.relationships.has('Mary')).toBe(true);
      expect(mary.relationships.has('John')).toBe(true);
      expect(mary.relationships.has('Peter')).toBe(true);
    });
  });

  describe('Relationship Analysis', () => {
    it('should analyze relationships between characters', async () => {
      const text = 'John smiled at Mary. They were good friends.';
      const network = await analyzer.buildNetwork(text, mockContext);

      const john = network.characters.get('John')!;
      const relationship = john.relationships.get('Mary')!;

      expect(relationship.type).toBe(RelationType.FRIEND);
      expect(relationship.sentiment).toBeGreaterThan(0);
    });

    it('should track interactions between characters', async () => {
      const text = 'John spoke to Mary. Mary replied to John.';
      const network = await analyzer.buildNetwork(text, mockContext);

      const john = network.characters.get('John')!;
      const relationship = john.relationships.get('Mary')!;

      expect(relationship.interactions.length).toBe(2);
      expect(relationship.interactions[0].type).toBe(InteractionType.DIALOGUE);
    });

    it('should update existing relationships', async () => {
      const text = 'John and Mary had a heated argument.';
      const network = await analyzer.buildNetwork(text, mockContext);

      const john = network.characters.get('John')!;
      const relationship = john.relationships.get('Mary')!;

      expect(relationship.sentiment).toBeLessThan(0);
      expect(relationship.type).toBe(RelationType.CONFLICT);
    });
  });

  describe('Character Arcs', () => {
    it('should track character arc progression', async () => {
      const text = 'John faced his fears and grew stronger.';
      const network = await analyzer.buildNetwork(text, mockContext);

      const john = network.characters.get('John')!;
      expect(john.arc.progression).toBeGreaterThan(0);
      expect(john.arc.completionStatus).toBe(ArcStatus.IN_PROGRESS);
    });

    it('should identify emotional journey points', async () => {
      const text = 'John felt overwhelmed by fear, but then found courage.';
      const network = await analyzer.buildNetwork(text, mockContext);

      const john = network.characters.get('John')!;
      expect(john.arc.emotionalJourney.length).toBeGreaterThan(0);
      expect(john.arc.emotionalJourney[0].emotion).toBe('fear');
      expect(john.arc.emotionalJourney[1].emotion).toBe('courage');
    });
  });

  describe('Network Metrics', () => {
    it('should calculate network density', async () => {
      const text = 'John, Mary, and Peter formed a close group.';
      const network = await analyzer.buildNetwork(text, mockContext);

      expect(network.metrics.density).toBeGreaterThan(0);
      expect(network.metrics.density).toBeLessThanOrEqual(1);
    });

    it('should identify central characters', async () => {
      const text = 'Everyone looked to Mary for guidance.';
      const network = await analyzer.buildNetwork(text, mockContext);

      expect(network.metrics.centralCharacters).toContain('Mary');
    });

    it('should detect character communities', async () => {
      const text = 'John and Mary were close, while Peter kept to himself.';
      const network = await analyzer.buildNetwork(text, mockContext);

      const communities = network.metrics.communities;
      expect(communities.size).toBeGreaterThan(0);

      // Find the community containing John and Mary
      const johnMaryCommunity = Array.from(communities.values()).find(
        community => community.has('John') && community.has('Mary')
      );
      expect(johnMaryCommunity).toBeDefined();
      expect(johnMaryCommunity?.has('Peter')).toBe(false);
    });
  });
});
