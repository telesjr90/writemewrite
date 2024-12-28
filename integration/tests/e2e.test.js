"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const analysisService_1 = require("../analysisService");
const dramaticaApi_1 = require("../../api/dramaticaApi");
describe('End-to-End Analysis Flow', () => {
    let analysisService;
    beforeEach(() => {
        analysisService = new analysisService_1.AnalysisService();
    });
    test('should perform complete analysis flow', async () => {
        const sampleText = `
            John faced his greatest challenge yet. 
            As the determined hero, he knew Mary would oppose his every move.
            But with Bob's guidance, he pressed forward.
        `;
        const result = await analysisService.performIntegratedAnalysis(sampleText);
        expect(result.dramatica).toBeDefined();
        expect(result.characters).toHaveLength(3);
        expect(result.metadata.processingTime).toBeDefined();
    });
    test('should handle API integration', async () => {
        const text = 'Sample analysis text';
        const [localAnalysis, apiAnalysis] = await Promise.all([
            analysisService.performIntegratedAnalysis(text),
            dramaticaApi_1.DramaticaApi.analyzeThroughlines(text)
        ]);
        expect(localAnalysis.dramatica.throughlines).toEqual(expect.objectContaining(apiAnalysis));
    });
    test('should maintain data consistency', async () => {
        const text = 'Test consistency text';
        const result = await analysisService.performIntegratedAnalysis(text);
        // Verify character roles match dramatica analysis
        const protagonist = result.characters.find(c => c.role?.type === 'protagonist');
        expect(protagonist).toBeDefined();
        expect(result.dramatica.elements.characters).toContainEqual(expect.objectContaining({ id: protagonist?.id }));
    });
});
