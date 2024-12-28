"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeWithAI = exports.aiService = void 0;
const openai_1 = __importDefault(require("openai"));
const logger_1 = require("../utils/logger");
const DEFAULT_OPTIONS = {
    maxSuggestions: 5,
    minConfidence: 0.7,
    focusAreas: ['beliefs', 'values', 'conflicts', 'relationships'],
    temperature: 0.7
};
class AIService {
    constructor() {
        this.openai = new openai_1.default({
            apiKey: process.env.OPENAI_API_KEY
        });
        this.systemPrompt = `
      You are an expert in narrative analysis, focusing on belief systems, values, 
      conflicts, and character relationships. Analyze the provided text and suggest 
      insights in these areas. For each suggestion:
      1. Identify the type (belief/value/conflict/relationship)
      2. Provide a clear explanation
      3. Include relevant text evidence
      4. Assign a confidence score (0-1)
      Format responses as structured data matching the AISuggestion interface.
    `;
    }
    async analyzeText(text, options = DEFAULT_OPTIONS) {
        try {
            const startTime = Date.now();
            const [suggestions, sentiment, themes, characterArcs, symbols, narrativeStructure, relationshipNetwork] = await Promise.all([
                this.getBasicSuggestions(text, options),
                options.includeAnalysis?.sentiment ? this.analyzeSentiment(text) : null,
                options.includeAnalysis?.themes ? this.detectThemes(text) : null,
                options.includeAnalysis?.characterArcs ? this.analyzeCharacterArcs(text) : null,
                options.includeAnalysis?.symbols ? this.analyzeSymbols(text) : null,
                options.includeAnalysis?.narrativeStructure ? this.analyzeNarrativeStructure(text) : null,
                options.includeAnalysis?.relationships ? this.analyzeRelationshipNetwork(text) : null
            ]);
            const crossReferences = options.advanced?.crossReferencing
                ? await this.generateCrossReferences({
                    themes,
                    characterArcs,
                    symbols,
                    narrativeStructure
                })
                : null;
            return {
                suggestions,
                ...(sentiment && { sentiment }),
                ...(themes && { themes }),
                ...(characterArcs && { characterArcs }),
                ...(symbols && { symbols }),
                ...(narrativeStructure && { narrativeStructure }),
                ...(relationshipNetwork && { relationshipNetwork }),
                ...(crossReferences && { crossReferences }),
                metadata: {
                    model: "gpt-4",
                    processingTime: Date.now() - startTime,
                    tokenCount: 0,
                    confidenceScores: this.calculateConfidenceScores({
                        suggestions,
                        sentiment,
                        themes,
                        characterArcs,
                        symbols,
                        narrativeStructure,
                        relationshipNetwork
                    })
                }
            };
        }
        catch (error) {
            logger_1.logger.error('AI analysis failed:', error);
            throw new Error('Failed to analyze text with AI');
        }
    }
    async generateImprovement(suggestion) {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    {
                        role: "system",
                        content: "Generate a specific improvement based on the analysis suggestion."
                    },
                    {
                        role: "user",
                        content: JSON.stringify(suggestion)
                    }
                ],
                temperature: 0.7,
                max_tokens: 200
            });
            return response.choices[0].message.content || '';
        }
        catch (error) {
            logger_1.logger.error('Failed to generate improvement:', error);
            throw new Error('Failed to generate improvement suggestion');
        }
    }
    async validateSuggestion(suggestion, context) {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    {
                        role: "system",
                        content: "Validate the given suggestion against the provided context."
                    },
                    {
                        role: "user",
                        content: `
              Context: ${context}
              Suggestion: ${JSON.stringify(suggestion)}
            `
                    }
                ],
                functions: [
                    {
                        name: "validateSuggestion",
                        parameters: {
                            type: "object",
                            properties: {
                                isValid: { type: "boolean" },
                                confidence: { type: "number", minimum: 0, maximum: 1 },
                                explanation: { type: "string" }
                            }
                        }
                    }
                ],
                function_call: { name: "validateSuggestion" }
            });
            const functionCall = response.choices[0].message.function_call;
            if (!functionCall || !functionCall.arguments) {
                throw new Error('Invalid validation response');
            }
            return JSON.parse(functionCall.arguments);
        }
        catch (error) {
            logger_1.logger.error('Suggestion validation failed:', error);
            throw new Error('Failed to validate suggestion');
        }
    }
    async analyzeSentiment(text) {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    {
                        role: "system",
                        content: "Analyze the emotional tone and sentiment shifts in the text."
                    },
                    { role: "user", content: text }
                ],
                functions: [
                    {
                        name: "analyzeSentiment",
                        parameters: {
                            type: "object",
                            properties: {
                                overall: { type: "number", minimum: -1, maximum: 1 },
                                segments: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            text: { type: "string" },
                                            sentiment: { type: "number", minimum: -1, maximum: 1 },
                                            confidence: { type: "number", minimum: 0, maximum: 1 }
                                        }
                                    }
                                },
                                emotionalShifts: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            from: { type: "string" },
                                            to: { type: "string" },
                                            position: { type: "number" },
                                            intensity: { type: "number", minimum: 0, maximum: 1 }
                                        }
                                    }
                                }
                            }
                        }
                    }
                ],
                function_call: { name: "analyzeSentiment" }
            });
            const result = this.parseFunctionResponse(response);
            return result;
        }
        catch (error) {
            logger_1.logger.error('Sentiment analysis failed:', error);
            throw new Error('Failed to analyze sentiment');
        }
    }
    async detectThemes(text) {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    {
                        role: "system",
                        content: "Identify and analyze recurring themes in the text."
                    },
                    { role: "user", content: text }
                ],
                functions: [
                    {
                        name: "detectThemes",
                        parameters: {
                            type: "object",
                            properties: {
                                themes: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            name: { type: "string" },
                                            confidence: { type: "number", minimum: 0, maximum: 1 },
                                            occurrences: {
                                                type: "array",
                                                items: {
                                                    type: "object",
                                                    properties: {
                                                        text: { type: "string" },
                                                        position: { type: "number" },
                                                        strength: { type: "number", minimum: 0, maximum: 1 }
                                                    }
                                                }
                                            },
                                            relatedThemes: { type: "array", items: { type: "string" } }
                                        }
                                    }
                                }
                            }
                        }
                    }
                ],
                function_call: { name: "detectThemes" }
            });
            const result = this.parseFunctionResponse(response);
            return result.themes;
        }
        catch (error) {
            logger_1.logger.error('Theme detection failed:', error);
            throw new Error('Failed to detect themes');
        }
    }
    async analyzeCharacterArcs(text) {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    {
                        role: "system",
                        content: "Analyze character development and belief changes throughout the text."
                    },
                    { role: "user", content: text }
                ],
                functions: [
                    {
                        name: "analyzeCharacterArcs",
                        parameters: {
                            type: "object",
                            properties: {
                                characters: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            characterName: { type: "string" },
                                            confidence: { type: "number", minimum: 0, maximum: 1 },
                                            arc: {
                                                type: "object",
                                                properties: {
                                                    startingState: { type: "string" },
                                                    endingState: { type: "string" },
                                                    keyMoments: {
                                                        type: "array",
                                                        items: {
                                                            type: "object",
                                                            properties: {
                                                                description: { type: "string" },
                                                                position: { type: "number" },
                                                                impact: { type: "number", minimum: 0, maximum: 1 }
                                                            }
                                                        }
                                                    }
                                                }
                                            },
                                            beliefs: {
                                                type: "object",
                                                properties: {
                                                    initial: { type: "array", items: { type: "string" } },
                                                    changed: { type: "array", items: { type: "string" } },
                                                    unchanged: { type: "array", items: { type: "string" } }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                ],
                function_call: { name: "analyzeCharacterArcs" }
            });
            const result = this.parseFunctionResponse(response);
            return result.characters;
        }
        catch (error) {
            logger_1.logger.error('Character arc analysis failed:', error);
            throw new Error('Failed to analyze character arcs');
        }
    }
    async analyzeSymbols(text) {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    {
                        role: "system",
                        content: "Identify and analyze symbolic elements in the text, including their meanings and connections."
                    },
                    { role: "user", content: text }
                ],
                functions: [
                    {
                        name: "analyzeSymbols",
                        parameters: {
                            type: "object",
                            properties: {
                                symbols: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            symbol: { type: "string" },
                                            meaning: { type: "string" },
                                            confidence: { type: "number", minimum: 0, maximum: 1 },
                                            occurrences: {
                                                type: "array",
                                                items: {
                                                    type: "object",
                                                    properties: {
                                                        text: { type: "string" },
                                                        position: { type: "number" },
                                                        context: { type: "string" }
                                                    }
                                                }
                                            },
                                            connections: {
                                                type: "array",
                                                items: {
                                                    type: "object",
                                                    properties: {
                                                        type: { type: "string", enum: ["theme", "character", "plot"] },
                                                        target: { type: "string" },
                                                        strength: { type: "number", minimum: 0, maximum: 1 }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                ],
                function_call: { name: "analyzeSymbols" }
            });
            const result = this.parseFunctionResponse(response);
            return result.symbols;
        }
        catch (error) {
            logger_1.logger.error('Symbol analysis failed:', error);
            throw new Error('Failed to analyze symbols');
        }
    }
    async analyzeNarrativeStructure(text) {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    {
                        role: "system",
                        content: "Analyze the narrative structure, including plot elements and subplots."
                    },
                    { role: "user", content: text }
                ],
                functions: [
                    {
                        name: "analyzeNarrativeStructure",
                        parameters: {
                            type: "object",
                            properties: {
                                type: { type: "string", enum: ["linear", "nonlinear", "circular", "nested"] },
                                confidence: { type: "number", minimum: 0, maximum: 1 },
                                elements: {
                                    type: "object",
                                    properties: {
                                        exposition: {
                                            type: "array",
                                            items: {
                                                type: "object",
                                                properties: {
                                                    position: { type: "number" },
                                                    content: { type: "string" }
                                                }
                                            }
                                        },
                                        // ... other narrative elements
                                    }
                                },
                                subplots: {
                                    type: "array",
                                    items: {
                                        type: "object",
                                        properties: {
                                            id: { type: "string" },
                                            description: { type: "string" },
                                            relatedCharacters: { type: "array", items: { type: "string" } },
                                            arc: {
                                                type: "object",
                                                properties: {
                                                    start: { type: "number" },
                                                    peak: { type: "number" },
                                                    end: { type: "number" }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                ],
                function_call: { name: "analyzeNarrativeStructure" }
            });
            const result = this.parseFunctionResponse(response);
            return result;
        }
        catch (error) {
            logger_1.logger.error('Narrative structure analysis failed:', error);
            throw new Error('Failed to analyze narrative structure');
        }
    }
    async analyzeRelationshipNetwork(text) {
        // Implementation similar to other analysis methods
    }
    parseFunctionResponse(response) {
        const functionCall = response.choices[0].message.function_call;
        if (!functionCall || !functionCall.arguments) {
            throw new Error('Invalid AI response format');
        }
        return JSON.parse(functionCall.arguments);
    }
    calculateAverageConfidence(items) {
        return items.reduce((sum, item) => sum + item.confidence, 0) / items.length;
    }
    async generateCrossReferences(data) {
        // Implementation for cross-reference generation
    }
    calculateConfidenceScores(data) {
        // Implementation for confidence score calculation
    }
}
exports.aiService = new AIService();
const analyzeWithAI = (text, options) => exports.aiService.analyzeText(text, options);
exports.analyzeWithAI = analyzeWithAI;
