export class SuggestionEngine {
    private templates: Map<SuggestionType, SuggestionTemplate[]>;
    private patternMatcher: PatternMatcher;
    private contextEvaluator: ContextEvaluator;

    constructor() {
        this.templates = this.loadTemplates();
        this.patternMatcher = new PatternMatcher();
        this.contextEvaluator = new ContextEvaluator();
    }

    async generateCharacterSuggestions(
        story: Story,
        context: SuggestionContext
    ): Promise<ContentSuggestion[]> {
        const suggestions: ContentSuggestion[] = [];
        const characters = story.getCharacters();

        for (const character of characters) {
            const arc = context.characterArcs.get(character.id);
            
            if (this.needsCharacterDevelopment(character, arc)) {
                suggestions.push(...await this.createCharacterDevelopmentSuggestions(
                    character,
                    arc,
                    context
                ));
            }

            if (this.needsRelationshipDevelopment(character, story)) {
                suggestions.push(...this.createRelationshipSuggestions(
                    character,
                    story,
                    context
                ));
            }
        }

        return this.filterAndRankSuggestions(suggestions, context);
    }

    private async createCharacterDevelopmentSuggestions(
        character: Character,
        arc: CharacterArcStatus,
        context: SuggestionContext
    ): Promise<ContentSuggestion[]> {
        const templates = this.templates.get('character_development') || [];
        const suggestions: ContentSuggestion[] = [];

        for (const template of templates) {
            if (this.contextEvaluator.isTemplateApplicable(template, character, context)) {
                suggestions.push(await this.applySuggestionTemplate(
                    template,
                    character,
                    context
                ));
            }
        }

        return suggestions;
    }

    private filterAndRankSuggestions(
        suggestions: ContentSuggestion[],
        context: SuggestionContext
    ): ContentSuggestion[] {
        return suggestions
            .filter(suggestion => this.isSuggestionRelevant(suggestion, context))
            .sort((a, b) => this.calculateRelevanceScore(b, context) - 
                           this.calculateRelevanceScore(a, context));
    }
} 