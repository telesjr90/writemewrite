import { vi } from 'vitest';
import { APIService, AnalysisResult } from '../apiService';

export class MockAPIService extends APIService {
  static mockInstance: MockAPIService | null = null;

  static override async getInstance(): Promise<APIService> {
    if (!MockAPIService.mockInstance) {
      MockAPIService.mockInstance = new MockAPIService('http://test.com');
    }
    return MockAPIService.mockInstance;
  }

  override dramaticaAnalysis = vi.fn().mockImplementation(async (): Promise<AnalysisResult> => {
    return {
      throughlines: {
        mainCharacter: 'Mock Arc'
      }
    };
  });
}

export const mockAPIService = new MockAPIService('http://test.com'); 