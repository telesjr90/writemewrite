import { 
    CharacterDevelopmentAnalysis,
    CharacterArc,
    EmotionalJourney,
    ConflictAnalysis,
    TransformationMetrics
} from '../types/characterDevelopment';

export class CharacterDevelopmentAnalyzer {
    private nlp: NLPProcessor;
    private emotionAnalyzer: EmotionAnalyzer;
    private conflictDetector: ConflictDetector;

    constructor() {
        this.nlp = new NLPProcessor();
        this.emotionAnalyzer = new EmotionAnalyzer();
        this.conflictDetector = new ConflictDetector();
    }

    async analyzeCharacterDevelopment(
        text: string,
        characterName: string
    ): Promise<CharacterDevelopmentAnalysis> {
        const scenes = await this.extractCharacterScenes(text, characterName);
        const emotionalStates = await this.analyzeEmotionalStates(scenes);
        const conflicts = this.detectConflicts(scenes);

        const arc = await this.analyzeCharacterArc(scenes, emotionalStates);
        const emotionalJourney = this.trackEmotionalJourney(emotionalStates);
        const transformationMetrics = this.calculateTransformation(arc, emotionalJourney);

        return {
            arc,
            emotionalJourney,
            conflicts: await this.analyzeConflicts(conflicts),
            transformation: transformationMetrics
        };
    }

    private async analyzeCharacterArc(
        scenes: Scene[],
        emotionalStates: EmotionalState[]
    ): Promise<CharacterArc> {
        const stages = this.identifyArcStages(scenes);
        const completeness = this.calculateArcCompleteness(stages);
        const coherence = this.evaluateArcCoherence(stages, emotionalStates);
        const impact = this.measureArcImpact(stages);

        return {
            stages,
            completeness,
            coherence,
            impact
        };
    }

    private async trackEmotionalJourney(
        states: EmotionalState[]
    ): Promise<EmotionalJourney> {
        const volatility = this.calculateEmotionalVolatility(states);
        const growth = this.measureEmotionalGrowth(states);
        const transitions = this.identifyKeyTransitions(states);

        return {
            states,
            volatility,
            growth,
            keyTransitions: transitions
        };
    }

    private async analyzeConflicts(
        conflicts: ConflictInstance[]
    ): Promise<ConflictAnalysis> {
        return {
            internal: this.categorizeInternalConflicts(conflicts),
            external: this.categorizeExternalConflicts(conflicts),
            resolutionQuality: this.evaluateConflictResolution(conflicts),
            unresolved: this.identifyUnresolvedConflicts(conflicts)
        };
    }
} 