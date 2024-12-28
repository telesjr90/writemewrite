import type { AnalysisChunk, TextAnalysis } from './analysis';

export type WorkerMessageType = 
    | 'ANALYZE_CHUNK'
    | 'CHUNK_COMPLETE'
    | 'ERROR'
    | 'TERMINATE';

export interface WorkerMessage {
    id: number;
    text: string;
    options: any;
}

export interface WorkerResponse {
    id: number;
    error?: string;
    result?: any;
}

export interface WorkerOptions {
    chunkSize?: number;
    timeout?: number;
    priority?: 'high' | 'normal' | 'low';
    retryCount?: number;
}

export interface WorkerStats {
    activeWorkers: number;
    queuedTasks: number;
    completedTasks: number;
    failedTasks: number;
    averageProcessingTime: number;
}

export interface WorkerAnalysisResult {
    characters: DetectedCharacter[];
    traits: Map<string, CharacterTrait[]>;
    relationships: Map<string, Relationship[]>;
    startIndex: number;
}

export interface WorkerError {
    message: string;
    code: string;
    details?: any;
}

export interface AnalysisChunk {
    text: string;
    startIndex: number;
    options: any;
}

export interface StreamProcessorOptions {
    chunkSize?: number;
    onProgress?: (progress: number) => void;
    streamProcessing?: boolean;
}

export interface ProcessingResult {
    text: string;
    analysis: {
        characters?: Array<{
            name: string;
            occurrences: string[];
            type?: string;
        }>;
        themes?: Array<{
            name: string;
            strength: number;
            references: string[];
        }>;
        relationships?: Map<string, any>;
    };
    metadata: {
        chunkIndex: number;
        processedLength: number;
        processingTime: number;
    };
}

export interface WorkerMetrics {
    taskCount: number;
    successCount: number;
    errorCount: number;
    averageProcessingTime: number;
    memoryUsage: number;
    cpuUsage: number;
}

export interface WorkerHealth {
    status: 'healthy' | 'unhealthy';
    lastCheck: number;
    errorCount: number;
    responseTime: number;
}

export interface WorkerTask {
    id: string;
    type: string;
    data: unknown;
    priority?: number;
    retryCount?: number;
    maxRetries?: number;
    timeout?: number;
} 