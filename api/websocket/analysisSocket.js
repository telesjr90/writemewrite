"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalysisWebSocket = void 0;
const ws_1 = require("ws");
const events_1 = require("events");
const logger_1 = require("../../logging/logger");
class AnalysisWebSocket extends events_1.EventEmitter {
    constructor(url) {
        super();
        this.ws = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.url = url;
    }
    connect() {
        this.ws = new ws_1.WebSocket(this.url);
        this.ws.on('open', () => {
            logger_1.logger.info('Analysis WebSocket connected');
            this.reconnectAttempts = 0;
            this.emit('connected');
        });
        this.ws.on('message', (data) => {
            try {
                const message = JSON.parse(data);
                this.handleMessage(message);
            }
            catch (error) {
                logger_1.logger.error('Failed to parse WebSocket message', { error });
            }
        });
        this.setupErrorHandling();
    }
    async sendAnalysisRequest(text) {
        if (!this.ws || this.ws.readyState !== ws_1.WebSocket.OPEN) {
            throw new Error('WebSocket not connected');
        }
        this.ws.send(JSON.stringify({
            type: 'ANALYSIS_REQUEST',
            payload: { text }
        }));
    }
    handleMessage(message) {
        switch (message.type) {
            case 'ANALYSIS_PROGRESS':
                this.emit('progress', message.payload);
                break;
            case 'ANALYSIS_COMPLETE':
                this.emit('complete', message.payload);
                break;
            case 'ANALYSIS_ERROR':
                this.emit('error', new Error(message.payload.error));
                break;
            default:
                logger_1.logger.warn('Unknown message type received', { type: message.type });
        }
    }
    setupErrorHandling() {
        if (!this.ws)
            return;
        this.ws.on('error', (error) => {
            logger_1.logger.error('WebSocket error', { error });
            this.emit('error', error);
        });
        this.ws.on('close', () => {
            logger_1.logger.warn('WebSocket closed');
            this.handleReconnect();
        });
    }
    handleReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            this.emit('error', new Error('Max reconnection attempts reached'));
            return;
        }
        this.reconnectAttempts++;
        setTimeout(() => this.connect(), 1000 * Math.pow(2, this.reconnectAttempts));
    }
    isConnected() {
        return this.ws?.readyState === ws_1.WebSocket.OPEN;
    }
}
exports.AnalysisWebSocket = AnalysisWebSocket;
