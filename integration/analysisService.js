"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisService = void 0;
const engine_1 = require("../analysis/dramatica/engine");
const characterDetector_1 = require("../analysis/characterDetector");
const logger_1 = require("../logging/logger");
class AnalysisService {
    constructor() {
        this.dramaticaEngine = new engine_1.DramaticaEngine();
        this.characterDetector = new characterDetector_1.CharacterDetector();
    }
    async performIntegratedAnalysis(text) {
        const startTime = Date.now();
        logger_1.logger.info('Starting integrated analysis');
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
        }
        catch (error) {
            logger_1.logger.error('Integrated analysis failed', { error });
            throw error;
        }
    }
}
exports.AnalysisService = AnalysisService;
