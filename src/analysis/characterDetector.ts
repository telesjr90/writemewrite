import { CharacterNode } from '../types/analysis';
import { DramaticaRole, DramaticaDomain } from '../types/dramatica';
import { sanitizeInput } from '../utils/security';
import { logger } from '../logging/logger';

export class CharacterDetector {
    private readonly dramaticaRoles: Map<DramaticaRole, RegExp[]>;

    constructor() {
        this.dramaticaRoles = this.initializeDramaticaRoles();
    }

    private initializeDramaticaRoles(): Map<DramaticaRole, RegExp[]> {
        return new Map([
            ['protagonist', [/(?:leads|drives|pursues|determined|brave)/i]],
            ['antagonist', [/(?:opposes|blocks|prevents|evil|against)/i]],
            ['guardian', [/(?:helps|teaches|protects|guides|wisdom)/i]],
            ['contagonist', [/(?:tempts|hinders|delays|misleads)/i]],
            ['emotion', [/(?:feels|reacts|responds|emotional)/i]],
            ['reason', [/(?:thinks|analyzes|calculates|logical)/i]]
        ]);
    }

    async detect(text: string): Promise<CharacterNode[]> {
        try {
            const sanitizedText = sanitizeInput(text);
            if (!sanitizedText) {
                throw new Error('Invalid input');
            }

            const characters = await this.extractCharacters(sanitizedText);
            return await Promise.all(
                characters.map(async char => ({
                    ...char,
                    role: await this.detectRole(sanitizedText, char),
                    confidence: this.calculateConfidence(char)
                }))
            );
        } catch (error) {
            logger.error('Character detection failed', { error });
            throw error;
        }
    }

    private async extractCharacters(text: string): Promise<CharacterNode[]> {
        // Basic character extraction using name patterns
        const namePattern = /\b[A-Z][a-z]+\b/g;
        const names = [...new Set(text.match(namePattern) || [])];
        
        return names.map(name => ({
            id: this.generateId(name),
            name,
            mentions: this.countMentions(text, name),
            firstMention: text.indexOf(name),
            confidence: 0 // Will be updated later
        }));
    }

    private async detectRole(text: string, character: CharacterNode): Promise<{ type: string; confidence: number }> {
        let highestConfidence = 0;
        let detectedRole = 'unknown';

        for (const [role, patterns] of this.dramaticaRoles.entries()) {
            const confidence = this.calculateRoleConfidence(text, character.name, patterns);
            if (confidence > highestConfidence) {
                highestConfidence = confidence;
                detectedRole = role;
            }
        }

        return {
            type: detectedRole,
            confidence: highestConfidence
        };
    }

    private calculateRoleConfidence(text: string, name: string, patterns: RegExp[]): number {
        const contextWindow = 100; // Words before/after name mention
        const matches = patterns.reduce((count, pattern) => {
            const regex = new RegExp(`(?:${name}.*?${pattern.source}|${pattern.source}.*?${name})`, 'gi');
            return count + (text.match(regex) || []).length;
        }, 0);

        return Math.min(matches / 2, 1); // Normalize to 0-1
    }

    private generateId(name: string): string {
        return `char_${name.toLowerCase()}_${Date.now()}`;
    }

    private countMentions(text: string, name: string): number {
        const regex = new RegExp(`\\b${name}\\b`, 'gi');
        return (text.match(regex) || []).length;
    }
} 