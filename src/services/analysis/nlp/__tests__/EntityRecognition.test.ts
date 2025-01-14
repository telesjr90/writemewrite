import { Entity, EntityType } from '../../../processing/types/Entity';
import { LiteraryEntityRecognizer } from '../EntityRecognition';

describe('LiteraryEntityRecognizer', () => {
  let recognizer: LiteraryEntityRecognizer;

  beforeEach(() => {
    recognizer = new LiteraryEntityRecognizer();
  });

  describe('detectEntities', () => {
    it('should detect entities from text', async () => {
      const text =
        'Harry Potter walked through Hogwarts with Hermione Granger.';
      const entities = await recognizer.detectEntities(text);

      expect(entities).toBeDefined();
      expect(Array.isArray(entities)).toBe(true);
    });

    it('should enhance entities with context', async () => {
      const text = 'Harry raised his wand.';
      const context = {
        previousEntities: [
          {
            id: 'harry-potter',
            type: EntityType.CHARACTER,
            name: 'Harry Potter',
            mentions: [],
            confidence: 0.9,
            metadata: {
              firstMention: 0,
              lastMention: 100,
              frequency: 5,
              importance: 0.8,
            },
          },
        ],
        textContext: 'Previous text about Harry Potter',
        confidence: 0.9,
      };

      const entities = await recognizer.detectEntities(text, context);
      expect(entities.length).toBeGreaterThan(0);
      const harryEntity = entities.find(e => e.id === 'harry-potter');
      expect(harryEntity?.confidence).toBeGreaterThan(0.9);
    });
  });

  describe('trackCharacterMentions', () => {
    it('should track character mentions correctly', () => {
      const entities: Entity[] = [
        {
          id: 'harry-potter',
          type: EntityType.CHARACTER,
          name: 'Harry Potter',
          mentions: [
            {
              text: 'Harry',
              startIndex: 0,
              endIndex: 5,
              confidence: 0.9,
            },
          ],
          confidence: 0.9,
          metadata: {
            firstMention: 0,
            lastMention: 5,
            frequency: 1,
            importance: 0.8,
          },
        },
      ];

      const mentionMap = recognizer.trackCharacterMentions(entities);
      expect(mentionMap['harry-potter']).toBeDefined();
      expect(mentionMap['harry-potter'].length).toBe(1);
    });
  });

  describe('resolveCoReferences', () => {
    it('should resolve co-references in text', async () => {
      const text = 'Harry Potter cast a spell. He waved his wand.';
      const entities: Entity[] = [
        {
          id: 'harry-potter',
          type: EntityType.CHARACTER,
          name: 'Harry Potter',
          mentions: [
            {
              text: 'Harry Potter',
              startIndex: 0,
              endIndex: 12,
              confidence: 0.9,
            },
          ],
          confidence: 0.9,
          metadata: {
            firstMention: 0,
            lastMention: 12,
            frequency: 1,
            importance: 0.8,
          },
        },
      ];

      const references = await recognizer.resolveCoReferences(text, entities);
      expect(Array.isArray(references)).toBe(true);
    });
  });
});
