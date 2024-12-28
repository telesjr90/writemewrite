import { WorkerMessage, WorkerResponse } from '../types/worker';
import { TextAnalyzer } from '../analysis/textAnalyzer';
import { performanceMonitor } from '../performance/monitor';

const analyzer = new TextAnalyzer();

self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
    const { id, text, options } = event.data;
    
    try {
        performanceMonitor.startMeasurement(`analysis-${id}`);
        
        const result = await analyzer.analyze(text, options);
        
        performanceMonitor.endMeasurement(`analysis-${id}`);

        const response: WorkerResponse = {
            id,
            result,
            error: null
        };

        self.postMessage(response);
    } catch (error) {
        self.postMessage({
            id,
            result: null,
            error: error.message
        });
    }
};

// Handle worker termination
self.onclose = () => {
    analyzer.cleanup();
}; 