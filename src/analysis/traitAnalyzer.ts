import { CharacterNode, CharacterTrait } from '../types/analysis';
import { performanceMonitor } from '../performance/monitor';
import { logger } from '../logging/config';

export class TraitAnalyzer {
    private readonly nlp: any;
    private readonly traitPatterns: Map<string, RegExp[]>;
    private readonly sentimentAnalyzer: any;

    constructor(nlp: any) {
        this.nlp = nlp;
        this.initializeTraitPatterns();
        this.sentimentAnalyzer = this.initializeSentimentAnalyzer();
    }

    private initializeTraitPatterns() {
        this.traitPatterns = new Map([
            ['personality', [
                /(?:was|is)\s(?:kind|brave|clever|shy|outgoing)/i,
                /(?:had|has)\s(?:a|an)\s(?:gentle|fierce|quiet|bold)\s(?:nature|personality)/i
            ]],
            ['appearance', [
                /(?:tall|short|thin|stout|beautiful|handsome)/i,
                /(?:hair|eyes|face|build)/i
            ]],
            ['skills', [
                /(?:could|can)\s(?:play|sing|write|speak|dance)/i,
                /(?:skilled|talented|expert|master)\s(?:at|in)/i
            ]],
            ['background', [
                /(?:from|born|raised|lived)/i,
                /(?:education|school|university|training)/i
            ]]
        ]);
    }

    private initializeSentimentAnalyzer() {
        // Initialize sentiment analysis tool
        return {};
    }

    async analyze(
        text: string,
        characters: CharacterNode[]
    ): Promise<Map<string, CharacterTrait[]>> {
        performanceMonitor.startMeasurement('trait-analysis');

        try {
            const traits = new Map<string, CharacterTrait[]>();

            for (const character of characters) {
                const characterTraits = await this.analyzeCharacter(
                    text,
                    character
                );
                traits.set(character.id, characterTraits);
            }

            performanceMonitor.endMeasurement('trait-analysis');
            return traits;
        } catch (error) {
            logger.error('Trait analysis error', { error });
            throw error;
        }
    }

    private async analyzeCharacter(
        text: string,
        character: CharacterNode
    ): Promise<CharacterTrait[]> {
        const traits: CharacterTrait[] = [];
        const contexts = this.findCharacterContexts(text, character);

        for (const [category, patterns] of this.traitPatterns) {
            const categoryTraits = this.findTraitsInCategory(
                contexts,
                patterns,
                category
            );
            traits.push(...categoryTraits);
        }

        // Add sentiment-based traits
        const sentimentTraits = await this.analyzeSentiment(contexts);
        traits.push(...sentimentTraits);

        return this.validateAndScoreTraits(traits);
    }

    private findCharacterContexts(
        text: string,
        character: CharacterNode
    ): string[] {
        const contexts: string[] = [];
        const sentences = this.nlp.splitSentences(text);

        for (const sentence of sentences) {
            if (sentence.includes(character.name)) {
                contexts.push(sentence);
            }
        }

        return contexts;
    }

    private findTraitsInCategory(
        contexts: string[],
        patterns: RegExp[],
        category: string
    ): CharacterTrait[] {
        const traits: CharacterTrait[] = [];

        for (const context of contexts) {
            for (const pattern of patterns) {
                const match = context.match(pattern);
                if (match) {
                    traits.push({
                        category,
                        value: match[0],
                        confidence: 0.8,
                        evidence: context
                    });
                }
            }
        }

        return traits;
    }

    private async analyzeSentiment(
        contexts: string[]
    ): Promise<CharacterTrait[]> {
        const traits: CharacterTrait[] = [];

        for (const context of contexts) {
            const sentiment = await this.sentimentAnalyzer.analyze(context);
            if (Math.abs(sentiment.score) > 0.5) {
                traits.push({
                    category: 'disposition',
                    value: sentiment.score > 0 ? 'positive' : 'negative',
                    confidence: Math.abs(sentiment.score),
                    evidence: context
                });
            }
        }

        return traits;
    }

    private validateAndScoreTraits(
        traits: CharacterTrait[]
    ): CharacterTrait[] {
        // Group by trait value to find consistency
        const traitGroups = new Map<string, CharacterTrait[]>();
        
        for (const trait of traits) {
            const key = `${trait.category}:${trait.value}`;
            const group = traitGroups.get(key) || [];
            group.push(trait);
            traitGroups.set(key, group);
        }

        // Keep only traits with sufficient evidence
        return Array.from(traitGroups.values())
            .filter(group => group.length >= 2)
            .map(group => ({
                ...group[0],
                confidence: Math.min(
                    group.length * 0.2,
                    group[0].confidence
                )
            }));
    }
} 