export class RelationshipAnalyzer {
    private connectionMapper: ConnectionMapper;
    private dynamicsAnalyzer: DynamicsAnalyzer;
    private patternDetector: PatternDetector;
    private influenceCalculator: InfluenceCalculator;

    constructor() {
        this.connectionMapper = new ConnectionMapper();
        this.dynamicsAnalyzer = new DynamicsAnalyzer();
        this.patternDetector = new PatternDetector();
        this.influenceCalculator = new InfluenceCalculator();
    }

    async analyzeConnections(
        character: Character,
        story: Story
    ): Promise<RelationshipConnections> {
        const direct = await this.connectionMapper
            .mapDirectConnections(character, story);
        const indirect = await this.connectionMapper
            .mapIndirectConnections(character, story);
        const potential = this.connectionMapper
            .identifyPotentialConnections(character, story);

        return {
            direct: this.enrichConnectionData(direct),
            indirect: this.enrichConnectionData(indirect),
            potential
        };
    }

    async analyzeDynamics(
        character: Character,
        story: Story
    ): Promise<RelationshipDynamics> {
        const current = await this.dynamicsAnalyzer
            .analyzeCurrentDynamics(character, story);
        const history = await this.dynamicsAnalyzer
            .trackDynamicChanges(character, story);
        const tensions = this.dynamicsAnalyzer
            .identifyTensions(current, history);

        return {
            current,
            history,
            tensions
        };
    }

    analyzePatterns(
        character: Character,
        story: Story
    ): RelationshipPatterns {
        return {
            recurring: this.patternDetector.findRecurringPatterns(character, story),
            emerging: this.patternDetector.detectEmergingPatterns(character, story),
            problematic: this.patternDetector.identifyProblematicPatterns(character, story)
        };
    }

    private enrichConnectionData<T extends BaseConnection>(
        connections: T[]
    ): T[] {
        return connections.map(connection => ({
            ...connection,
            strength: this.calculateConnectionStrength(connection),
            quality: this.evaluateConnectionQuality(connection),
            potential: this.assessConnectionPotential(connection)
        }));
    }
} 