import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';
import { EmotionDetector } from './emotionDetector';
import type { 
    CharacterNode, 
    Relationship, 
    RelationshipDynamics,
    RelationshipContext,
    EmotionAnalysis 
} from '../types/analysis';

interface InteractionContext {
    text: string;
    position: number;
    emotionalContext?: EmotionAnalysis;
    relationshipIndicators: string[];
}

export class RelationshipAnalyzer {
    private readonly nlp: any;
    private readonly emotionDetector: EmotionDetector;
    private readonly relationshipPatterns: Map<string, RegExp>;
    private readonly interactionPatterns: Map<string, RegExp>;
    private readonly contextWindow: number = 150; // Increased context window

    constructor(nlp: any) {
        this.nlp = nlp;
        this.emotionDetector = new EmotionDetector();
        this.relationshipPatterns = new Map([
            ['family', /(?:father|mother|sister|brother|daughter|son|aunt|uncle|cousin|grandparent|family)/i],
            ['friend', /(?:friend|companion|ally|partner|confidant|close|trust)/i],
            ['romantic', /(?:love|lover|husband|wife|married|dating|attracted|relationship)/i],
            ['professional', /(?:colleague|coworker|boss|employee|supervisor|subordinate|mentor|student)/i],
            ['adversary', /(?:enemy|rival|opponent|adversary|nemesis|foe|antagonist)/i],
            ['acquaintance', /(?:acquaintance|neighbor|associate|contact|familiar)/i]
        ]);

        this.interactionPatterns = new Map([
            ['positive', /(?:help|support|care|trust|respect|admire|like|enjoy|appreciate)/i],
            ['negative', /(?:hate|distrust|despise|resent|dislike|oppose|fight|argue)/i],
            ['neutral', /(?:know|meet|work|interact|deal|communicate|talk|discuss)/i],
            ['complex', /(?:complicated|mixed|confused|uncertain|ambivalent|conflicted)/i]
        ]);
    }

    async analyze(text: string, characters: CharacterNode[]): Promise<Relationship[]> {
        performanceMonitor.startMeasurement('relationship-analysis');

        try {
            const relationships: Relationship[] = [];
            const characterPairs = this.generateCharacterPairs(characters);

            // Analyze each pair of characters in parallel
            const analysisPromises = characterPairs.map(pair => 
                this.analyzeCharacterPair(text, pair[0], pair[1])
            );

            const results = await Promise.all(analysisPromises);
            relationships.push(...results.filter((r): r is Relationship => r !== null));

            // Post-process relationships for consistency
            this.validateRelationships(relationships);
            this.resolveConflictingRelationships(relationships);

            performanceMonitor.endMeasurement('relationship-analysis');
            return relationships;
        } catch (error) {
            logger.error('Relationship analysis error', { error });
            throw error;
        }
    }

    private generateCharacterPairs(characters: CharacterNode[]): [CharacterNode, CharacterNode][] {
        const pairs: [CharacterNode, CharacterNode][] = [];
        for (let i = 0; i < characters.length; i++) {
            for (let j = i + 1; j < characters.length; j++) {
                pairs.push([characters[i], characters[j]]);
            }
        }
        return pairs;
    }

    private async analyzeCharacterPair(
        text: string,
        char1: CharacterNode,
        char2: CharacterNode
    ): Promise<Relationship | null> {
        const contexts = await this.findInteractionContexts(text, char1, char2);
        if (contexts.length === 0) return null;

        const relationshipType = this.determineRelationshipType(contexts);
        const dynamics = await this.analyzeDynamics(contexts);
        const strength = this.calculateRelationshipStrength(contexts, dynamics);

        if (strength > 0.3) { // Minimum relationship strength threshold
            return {
                character1: char1.name,
                character2: char2.name,
                type: relationshipType,
                strength,
                dynamics: dynamics.map(d => ({
                    type: d.type,
                    description: d.description,
                    evidence: d.evidence
                }))
            };
        }

        return null;
    }

