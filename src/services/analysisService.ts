export type AnalysisStatus = 'idle' | 'analyzing' | 'complete' | 'error';

export interface AnalysisResult {
  wordCount: number;
  readingTime: number;
  characterCount: number;
  suggestions: string[];
  structureAnalysis: {
    throughlines: string[];
    characterArcs: string[];
    plotPoints: string[];
  };
}

/**
 * Service for handling text analysis operations.
 * Implements the Singleton pattern to ensure a single instance across the application.
 *
 * @class AnalysisService
 */
export class AnalysisService {
  private static instance: AnalysisService;
  private currentStatus: AnalysisStatus = 'idle';
  private listeners: ((status: AnalysisStatus) => void)[] = [];

  private constructor() {}

  /**
   * Gets the singleton instance of AnalysisService.
   * Creates a new instance if one doesn't exist.
   *
   * @returns {AnalysisService} The singleton instance
   */
  static getInstance(): AnalysisService {
    if (!AnalysisService.instance) {
      AnalysisService.instance = new AnalysisService();
    }
    return AnalysisService.instance;
  }

  /**
   * Analyzes the provided content and returns detailed analysis results.
   *
   * @param {string} content - The text content to analyze
   * @returns {Promise<AnalysisResult>} Analysis results including word count, suggestions, etc.
   * @throws {Error} When analysis fails
   */
  async analyzeContent(content: string): Promise<AnalysisResult> {
    try {
      this.setStatus('analyzing');

      // Simulate API call to NLP backend
      const response = await fetch('api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error('Analysis failed');

      const result = await response.json();
      this.setStatus('complete');
      return result;
    } catch (error) {
      this.setStatus('error');
      throw error;
    }
  }

  getStatus(): AnalysisStatus {
    return this.currentStatus;
  }

  private setStatus(status: AnalysisStatus) {
    this.currentStatus = status;
    this.notifyListeners();
  }

  subscribe(listener: (status: AnalysisStatus) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentStatus));
  }
}
