"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const CognitiveAnalyzer_1 = require("../CognitiveAnalyzer");
describe('CognitiveAnalyzer', () => {
    let analyzer;
    let mockNodes;
    beforeEach(() => {
        analyzer = new CognitiveAnalyzer_1.CognitiveAnalyzer();
        mockNodes = [
            {
                id: 'belief1',
                content: 'Test belief 1',
                type: 'scientific',
                strength: 0.8,
                connections: ['belief2']
            },
            {
                id: 'belief2',
                content: 'Test belief 2',
                type: 'scientific',
                strength: 0.7,
                connections: ['belief1', 'belief3']
            },
            {
                id: 'belief3',
                content: 'Contradicting belief',
                type: 'pseudoscience',
                strength: 0.6,
                connections: ['belief2']
            }
        ];
    });
    describe('analyzeCognitiveProcess', () => {
        it('should return valid analysis result', async () => {
            const result = await analyzer.analyzeCognitiveProcess(mockNodes);
            expect(result).toHaveProperty('thoughtProcesses');
            expect(result).toHaveProperty('biases');
            expect(result).toHaveProperty('metrics');
            expect(result).toHaveProperty('timestamp');
        });
        it('should detect cognitive biases', async () => {
            const result = await analyzer.analyzeCognitiveProcess(mockNodes);
            expect(result.biases.length).toBeGreaterThan(0);
            expect(result.biases[0]).toHaveProperty('confidence');
        });
        it('should calculate valid metrics', async () => {
            const result = await analyzer.analyzeCognitiveProcess(mockNodes);
            expect(result.metrics.flexibility).toBeGreaterThanOrEqual(0);
            expect(result.metrics.flexibility).toBeLessThanOrEqual(1);
            expect(result.metrics.consistency).toBeGreaterThanOrEqual(0);
            expect(result.metrics.consistency).toBeLessThanOrEqual(1);
        });
    });
    describe('extractThoughtProcesses', () => {
        it('should extract valid thought processes', async () => {
            const processes = await analyzer['extractThoughtProcesses'](mockNodes);
            expect(processes.length).toBe(mockNodes.length);
            expect(processes[0]).toHaveProperty('reasoning');
        });
        it('should handle empty node list', async () => {
            const processes = await analyzer['extractThoughtProcesses']([]);
            expect(processes).toHaveLength(0);
        });
    });
    describe('detectCognitiveBiases', () => {
        it('should detect anchoring bias', async () => {
            const processes = await analyzer['extractThoughtProcesses'](mockNodes);
            const biases = await analyzer['detectCognitiveBiases'](processes);
            const anchoringBias = biases.find(b => b.id === 'anchoring');
            expect(anchoringBias).toBeDefined();
        });
        it('should calculate bias confidence', async () => {
            const processes = await analyzer['extractThoughtProcesses'](mockNodes);
            const biases = await analyzer['detectCognitiveBiases'](processes);
            biases.forEach(bias => {
                expect(bias.confidence).toBeGreaterThanOrEqual(0);
                expect(bias.confidence).toBeLessThanOrEqual(1);
            });
        });
    });
});
