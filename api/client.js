"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiClient = exports.ApiClient = void 0;
const analysisSocket_1 = require("./websocket/analysisSocket");
const config_1 = require("../logging/config");
class ApiClient {
    constructor() {
        this.baseUrl = process.env.API_BASE_URL || 'http://localhost:3000/api';
        this.analysisSocket = new analysisSocket_1.AnalysisWebSocket(process.env.WEBSOCKET_URL || 'ws://localhost:3000/analysis');
        this.analysisSocket.connect();
    }
    static getInstance() {
        if (!ApiClient.instance) {
            ApiClient.instance = new ApiClient();
        }
        return ApiClient.instance;
    }
    async post(endpoint, data) {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        }
        catch (error) {
            config_1.logger.error('API request failed', { endpoint, error });
            throw error;
        }
    }
    async analyzeWithProgress(text, onProgress) {
        return new Promise((resolve, reject) => {
            this.analysisSocket.on('progress', (data) => {
                onProgress(data.progress);
            });
            this.analysisSocket.on('complete', (result) => {
                resolve(result);
            });
            this.analysisSocket.on('error', (error) => {
                reject(error);
            });
            this.analysisSocket.sendAnalysisRequest(text).catch(reject);
        });
    }
    async getDramaticaAnalysis(text) {
        return this.post('/dramatica/analyze', { text });
    }
}
exports.ApiClient = ApiClient;
exports.apiClient = ApiClient.getInstance();
