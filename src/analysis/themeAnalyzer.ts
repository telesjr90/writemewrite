import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';
import { EmotionDetector } from './emotionDetector';
import type { ThemeAnalysis, Theme, ThemePattern } from '../types/analysis';

interface ThemeContext {
    text: string;
    position: number;
    emotionalContext?: any;
    themeIndicators: string[];
}

export class ThemeAnalyzer {
    private readonly emotionDetector: EmotionDetector;
    private readonly themePatterns: ThemePattern[];
    private readonly contextWindow: number = 150;
    private readonly themeCategories: Map<string, string[]>;
    private readonly themeModifiers: Map<string, number>;

    constructor() {
        this.emotionDetector = new EmotionDetector();
        this.themePatterns = this.initializeThemePatterns();
        this.themeCategories = this.initializeThemeCategories();
        this.themeModifiers = this.initializeThemeModifiers();
    }

    private initializeThemePatterns(): ThemePattern[] {
        return [
            {
                name: 'love',
                patterns: [
                    /love[ds]?|affection|passion|romance/i,
                    /heart(?:s|ed|ing)?|embrace[ds]?/i,
                    /relationship|connection|bond/i
                ],
                relatedThemes: ['family', 'sacrifice', 'loyalty'],
                category: 'emotional',
                contextModifiers: [
                    /deep|true|eternal|unconditional/i,
                    /heart|soul|spirit/i
                ]
            },
            {
                name: 'justice',
                patterns: [
                    /justice|fairness|right(?:s|eous)?/i,
                    /law|order|truth|equality/i,
                    /moral(?:s|ity)?|ethic(?:s|al)?/i
                ],
                relatedThemes: ['revenge', 'corruption', 'redemption'],
                category: 'moral',
                contextModifiers: [
                    /universal|absolute|divine/i,
                    /balance|harmony|order/i
                ]
            },
            {
                name: 'power',
                patterns: [
                    /power(?:ful)?|control|dominance/i,
                    /authority|influence|strength/i,
                    /rule(?:r|d)?|command|force/i
                ],
                relatedThemes: ['corruption', 'ambition', 'freedom'],
                category: 'societal',
                contextModifiers: [
                    /absolute|ultimate|supreme/i,
                    /throne|crown|kingdom/i
                ]
            },
            {
                name: 'identity',
                patterns: [
                    /identity|self|who\s+(?:am|are|is)/i,
                    /discover(?:y|ed)?|find(?:ing)?\s+(?:yourself|himself|herself)/i,
                    /change(?:d|s)?|transform(?:ation)?/i
                ],
                relatedThemes: ['growth', 'belonging', 'isolation'],
                category: 'personal',
                contextModifiers: [
                    /true|real|authentic/i,
                    /inner|core|essence/i
                ]
            },
            {
                name: 'sacrifice',
                patterns: [
                    /sacrific(?:e|ed|ing)|give\s+up/i,
                    /loss|cost|price|burden/i,
                    /choice|decision|dilemma/i
                ],
                relatedThemes: ['love', 'loyalty', 'redemption'],
                category: 'moral',
                contextModifiers: [
                    /ultimate|noble|selfless/i,
                    /greater good|cause|purpose/i
                ]
            },
            {
                name: 'redemption',
                patterns: [
                    /redem(?:ption|ptive)|forgiveness/i,
                    /atone(?:ment)?|repent(?:ance)?/i,
                    /second chance|new start/i
                ],
                relatedThemes: ['sacrifice', 'justice', 'transformation'],
                category: 'moral',
                contextModifiers: [
                    /complete|true|final/i,
                    /soul|spirit|heart/i
                ]
            },
            {
                name: 'survival',
                patterns: [
                    /surviv(?:e|al)|endure|persist/i,
                    /struggle|fight|battle/i,
                    /life|death|existence/i
                ],
                relatedThemes: ['sacrifice', 'resilience', 'hope'],
                category: 'existential',
                contextModifiers: [
                    /desperate|fierce|primal/i,
                    /instinct|will|determination/i
                ]
            },
            {
                name: 'betrayal',
                patterns: [
                    /betray(?:ed|al)?|deceive|lie/i,
                    /trust|faith|loyalty/i,
                    /backstab|double.cross/i
                ],
                relatedThemes: ['trust', 'revenge', 'redemption'],
                category: 'relational',
                contextModifiers: [
                    /deep|painful|devastating/i,
                    /friend|ally|confidant/i
                ]
            }
        ];
    }

