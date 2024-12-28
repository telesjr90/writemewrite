"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DramaticaAnalysisError = exports.DramaticaApi = void 0;
const client_1 = require("./client");
const service_1 = require("../cache/service");
const logger_1 = require("../logging/logger");
class DramaticaApi {
    static async analyzeThroughlines(text) {
        const cacheKey = `${this.CACHE_PREFIX}throughlines:${this.hashText(text)}`;
        try {
            // Check cache
            const cached = await service_1.cacheService.get(cacheKey);
            if (cached)
                return cached;
            // Perform analysis
            const result = await client_1.apiClient.post('/dramatica/throughlines', { text });
            // Cache result
            await service_1.cacheService.set(cacheKey, result, this.CACHE_TTL);
            return result;
        }
        catch (error) {
            logger_1.logger.error('Throughline analysis failed', { error });
            throw new DramaticaAnalysisError('Failed to analyze throughlines', error);
        }
    }
    static async validateStoryStructure(structure) {
        try {
            return await client_1.apiClient.post('/dramatica/validate', { structure });
        }
        catch (error) {
            logger_1.logger.error('Structure validation failed', { error });
            throw new DramaticaAnalysisError('Failed to validate structure', error);
        }
    }
    static async getStoryElements(text) {
        const cacheKey = `${this.CACHE_PREFIX}elements:${this.hashText(text)}`;
        try {
            const cached = await service_1.cacheService.get(cacheKey);
            if (cached)
                return cached;
            const result = await client_1.apiClient.post('/dramatica/elements', { text });
            await service_1.cacheService.set(cacheKey, result, this.CACHE_TTL);
            return result;
        }
        catch (error) {
            logger_1.logger.error('Elements analysis failed', { error });
            throw new DramaticaAnalysisError('Failed to get story elements', error);
        }
    }
    static hashText(text) {
        return Buffer.from(text).toString('base64');
    }
}
exports.DramaticaApi = DramaticaApi;
DramaticaApi.CACHE_PREFIX = 'dramatica:';
DramaticaApi.CACHE_TTL = 30 * 60 * 1000; // 30 minutes
class DramaticaAnalysisError extends Error {
    constructor(message, originalError) {
        super(message);
        this.originalError = originalError;
        this.name = 'DramaticaAnalysisError';
    }
}
exports.DramaticaAnalysisError = DramaticaAnalysisError;