    private async findInteractionContexts(
        text: string,
        char1: CharacterNode,
        char2: CharacterNode
    ): Promise<InteractionContext[]> {
        const contexts: InteractionContext[] = [];
        const sentences = this.nlp.splitSentences(text);

        for (let i = 0; i < sentences.length; i++) {
            const sentence = sentences[i];
            if (this.containsCharacters(sentence, char1.name, char2.name)) {
                const surroundingContext = this.extractSurroundingContext(sentences, i);
                const emotionalContext = await this.analyzeEmotionalContext(surroundingContext);
                const relationshipIndicators = this.findRelationshipIndicators(surroundingContext);

                contexts.push({
                    text: surroundingContext,
                    position: text.indexOf(sentence),
                    emotionalContext,
                    relationshipIndicators
                });
            }
        }

        return contexts;
    }

    private containsCharacters(text: string, char1: string, char2: string): boolean {
        const normalizedText = text.toLowerCase();
        return normalizedText.includes(char1.toLowerCase()) && 
               normalizedText.includes(char2.toLowerCase());
    }

    private extractSurroundingContext(sentences: string[], currentIndex: number): string {
        const contextSize = 2; // Number of sentences before and after
        const start = Math.max(0, currentIndex - contextSize);
        const end = Math.min(sentences.length, currentIndex + contextSize + 1);
        return sentences.slice(start, end).join(' ');
    }

    private async analyzeEmotionalContext(context: string): Promise<EmotionAnalysis> {
        return this.emotionDetector.analyze(context);
    }

    private findRelationshipIndicators(context: string): string[] {
        const indicators: string[] = [];
        for (const [type, pattern] of this.relationshipPatterns) {
            if (pattern.test(context)) {
                indicators.push(type);
            }
        }
        for (const [type, pattern] of this.interactionPatterns) {
            if (pattern.test(context)) {
                indicators.push(type);
            }
        }
        return indicators;
    }

    private determineRelationshipType(contexts: InteractionContext[]): string {
        const typeCounts = new Map<string, number>();
        
        contexts.forEach(context => {
            context.relationshipIndicators.forEach(indicator => {
                typeCounts.set(indicator, (typeCounts.get(indicator) || 0) + 1);
            });
        });

        // Weight recent interactions more heavily
        const recentContexts = contexts.slice(-Math.ceil(contexts.length / 3));
        recentContexts.forEach(context => {
            context.relationshipIndicators.forEach(indicator => {
                typeCounts.set(indicator, (typeCounts.get(indicator) || 0) + 0.5);
            });
        });

        return Array.from(typeCounts.entries())
            .sort((a, b) => b[1] - a[1])[0]?.[0] || 'unknown';
    }

    private async analyzeDynamics(contexts: InteractionContext[]): Promise<Array<{
        type: string;
        description: string;
        evidence: string;
    }>> {
        const dynamics: Array<{
            type: string;
            description: string;
            evidence: string;
        }> = [];

        // Analyze emotional progression
        const emotionalProgression = contexts.map(c => c.emotionalContext?.dominantEmotions[0]);
        const emotionalShifts = this.detectEmotionalShifts(emotionalProgression);

        // Analyze interaction patterns
        const interactionPatterns = this.analyzeInteractionPatterns(contexts);

        // Combine emotional shifts and interaction patterns
        dynamics.push(...emotionalShifts.map(shift => ({
            type: 'emotional_shift',
            description: `Relationship shows ${shift.description}`,
            evidence: shift.evidence
        })));

        dynamics.push(...interactionPatterns.map(pattern => ({
            type: 'interaction_pattern',
            description: pattern.description,
            evidence: pattern.evidence
        })));

        return dynamics;
    }

