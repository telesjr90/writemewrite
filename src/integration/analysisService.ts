import { DramaticaEngine } from '../analysis/dramatica/engine';
import { CharacterDetector } from '../analysis/characterDetector';
import { AnalysisApi } from '../api/analysisApi';
import { logger } from '../logging/logger';
import { DramaticaAnalysis } from '../types/dramatica';

export class AnalysisService {
    private readonly dramaticaEngine: DramaticaEngine;
    private readonly characterDetector: CharacterDetector;

    constructor() {
        this.dramaticaEngine = new DramaticaEngine();
        this.characterDetector = new CharacterDetector();
    }

    async performIntegratedAnalysis(text: string): Promise<{
        dramatica: DramaticaAnalysis;
        characters: any[];
        metadata: {
            processingTime: number;
            timestamp: string;
        };
    }> {
        const startTime = Date.now();
        logger.info('Starting integrated analysis');

        try {
            const [dramaticaAnalysis, characters] = await Promise.all([
                this.dramaticaEngine.analyze(text),
                this.characterDetector.detect(text)
            ]);

            return {
                dramatica: dramaticaAnalysis,
                characters,
                metadata: {
                    processingTime: Date.now() - startTime,
                    timestamp: new Date().toISOString()
                }
            };
        } catch (error) {
            logger.error('Integrated analysis failed', { error });
            throw error;
        }
    }
} 