import { WebSocket } from 'ws';
import { EventEmitter } from 'events';
import { logger } from '../../logging/logger';
import { DramaticaAnalysis } from '../../types/dramatica';

interface AnalysisMessage {
    type: 'ANALYSIS_REQUEST' | 'ANALYSIS_PROGRESS' | 'ANALYSIS_COMPLETE' | 'ANALYSIS_ERROR';
    payload: any;
}

export class AnalysisWebSocket extends EventEmitter {
    private ws: WebSocket | null = null;
    private readonly url: string;
    private reconnectAttempts = 0;
    private readonly maxReconnectAttempts = 5;

    constructor(url: string) {
        super();
        this.url = url;
    }

    connect(): void {
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
            logger.info('Analysis WebSocket connected');
            this.reconnectAttempts = 0;
            this.emit('connected');
        });

        this.ws.on('message', (data: string) => {
            try {
                const message = JSON.parse(data) as AnalysisMessage;
                this.handleMessage(message);
            } catch (error) {
                logger.error('Failed to parse WebSocket message', { error });
            }
        });

        this.setupErrorHandling();
    }

    async sendAnalysisRequest(text: string): Promise<void> {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            throw new Error('WebSocket not connected');
        }

        this.ws.send(JSON.stringify({
            type: 'ANALYSIS_REQUEST',
            payload: { text }
        }));
    }

    private handleMessage(message: AnalysisMessage): void {
        switch (message.type) {
            case 'ANALYSIS_PROGRESS':
                this.emit('progress', message.payload);
                break;
            case 'ANALYSIS_COMPLETE':
                this.emit('complete', message.payload as DramaticaAnalysis);
                break;
            case 'ANALYSIS_ERROR':
                this.emit('error', new Error(message.payload.error));
                break;
            default:
                logger.warn('Unknown message type received', { type: message.type });
        }
    }

    private setupErrorHandling(): void {
        if (!this.ws) return;

        this.ws.on('error', (error) => {
            logger.error('WebSocket error', { error });
            this.emit('error', error);
        });

        this.ws.on('close', () => {
            logger.warn('WebSocket closed');
            this.handleReconnect();
        });
    }

    private handleReconnect(): void {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            this.emit('error', new Error('Max reconnection attempts reached'));
            return;
        }

        this.reconnectAttempts++;
        setTimeout(() => this.connect(), 1000 * Math.pow(2, this.reconnectAttempts));
    }

    isConnected(): boolean {
        return this.ws?.readyState === WebSocket.OPEN;
    }
} 