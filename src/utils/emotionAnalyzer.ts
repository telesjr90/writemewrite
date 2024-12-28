import { EmotionalState, EmotionalTransition } from '../types/characterDevelopment';

export class EmotionAnalyzer {
    private readonly emotionLexicon: Map<string, number>;
    private readonly emotionPatterns: EmotionPattern[];

    constructor() {
        this.emotionLexicon = this.loadEmotionLexicon();
        this.emotionPatterns = this.defineEmotionPatterns();
    }

    async analyzeEmotionalState(text: string): Promise<EmotionalState> {
        const emotions = await this.detectEmotions(text);
        const intensity = this.calculateEmotionalIntensity(emotions);
        const dominantEmotion = this.identifyDominantEmotion(emotions);

        return {
            emotions,
            intensity,
            dominantEmotion,
            timestamp: new Date(),
            context: this.extractEmotionalContext(text)
        };
    }

    identifyEmotionalTransitions(
        states: EmotionalState[]
    ): EmotionalTransition[] {
        const transitions: EmotionalTransition[] = [];
        
        for (let i = 1; i < states.length; i++) {
            const change = this.calculateEmotionalChange(
                states[i-1],
                states[i]
            );
            
            if (this.isSignificantTransition(change)) {
                transitions.push({
                    from: states[i-1],
                    to: states[i],
                    magnitude: change.magnitude,
                    type: this.categorizeTransition(change)
                });
            }
        }
        
        return transitions;
    }

    private calculateEmotionalChange(
        previous: EmotionalState,
        current: EmotionalState
    ): EmotionalChange {
        // Calculate emotional vector changes
        const changes = new Map<string, number>();
        
        for (const [emotion, intensity] of current.emotions) {
            const previousIntensity = previous.emotions.get(emotion) || 0;
            changes.set(emotion, intensity - previousIntensity);
        }
        
        return {
            changes,
            magnitude: this.calculateChangeMagnitude(changes),
            direction: this.determineChangeDirection(changes)
        };
    }
} 