import { 
    ConflictDetectionResult,
    Conflict,
    ConflictPattern,
    ConflictResolution
} from '../types/conflictDetection';
import { EmotionAnalyzer } from './emotionAnalyzer';

export class ConflictDetector {
    private emotionAnalyzer: EmotionAnalyzer;
    private patternMatcher: ConflictPatternMatcher;
    private dramaticaMapper: DramaticaConflictMapper;

    constructor() {
        this.emotionAnalyzer = new EmotionAnalyzer();
        this.patternMatcher = new ConflictPatternMatcher();
        this.dramaticaMapper = new DramaticaConflictMapper();
    }

    async detectConflicts(text: string): Promise<ConflictDetectionResult> {
        const scenes = await this.parseScenes(text);
        const conflicts = await this.identifyConflicts(scenes);
        const patterns = this.analyzeConflictPatterns(conflicts);
        const resolutions = await this.trackResolutions(conflicts, scenes);

        return {
            conflicts,
            patterns,
            resolutions,
            metrics: this.calculateConflictMetrics(conflicts, patterns, resolutions)
        };
    }

    private async identifyConflicts(scenes: Scene[]): Promise<Conflict[]> {
        const conflicts: Conflict[] = [];

        for (const scene of scenes) {
            const sceneConflicts = await this.analyzeSceneConflicts(scene);
            
            for (const conflict of sceneConflicts) {
                const existingConflict = conflicts.find(c => 
                    this.isRelatedConflict(c, conflict)
                );

                if (existingConflict) {
                    this.updateExistingConflict(existingConflict, conflict);
                } else {
                    conflicts.push(this.initializeNewConflict(conflict));
                }
            }
        }

        return conflicts;
    }

    private async analyzeSceneConflicts(scene: Scene): Promise<Conflict[]> {
        const dialogueConflicts = await this.analyzeDialogueConflicts(scene);
        const actionConflicts = await this.analyzeActionConflicts(scene);
        const internalConflicts = await this.detectInternalConflicts(scene);

        return this.mergeConflicts([
            ...dialogueConflicts,
            ...actionConflicts,
            ...internalConflicts
        ]);
    }

    private async trackResolutions(
        conflicts: Conflict[],
        scenes: Scene[]
    ): Promise<ConflictResolution[]> {
        return conflicts.map(conflict => {
            const resolution = this.findResolution(conflict, scenes);
            const impact = this.assessResolutionImpact(resolution, conflict);
            
            return {
                conflictId: conflict.id,
                type: this.determineResolutionType(resolution),
                quality: this.evaluateResolutionQuality(resolution),
                impact,
                consequences: this.identifyConsequences(resolution, scenes)
            };
        });
    }
} 