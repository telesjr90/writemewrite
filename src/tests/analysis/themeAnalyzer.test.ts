import { ThemeAnalyzer } from '../../analysis/themeAnalyzer';
import type { ThemeAnalysis } from '../../types/analysis';

describe('ThemeAnalyzer', () => {
    let analyzer: ThemeAnalyzer;

    beforeEach(() => {
        analyzer = new ThemeAnalyzer();
    });

    it('should detect basic themes', () => {
        const text = `
            Their love grew stronger each day.
            He embraced her, feeling their deep connection.
            The bond between them was unbreakable.
        `;

        const result = analyzer.analyzeThemes(text);
        
        expect(result.themes.find(t => t.name === 'love')).toBeDefined();
        expect(result.dominantThemes).toContain('love');
        expect(result.themeCount).toBeGreaterThan(0);
    });

    it('should calculate theme strength correctly', () => {
        const text = `
            Justice prevailed in the courtroom.
            The truth came to light as moral order was restored.
            The righteous decision upheld the law.
            Ethics and fairness guided their actions.
        `;

        const result = analyzer.analyzeThemes(text);
        const justiceTheme = result.themes.find(t => t.name === 'justice');

        expect(justiceTheme).toBeDefined();
        expect(justiceTheme?.strength).toBeGreaterThan(0.7); // High strength due to multiple matches
        expect(justiceTheme?.occurrences.length).toBeGreaterThan(3);
    });

    it('should track theme development', () => {
        const text = `
            At first, power seemed insignificant.
            Gradually, the influence grew stronger.
            Finally, absolute control was achieved through force.
        `;

        const result = analyzer.analyzeThemes(text);
        const powerTheme = result.themes.find(t => t.name === 'power');

        expect(powerTheme?.development).toBeDefined();
        expect(powerTheme?.development.length).toBeGreaterThan(2);
        
        // Check progression
        const strengths = powerTheme?.development.map(d => d.strength) || [];
        expect(strengths[strengths.length - 1]).toBeGreaterThan(strengths[0]);
    });

    it('should identify theme connections', () => {
        const text = `
            His love required great sacrifice.
            The burden of their relationship weighed heavily,
            yet their loyalty remained unshaken.
        `;

        const result = analyzer.analyzeThemes(text);
        
        expect(result.themeConnections.length).toBeGreaterThan(0);
        
        const loveAndSacrifice = result.themeConnections.find(
            c => (c.theme1 === 'love' && c.theme2 === 'sacrifice') ||
                 (c.theme1 === 'sacrifice' && c.theme2 === 'love')
        );
        
        expect(loveAndSacrifice).toBeDefined();
        expect(loveAndSacrifice?.strength).toBeGreaterThan(0);
    });

    it('should handle text without themes', () => {
        const text = 'The cat sat on the mat.';
        const result = analyzer.analyzeThemes(text);

        expect(result.themeCount).toBe(0);
        expect(result.themes).toHaveLength(0);
        expect(result.dominantThemes).toHaveLength(0);
    });

    it('should allow adding custom theme patterns', () => {
        analyzer.addThemePattern({
            name: 'nature',
            patterns: [
                /forest|tree(?:s)?|leaf|leaves/i,
                /nature|natural|wilderness/i,
                /earth|ground|soil/i
            ],
            relatedThemes: ['growth', 'freedom', 'identity']
        });

        const text = 'The forest whispered ancient secrets as leaves danced in the wilderness.';
        const result = analyzer.analyzeThemes(text);

        const natureTheme = result.themes.find(t => t.name === 'nature');
        expect(natureTheme).toBeDefined();
        expect(natureTheme?.occurrences.length).toBeGreaterThan(1);
    });

    it('should calculate theme distribution', () => {
        const text = `
            Power corrupts, and absolute power corrupts absolutely.
            The quest for justice was overshadowed by the authority's influence.
            Their moral compass wavered under the weight of command.
        `;

        const result = analyzer.analyzeThemes(text);
        
        expect(result.themeDistribution.size).toBeGreaterThan(1);
        expect(result.themeDistribution.get('power')).toBeGreaterThan(
            result.themeDistribution.get('justice') || 0
        );
    });

    it('should provide context for theme occurrences', () => {
        const text = 'In their journey of self-discovery, they found their true identity.';
        const result = analyzer.analyzeThemes(text);

        const identityTheme = result.themes.find(t => t.name === 'identity');
        expect(identityTheme?.occurrences[0].context).toContain('self-discovery');
        expect(identityTheme?.occurrences[0].position).toBeGreaterThan(-1);
    });

    it('should handle empty text', () => {
        const result = analyzer.analyzeThemes('');

        expect(result.themeCount).toBe(0);
        expect(result.themes).toHaveLength(0);
        expect(result.themeConnections).toHaveLength(0);
        expect(result.themeDistribution.size).toBe(0);
    });

    it('should respect theme relationships', () => {
        const text = `
            The sacrifice of love showed true loyalty.
            Their bond grew stronger through hardship.
            Family ties were tested by difficult choices.
        `;

        const result = analyzer.analyzeThemes(text);
        const sacrificeTheme = result.themes.find(t => t.name === 'sacrifice');

        expect(sacrificeTheme?.relatedThemes).toContain('love');
        expect(sacrificeTheme?.relatedThemes).toContain('loyalty');
    });
}); 