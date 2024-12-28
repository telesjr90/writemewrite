"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisApi = void 0;
const engine_1 = require("../analysis/dramatica/engine");
const service_1 = require("../cache/service");
const logger_1 = require("../logging/logger");
class AnalysisApi {
    static async analyzeText(text, options = {}) {
        const cacheKey = this.getCacheKey(text, options);
        try {
            // Check cache
            const cached = await service_1.cacheService.get(cacheKey);
            if (cached)
                return cached;
            // Perform comprehensive analysis
            const [basicAnalysis, dramaticaAnalysis] = await Promise.all([
                this.performBasicAnalysis(text, options),
                this.performDramaticaAnalysis(text, options)
            ]);
            const result = {
                ...basicAnalysis,
                dramatica: dramaticaAnalysis,
                timestamp: new Date().toISOString()
            };
            // Cache results
            await service_1.cacheService.set(cacheKey, result);
            return result;
        }
        catch (error) {
            logger_1.logger.error('Analysis failed', { error, text: text.substring(0, 100) });
            throw new AnalysisError('Failed to analyze text', error);
        }
    }
    static getCacheKey(text, options) {
        return `analysis:${Buffer.from(text).toString('base64')}:${JSON.stringify(options)}`;
    }
    static async performBasicAnalysis(text, options) {
        // Basic text analysis implementation
        return {
            wordCount: text.split(/\s+/).length,
            sentiment: await this.analyzeSentiment(text),
            language: this.detectLanguage(text)
        };
    }
    static async performDramaticaAnalysis(text, options) {
        return await this.dramaticaEngine.analyze(text);
    }
}
exports.AnalysisApi = AnalysisApi;
AnalysisApi.dramaticaEngine = new engine_1.DramaticaEngine();
