import { GoogleCloudLanguage } from '@google-cloud/language';

export class NLPProcessor {
  private client: GoogleCloudLanguage;

  constructor() {
    this.client = new GoogleCloudLanguage({
      keyFilename: process.env.GOOGLE_CLOUD_API_KEY
    });
  }

  async getEmbedding(text: string): Promise<number[]> {
    try {
      const [result] = await this.client.analyzeEntities({ document: { content: text, type: 'PLAIN_TEXT' } });
      return this.convertToEmbedding(result.entities);
    } catch (error) {
      console.error('Error getting embedding:', error);
      throw new Error('Failed to generate embedding');
    }
  }

  async extractPropositions(text: string): Promise<string[]> {
    try {
      const [syntax] = await this.client.analyzeSyntax({ document: { content: text, type: 'PLAIN_TEXT' } });
      return this.extractPropositionsFromSyntax(syntax.tokens);
    } catch (error) {
      console.error('Error extracting propositions:', error);
      throw new Error('Failed to extract propositions');
    }
  }

  async checkContradiction(prop1: string, prop2: string): Promise<boolean> {
    try {
      const [sentiment1] = await this.client.analyzeSentiment({ document: { content: prop1, type: 'PLAIN_TEXT' } });
      const [sentiment2] = await this.client.analyzeSentiment({ document: { content: prop2, type: 'PLAIN_TEXT' } });
      
      return this.areContradictorySentiments(sentiment1.documentSentiment, sentiment2.documentSentiment);
    } catch (error) {
      console.error('Error checking contradiction:', error);
      throw new Error('Failed to check contradiction');
    }
  }

  private convertToEmbedding(entities: any[]): number[] {
    // Convert entity analysis to fixed-length vector
    const embedding = new Array(128).fill(0);
    entities.forEach(entity => {
      const hash = this.hashString(entity.name);
      const idx = hash % 128;
      embedding[idx] = entity.salience;
    });
    return embedding;
  }

  private extractPropositionsFromSyntax(tokens: any[]): string[] {
    const propositions: string[] = [];
    let currentProposition: string[] = [];

    tokens.forEach(token => {
      if (token.partOfSpeech.tag === 'VERB') {
        if (currentProposition.length > 0) {
          propositions.push(currentProposition.join(' '));
          currentProposition = [];
        }
      }
      currentProposition.push(token.text.content);
    });

    if (currentProposition.length > 0) {
      propositions.push(currentProposition.join(' '));
    }

    return propositions;
  }

  private areContradictorySentiments(sentiment1: any, sentiment2: any): boolean {
    const score1 = sentiment1.score;
    const score2 = sentiment2.score;
    return Math.sign(score1) !== Math.sign(score2) && 
           Math.abs(score1) > 0.3 && 
           Math.abs(score2) > 0.3;
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
} 