    private initializeThemeCategories(): Map<string, string[]> {
        return new Map([
            ['emotional', ['love', 'joy', 'grief', 'fear']],
            ['moral', ['justice', 'redemption', 'sacrifice', 'honor']],
            ['societal', ['power', 'corruption', 'class', 'tradition']],
            ['personal', ['identity', 'growth', 'ambition', 'destiny']],
            ['existential', ['survival', 'death', 'fate', 'meaning']],
            ['relational', ['betrayal', 'trust', 'loyalty', 'friendship']]
        ]);
    }

    private initializeThemeModifiers(): Map<string, number> {
        return new Map([
            ['central', 1.2],
            ['recurring', 1.1],
            ['explicit', 1.0],
            ['implicit', 0.8],
            ['minor', 0.6]
        ]);
    }

    analyzeThemes(text: string): ThemeAnalysis {
        const measurementId = 'theme-analysis';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const themes = new Map<string, {
                strength: number;
                occurrences: Array<{
                    text: string;
                    position: number;
                    context: string;
                }>;
                development: Array<{
                    position: number;
                    strength: number;
                    context: string;
                }>;
                category: string;
                confidence: number;
            }>();

            // Analyze each theme pattern
            this.themePatterns.forEach(pattern => {
                pattern.patterns.forEach(regex => {
                    let match;
                    while ((match = regex.exec(text)) !== null) {
                        const existing = themes.get(pattern.name) || {
                            strength: 0,
                            occurrences: [],
                            development: [],
                            category: pattern.category,
                            confidence: 0
                        };

                        // Extract and analyze context
                        const context = this.extractThemeContext(text, match.index);
                        const emotionalContext = this.emotionDetector.analyze(context);
                        const themeIndicators = this.findThemeIndicators(context, pattern);
                        
                        // Calculate theme strength with context
                        const contextStrength = this.calculateContextualStrength(
                            context,
                            pattern,
                            emotionalContext,
                            themeIndicators
                        );

                        existing.occurrences.push({
                            text: match[0],
                            position: match.index,
                            context
                        });

                        existing.development.push({
                            position: match.index,
                            strength: contextStrength,
                            context
                        });

                        // Update overall theme strength with weighted contribution
                        existing.strength = Math.min(1, existing.strength + contextStrength * 0.2);
                        existing.confidence = this.calculateThemeConfidence(
                            existing.occurrences,
                            existing.development,
                            pattern
                        );

                        themes.set(pattern.name, existing);
                    }
                });
            });

            // Analyze theme relationships and development
            const themeConnections = this.analyzeThemeConnections(themes);
            const themeDevelopment = this.analyzeThemeDevelopment(themes);
            const themeCategories = this.categorizeThemes(themes);

            // Find theme clusters and patterns
            const themeClusters = this.findThemeClusters(themes);
            const themePatterns = this.identifyThemePatterns(themes);

            const result: ThemeAnalysis = {
                themes: Array.from(themes.entries()).map(([name, data]) => ({
                    name,
                    strength: data.strength,
                    confidence: data.confidence,
                    category: data.category,
                    occurrences: data.occurrences,
                    development: data.development,
                    relatedThemes: this.themePatterns.find(p => p.name === name)?.relatedThemes || []
                })),
                themeCount: themes.size,
                dominantThemes: this.findDominantThemes(themes),
                themeConnections,
                themeDevelopment,
                themeCategories,
                themeClusters,
                themePatterns
            };

            logger.debug('Theme analysis complete', {
                themeCount: result.themeCount,
                dominantThemes: result.dominantThemes,
                categories: Object.keys(result.themeCategories)
            });

            return result;

        } catch (error) {
            logger.error('Theme analysis error', { error });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private extractThemeContext(text: string, position: number): string {
        const start = Math.max(0, position - this.contextWindow / 2);
        const end = Math.min(text.length, position + this.contextWindow / 2);
        return text.slice(start, end).trim();
    }

    private findThemeIndicators(context: string, pattern: ThemePattern): string[] {
        const indicators: string[] = [];
        
        // Check for explicit theme mentions
        pattern.patterns.forEach(regex => {
            if (regex.test(context)) {
                indicators.push('explicit');
            }
        });

        // Check for context modifiers
        if (pattern.contextModifiers) {
            pattern.contextModifiers.forEach(modifier => {
                if (modifier.test(context)) {
                    indicators.push('central');
                }
            });
        }

        // Check for related theme mentions
        pattern.relatedThemes.forEach(theme => {
            if (new RegExp(`\\b${theme}\\b`, 'i').test(context)) {
                indicators.push('recurring');
            }
        });

        return indicators;
    }

    private calculateContextualStrength(
        context: string,
        pattern: ThemePattern,
        emotionalContext: any,
        indicators: string[]
    ): number {
        let strength = 0;

        // Factor 1: Indicator weights
        indicators.forEach(indicator => {
            strength += this.themeModifiers.get(indicator) || 0.5;
        });

        // Factor 2: Emotional resonance
        if (emotionalContext.emotionalIntensity > 0.5) {
            strength += 0.2;
        }

        // Factor 3: Context modifiers
        if (pattern.contextModifiers?.some(mod => mod.test(context))) {
            strength += 0.3;
        }

        // Factor 4: Related themes presence
        const relatedThemesPresent = pattern.relatedThemes.filter(theme => 
            new RegExp(`\\b${theme}\\b`, 'i').test(context)
        ).length;
        strength += relatedThemesPresent * 0.1;

        return Math.min(1, strength);
    }

    private calculateThemeConfidence(
        occurrences: Array<{ context: string }>,
        development: Array<{ strength: number }>,
        pattern: ThemePattern
    ): number {
        let confidence = 0;

        // Factor 1: Number of occurrences
        confidence += Math.min(occurrences.length / 10, 0.3);

        // Factor 2: Average strength
        const averageStrength = development.reduce((sum, d) => sum + d.strength, 0) / development.length;
        confidence += averageStrength * 0.3;

        // Factor 3: Pattern complexity
        confidence += (pattern.patterns.length / 5) * 0.2;

        // Factor 4: Context modifiers presence
        if (pattern.contextModifiers) {
            confidence += 0.2;
        }

        return Math.min(1, confidence);
    }

    private analyzeThemeConnections(
        themes: Map<string, any>
    ): Map<string, string[]> {
        const connections = new Map<string, string[]>();

        themes.forEach((data1, theme1) => {
            const relatedThemes: string[] = [];

            themes.forEach((data2, theme2) => {
                if (theme1 !== theme2) {
                    const sharedContexts = this.findSharedContexts(
                        data1.occurrences,
                        data2.occurrences
                    );

                    if (sharedContexts.length > 0) {
                        relatedThemes.push(theme2);
                    }
                }
            });

            connections.set(theme1, relatedThemes);
        });

        return connections;
    }

    private findSharedContexts(
        occurrences1: Array<{ context: string }>,
        occurrences2: Array<{ context: string }>
    ): string[] {
        const sharedContexts: string[] = [];
        
        occurrences1.forEach(o1 => {
            occurrences2.forEach(o2 => {
                if (o1.context === o2.context) {
                    sharedContexts.push(o1.context);
                }
            });
        });

        return sharedContexts;
    }

    private analyzeThemeDevelopment(
        themes: Map<string, any>
    ): Map<string, Array<{ position: number; strength: number }>> {
        const development = new Map<string, Array<{ position: number; strength: number }>>();

        themes.forEach((data, theme) => {
            const progression = data.development
                .sort((a: any, b: any) => a.position - b.position)
                .map((d: any) => ({
                    position: d.position,
                    strength: d.strength
                }));

            development.set(theme, progression);
        });

        return development;
    }

    private categorizeThemes(
        themes: Map<string, any>
    ): { [key: string]: string[] } {
        const categorized: { [key: string]: string[] } = {};

        this.themeCategories.forEach((themeList, category) => {
            categorized[category] = Array.from(themes.entries())
                .filter(([theme, data]) => data.category === category)
                .map(([theme]) => theme);
        });

        return categorized;
    }

    private findThemeClusters(
        themes: Map<string, any>
    ): Array<{
        themes: string[];
        strength: number;
        context: string;
    }> {
        const clusters: Array<{
            themes: string[];
            strength: number;
            context: string;
        }> = [];

        // Find themes that frequently appear together
        themes.forEach((data1, theme1) => {
            data1.occurrences.forEach((occurrence1: any) => {
                const coOccurringThemes = Array.from(themes.entries())
                    .filter(([theme2, data2]) => {
                        if (theme2 === theme1) return false;
                        return data2.occurrences.some((occurrence2: any) =>
                            Math.abs(occurrence2.position - occurrence1.position) < this.contextWindow
                        );
                    })
                    .map(([theme]) => theme);

                if (coOccurringThemes.length > 0) {
                    clusters.push({
                        themes: [theme1, ...coOccurringThemes],
                        strength: data1.strength,
                        context: occurrence1.context
                    });
                }
            });
        });

        return this.consolidateClusters(clusters);
    }

    private consolidateClusters(
        clusters: Array<{
            themes: string[];
            strength: number;
            context: string;
        }>
    ): Array<{
        themes: string[];
        strength: number;
        context: string;
    }> {
        const consolidated: Array<{
            themes: string[];
            strength: number;
            context: string;
        }> = [];

        clusters.forEach(cluster => {
            const existing = consolidated.find(c =>
                this.arraysHaveSameElements(c.themes, cluster.themes)
            );

            if (existing) {
                existing.strength = Math.max(existing.strength, cluster.strength);
            } else {
                consolidated.push(cluster);
            }
        });

        return consolidated.sort((a, b) => b.strength - a.strength);
    }

    private arraysHaveSameElements(arr1: string[], arr2: string[]): boolean {
        if (arr1.length !== arr2.length) return false;
        const sorted1 = [...arr1].sort();
        const sorted2 = [...arr2].sort();
        return sorted1.every((element, index) => element === sorted2[index]);
    }

    private identifyThemePatterns(
        themes: Map<string, any>
    ): Array<{
        type: string;
        themes: string[];
        evidence: string;
    }> {
        const patterns: Array<{
            type: string;
            themes: string[];
            evidence: string;
        }> = [];

        // Look for common theme patterns
        const themeEntries = Array.from(themes.entries());

        // Pattern 1: Contrasting themes
        for (let i = 0; i < themeEntries.length; i++) {
            for (let j = i + 1; j < themeEntries.length; j++) {
                const [theme1, data1] = themeEntries[i];
                const [theme2, data2] = themeEntries[j];

                const sharedContexts = this.findSharedContexts(
                    data1.occurrences,
                    data2.occurrences
                );

                if (sharedContexts.length > 0 && 
                    this.areThemesContrasting(theme1, theme2)) {
                    patterns.push({
                        type: 'contrast',
                        themes: [theme1, theme2],
                        evidence: sharedContexts[0]
                    });
                }
            }
        }

        // Pattern 2: Theme progression
        themeEntries.forEach(([theme, data]) => {
            const development = data.development;
            if (development.length > 2) {
                const progression = this.analyzeThemeProgression(development);
                if (progression) {
                    patterns.push({
                        type: progression.type,
                        themes: [theme],
                        evidence: progression.evidence
                    });
                }
            }
        });

        return patterns;
    }

    private areThemesContrasting(theme1: string, theme2: string): boolean {
        const contrastPairs = [
            ['love', 'hate'],
            ['justice', 'corruption'],
            ['power', 'weakness'],
            ['freedom', 'oppression'],
            ['hope', 'despair'],
            ['loyalty', 'betrayal']
        ];

        return contrastPairs.some(pair =>
            (pair[0] === theme1 && pair[1] === theme2) ||
            (pair[1] === theme1 && pair[0] === theme2)
        );
    }

    private analyzeThemeProgression(
        development: Array<{ position: number; strength: number }>
    ): { type: string; evidence: string } | null {
        const strengths = development.map(d => d.strength);
        const average = strengths.reduce((sum, s) => sum + s, 0) / strengths.length;
        const trend = strengths[strengths.length - 1] - strengths[0];

        if (trend > 0.3) {
            return {
                type: 'intensifying',
                evidence: `Theme strength increased from ${strengths[0].toFixed(2)} to ${strengths[strengths.length - 1].toFixed(2)}`
            };
        } else if (trend < -0.3) {
            return {
                type: 'diminishing',
                evidence: `Theme strength decreased from ${strengths[0].toFixed(2)} to ${strengths[strengths.length - 1].toFixed(2)}`
            };
        } else if (Math.max(...strengths) - Math.min(...strengths) > 0.4) {
            return {
                type: 'fluctuating',
                evidence: `Theme strength varied between ${Math.min(...strengths).toFixed(2)} and ${Math.max(...strengths).toFixed(2)}`
            };
        }

        return null;
    }

    private findDominantThemes(
        themes: Map<string, { strength: number; occurrences: any[] }>
    ): string[] {
        return Array.from(themes.entries())
            .sort((a, b) => {
                // Sort by strength first, then by number of occurrences
                const strengthDiff = b[1].strength - a[1].strength;
                if (strengthDiff !== 0) return strengthDiff;
                return b[1].occurrences.length - a[1].occurrences.length;
            })
            .slice(0, 3)
            .map(([theme]) => theme);
    }

    addThemePattern(pattern: ThemePattern): void {
        this.themePatterns.push(pattern);
    }

    getThemePatterns(): ThemePattern[] {
        return [...this.themePatterns];
    }
} 