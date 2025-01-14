import { AnalysisUpdate, ThroughlineAnalysis } from '../types/throughline';

class ThroughlineAnalysisService {
  private static instance: ThroughlineAnalysisService;
  private ws: WebSocket | null = null;
  private messageQueue: AnalysisUpdate[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private listeners: Set<(update: AnalysisUpdate) => void> = new Set();

  private constructor() {
    // Private constructor to enforce singleton pattern
  }

  public static getInstance(): ThroughlineAnalysisService {
    if (!ThroughlineAnalysisService.instance) {
      ThroughlineAnalysisService.instance = new ThroughlineAnalysisService();
    }
    return ThroughlineAnalysisService.instance;
  }

  public connect(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(url);

        this.ws.onopen = () => {
          console.log('WebSocket connection established');
          this.reconnectAttempts = 0;
          this.processMessageQueue();
          resolve();
        };

        this.ws.onclose = () => {
          console.log('WebSocket connection closed');
          this.handleReconnect(url);
        };

        this.ws.onerror = (error: Event) => {
          console.error('WebSocket error:', error);
          reject(error);
        };

        this.ws.onmessage = (event: MessageEvent) => {
          try {
            const update: AnalysisUpdate = JSON.parse(event.data);
            this.notifyListeners(update);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };
      } catch (error) {
        console.error('Failed to establish WebSocket connection:', error);
        reject(error);
      }
    });
  }

  private handleReconnect(url: string) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(
        `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`
      );
      setTimeout(() => this.connect(url), this.reconnectInterval);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  private processMessageQueue() {
    if (this.ws?.readyState === WebSocket.OPEN) {
      while (this.messageQueue.length > 0) {
        const message = this.messageQueue.shift();
        if (message) {
          this.sendUpdate(message);
        }
      }
    }
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  public sendUpdate(update: AnalysisUpdate) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(update));
    } else {
      console.warn('WebSocket not connected, queueing message');
      this.messageQueue.push(update);
    }
  }

  public addListener(listener: (update: AnalysisUpdate) => void) {
    this.listeners.add(listener);
  }

  public removeListener(listener: (update: AnalysisUpdate) => void) {
    this.listeners.delete(listener);
  }

  private notifyListeners(update: AnalysisUpdate) {
    this.listeners.forEach(listener => {
      try {
        listener(update);
      } catch (error) {
        console.error('Error in throughline analysis listener:', error);
      }
    });
  }

  public async requestAnalysis(text: string): Promise<ThroughlineAnalysis> {
    // This would typically be an API call to your NLP service
    // For now, we'll return a mock analysis
    return {
      arcs: [],
      globalThemes: [],
      version: '1.0.0',
      lastUpdated: Date.now(),
      metadata: new Map(),
    };
  }
}

export const throughlineAnalysisService =
  ThroughlineAnalysisService.getInstance();
