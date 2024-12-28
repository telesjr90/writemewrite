import { 
    detectCharacters, 
    extractTraits, 
    extractRelationships 
} from '../utils/characterDetection';
import type { AnalysisChunk, WorkerMessage, WorkerResponse } from '../types/worker';

const ctx: Worker = self as any;

// Handle incoming messages
ctx.addEventListener('message', async (event: MessageEvent<WorkerMessage>) => {
    const { type, payload, chunkId } = event.data;
    
    try {
        switch (type) {
            case 'ANALYZE_CHUNK':
                const result = await analyzeChunk(payload as AnalysisChunk);
                ctx.postMessage({
                    type: 'CHUNK_COMPLETE',
                    payload: result,
                    chunkId,
                    error: null
                } as WorkerResponse);
                break;
                
            case 'TERMINATE':
                ctx.close();
                break;
                
            default:
                throw new Error(`Unknown message type: ${type}`);
        }
    } catch (error) {
        ctx.postMessage({
            type: 'ERROR',
            payload: null,
            chunkId,
            error: error.message
        } as WorkerResponse);
    }
});

async function analyzeChunk(chunk: AnalysisChunk) {
    const { text, startIndex, options } = chunk;
    
    // Detect characters in chunk
    const characters = await detectCharacters(text);
    
    // Extract traits if enabled
    const traits = options.includeTraits 
        ? await Promise.all(characters.map(char => extractTraits(char, text)))
        : [];
        
    // Extract relationships if enabled
    const relationships = options.includeRelationships
        ? await extractRelationships(characters, text)
        : new Map();
        
    return {
        characters,
        traits,
        relationships,
        startIndex
    };
} 