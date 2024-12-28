import { SceneAnalyzer } from '../../analysis/sceneAnalyzer';
import type { SceneAnalysis } from '../../types/analysis';

describe('SceneAnalyzer', () => {
    let analyzer: SceneAnalyzer;

    beforeEach(() => {
        analyzer = new SceneAnalyzer();
    });

    it('should detect scene boundaries correctly', () => {
        const text = `
            Chapter 1
            John walked down the street.

            ***

            Later that day, Mary arrived.

            Meanwhile, at the park...
        `;

        const result = analyzer.analyzeScene(text);
        expect(result.sceneCount).toBe(3);
        expect(result.scenes[0].content).toContain('John walked');
        expect(result.scenes[1].content).toContain('Mary arrived');
        expect(result.scenes[2].content).toContain('at the park');
    });

    it('should analyze scene tension', () => {
        const text = `
            The room was quiet.
            Suddenly, a loud crash broke the silence!
            His heart pounded as footsteps approached.
            Time seemed to freeze.
        `;

        const result = analyzer.analyzeScene(text);
        const scene = result.scenes[0];
        
        expect(scene.tensionPoints.length).toBeGreaterThan(2);
        expect(scene.tensionPoints[0].cause).toContain('Suddenly');
        expect(scene.tensionPoints[1].level).toBeGreaterThan(0.5);
    });

    it('should calculate pacing correctly', () => {
        const fastPacedText = `
            "Run!" he shouted.
            Bullets whizzed past. Hearts racing.
            Quick! Hide! Now!
        `;

        const slowPacedText = `
            The sun slowly set over the peaceful valley,
            casting long shadows across the tranquil landscape
            as birds gently glided through the evening air.
        `;

        const fastResult = analyzer.analyzeScene(fastPacedText);
        const slowResult = analyzer.analyzeScene(slowPacedText);

        expect(fastResult.scenes[0].pacing).toBeGreaterThan(slowResult.scenes[0].pacing);
    });

    it('should detect emotional content in scenes', () => {
        const text = `
            John was furious, his anger building with each passing moment.
            His hands trembled with rage as he confronted his betrayer.
        `;

        const result = analyzer.analyzeScene(text);
        const scene = result.scenes[0];

        expect(scene.dominantEmotion).toBe('anger');
        expect(scene.emotionalIntensity).toBeGreaterThan(0.7);
    });

    it('should calculate scene statistics correctly', () => {
        const text = `
            Scene 1
            Short scene here.

            ***

            Scene 2
            This is a longer scene with more content
            and multiple lines of text to analyze.
            It should have different pacing.

            ***

            Scene 3
            Another scene with moderate length
            and different characteristics.
        `;

        const result = analyzer.analyzeScene(text);

        expect(result.averageSceneLength).toBeGreaterThan(0);
        expect(result.pacingVariability).toBeGreaterThan(0);
        expect(result.tensionArc).toHaveLength(result.sceneCount);
    });

    it('should handle empty or invalid text', () => {
        const emptyResult = analyzer.analyzeScene('');
        expect(emptyResult.sceneCount).toBe(1);
        expect(emptyResult.scenes[0].wordCount).toBe(0);

        const whitespaceResult = analyzer.analyzeScene('   \n   \t   ');
        expect(whitespaceResult.sceneCount).toBe(1);
        expect(whitespaceResult.scenes[0].wordCount).toBe(0);
    });

    it('should analyze tension progression', () => {
        const text = `
            The day started normally.

            ***

            Suddenly, strange things began happening.
            His heart raced with fear.

            ***

            The tension reached its peak
            as time seemed to stand still.
            Panic built rapidly.
        `;

        const result = analyzer.analyzeScene(text);
        const tensionLevels = result.tensionArc;

        expect(tensionLevels[0]).toBeLessThan(tensionLevels[1]);
        expect(tensionLevels[1]).toBeLessThan(tensionLevels[2]);
    });

    it('should detect varying pacing within scenes', () => {
        const text = `
            A long, detailed description of the landscape
            stretched across several lines, with careful
            attention to every minor detail in the scene.

            ***

            "Quick!" he shouted. "Run!"
            Footsteps. Gunshots. Chaos.
            Everything happened at once.
        `;

        const result = analyzer.analyzeScene(text);
        expect(result.scenes[0].pacing).toBeLessThan(result.scenes[1].pacing);
        expect(result.pacingVariability).toBeGreaterThan(0.3);
    });
}); 