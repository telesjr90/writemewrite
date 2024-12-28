import { WorkerMessage } from '../types/worker';
import { workerPool } from './pool';
import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';

let taskIdCounter = 0;

export const createWorkerMessage = (
    text: string,
    options: any = {}
): WorkerMessage => {
    return {
        id: ++taskIdCounter,
        text,
        options
    };
};

export const processInWorker = async (
    text: string,
    options: any = {}
): Promise<any> => {
    const message = createWorkerMessage(text, options);
    
    try {
        performanceMonitor.startMeasurement(`worker-process-${message.id}`);
        
        const result = await workerPool.processTask(message);
        
        performanceMonitor.endMeasurement(`worker-process-${message.id}`);
        
        return result;
    } catch (error) {
        logger.error('Worker processing error', {
            error,
            messageId: message.id
        });
        throw error;
    }
};

export const splitTextForWorkers = (
    text: string,
    options: any = {}
): string[] => {
    const chunkSize = options.chunkSize || 50000; // 50KB default
    const chunks: string[] = [];
    
    for (let i = 0; i < text.length; i += chunkSize) {
        chunks.push(text.slice(i, i + chunkSize));
    }
    
    return chunks;
};

export const mergeWorkerResults = (results: any[]): any => {
    // Implement result merging logic based on your specific needs
    return results.reduce((merged, result) => {
        // Merge logic here
        return merged;
    }, {});
}; 