    private detectEmotionalShifts(emotionalProgression: Array<{
        emotion: string;
        intensity: number;
    } | undefined>): Array<{
        description: string;
        evidence: string;
    }> {
        const shifts: Array<{
            description: string;
            evidence: string;
        }> = [];

        // Analyze emotional trends
        const validEmotions = emotionalProgression.filter((e): e is NonNullable<typeof e> => e !== undefined);
        if (validEmotions.length < 2) return shifts;

        // Detect significant changes in emotion
        for (let i = 1; i < validEmotions.length; i++) {
            const prev = validEmotions[i - 1];
            const curr = validEmotions[i];

            if (prev.emotion !== curr.emotion) {
                shifts.push({
                    description: `emotional shift from ${prev.emotion} to ${curr.emotion}`,
                    evidence: `Emotional intensity changed from ${prev.intensity} to ${curr.intensity}`
                });
            }
        }

        return shifts;
    }

    private analyzeInteractionPatterns(contexts: InteractionContext[]): Array<{
        description: string;
        evidence: string;
    }> {
        const patterns: Array<{
            description: string;
            evidence: string;
        }> = [];

        // Count interaction types
        const interactionCounts = new Map<string, number>();
        contexts.forEach(context => {
            context.relationshipIndicators.forEach(indicator => {
                interactionCounts.set(indicator, (interactionCounts.get(indicator) || 0) + 1);
            });
        });

        // Identify dominant patterns
        const totalInteractions = Array.from(interactionCounts.values())
            .reduce((sum, count) => sum + count, 0);

        interactionCounts.forEach((count, type) => {
            const percentage = (count / totalInteractions) * 100;
            if (percentage > 30) { // Significant pattern threshold
                patterns.push({
                    description: `Shows predominantly ${type} interactions`,
                    evidence: `${Math.round(percentage)}% of interactions are ${type}`
                });
            }
        });

        return patterns;
    }

    private calculateRelationshipStrength(
        contexts: InteractionContext[],
        dynamics: Array<{ type: string; description: string; evidence: string; }>
    ): number {
        let strength = 0;

        // Factor 1: Frequency of interactions
        strength += Math.min(contexts.length / 10, 0.4); // Max 0.4 from frequency

        // Factor 2: Emotional intensity
        const averageEmotionalIntensity = contexts.reduce((sum, context) => 
            sum + (context.emotionalContext?.emotionalIntensity || 0), 0) / contexts.length;
        strength += averageEmotionalIntensity * 0.3; // Max 0.3 from emotional intensity

        // Factor 3: Relationship indicators
        const uniqueIndicators = new Set(
            contexts.flatMap(c => c.relationshipIndicators)
        ).size;
        strength += Math.min(uniqueIndicators / 5, 0.2); // Max 0.2 from indicators

        // Factor 4: Dynamic complexity
        strength += Math.min(dynamics.length / 5, 0.1); // Max 0.1 from dynamics

        return Math.min(1, strength);
    }

    private validateRelationships(relationships: Relationship[]): void {
        relationships.forEach(relationship => {
            if (relationship.strength < 0 || relationship.strength > 1) {
                logger.warn('Invalid relationship strength detected', { relationship });
                relationship.strength = Math.max(0, Math.min(1, relationship.strength));
            }
        });
    }

    private resolveConflictingRelationships(relationships: Relationship[]): void {
        const relationshipMap = new Map<string, Relationship>();

        relationships.forEach(relationship => {
            const key = [relationship.character1, relationship.character2]
                .sort()
                .join('_');

            const existing = relationshipMap.get(key);
            if (existing) {
                // Keep the relationship with higher strength or more recent dynamics
                if (relationship.strength > existing.strength || 
                    relationship.dynamics.length > existing.dynamics.length) {
                    relationshipMap.set(key, relationship);
                }
            } else {
                relationshipMap.set(key, relationship);
            }
        });

        relationships.length = 0;
        relationships.push(...Array.from(relationshipMap.values()));
    }
} 