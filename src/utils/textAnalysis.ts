import type { 
    TextAnalysis, 
    AnalysisOptions, 
    AnalysisProgress,
    DetectedCharacter,
    Theme,
    ThemeAnalysis
} from '../types/analysis';
import { createWorker } from './workerManager';
import { optimizeChunkSize } from '../performance/optimizations';

const MAX_WORKERS = navigator.hardwareConcurrency || 4;

interface AnalysisResult {
    characters: DetectedCharacter[];
    themes: Theme[];
    relationships: Map<string, any>;
    metadata: {
        processedLength: number;
        chunkCount: number;
        processingTime: number;
    };
}

export class TextAnalyzer {
    private workers: ReturnType<typeof createWorker>[] = [];
    private activeChunks = new Map<number, Promise<any>>();
    private progress: AnalysisProgress = {
        processed: 0,
        total: 0,
        status: 'idle'
    };
    private startTime: number = 0;
    private chunkSize: number;
    
    constructor(private options: AnalysisOptions = {}) {
        const availableMemory = performance?.memory?.jsHeapSizeLimit || 2147483648; // 2GB default
        this.chunkSize = options.chunkSize || optimizeChunkSize(0, availableMemory);
        this.initializeWorkers();
    }
    
    private initializeWorkers() {
        const optimalWorkerCount = Math.min(
            MAX_WORKERS,
            Math.floor((performance?.memory?.jsHeapSizeLimit || 2147483648) / (100 * 1024 * 1024)) // 100MB per worker
        );
        
        for (let i = 0; i < optimalWorkerCount; i++) {
            const worker = createWorker(
                (result) => this.handleWorkerMessage(result),
                (error) => this.handleWorkerError(error)
            );
            this.workers.push(worker);
        }
    }

    private handleWorkerMessage(result: any) {
        this.progress.processed += result.processedLength || 0;
        
        // Clear memory after processing
        if (result.characters) {
            result.characters.forEach((char: DetectedCharacter) => {
                if (char.occurrences) {
                    char.occurrences = char.occurrences.slice(0, 10); // Keep only first 10 occurrences
                }
            });
        }
        
        return result;
    }

    private handleWorkerError(error: Error) {
        this.progress.status = 'error';
        this.cleanup(); // Ensure cleanup on error
        throw error;
    }
    
    public async analyze(
        text: string, 
        onProgress?: (progress: AnalysisProgress) => void
    ): Promise<TextAnalysis> {
        try {
            this.startTime = Date.now();
            this.progress = {
                processed: 0,
                total: text.length,
                status: 'processing'
            };
            
            // Process text in streaming chunks
            const chunks = await this.streamText(text);
            const results = await this.processChunksWithMemoryManagement(chunks, onProgress);
            const mergedResults = await this.mergeResultsEfficiently(results);
            
            this.progress.status = 'complete';
            onProgress?.(this.progress);
            
            return mergedResults;
            
        } catch (error) {
            this.progress.status = 'error';
            onProgress?.(this.progress);
            throw error;
        } finally {
            this.cleanup();
        }
    }

    private async *streamText(text: string): AsyncGenerator<string> {
        let start = 0;
        
        while (start < text.length) {
            // Find the next natural break point
            let end = start + this.chunkSize;
            if (end < text.length) {
                end = text.indexOf('\n\n', end);
                if (end === -1) {
                    end = text.indexOf('. ', end);
                }
                if (end === -1) {
                    end = text.length;
                }
            } else {
                end = text.length;
            }
            
            yield text.slice(start, end);
            start = end;
            
            // Allow GC to reclaim memory between chunks
            await new Promise(resolve => setTimeout(resolve, 0));
        }
    }
    
    private async processChunksWithMemoryManagement(
        chunks: AsyncGenerator<string>,
        onProgress?: (progress: AnalysisProgress) => void
    ): Promise<AnalysisResult[]> {
        const results: AnalysisResult[] = [];
        let workerIndex = 0;
        
        for await (const chunk of chunks) {
            // Check memory usage and wait if necessary
            const memoryUsage = performance?.memory?.usedJSHeapSize;
            const memoryLimit = performance?.memory?.jsHeapSizeLimit;
            if (memoryUsage && memoryLimit && memoryUsage > memoryLimit * 0.8) {
                await new Promise(resolve => setTimeout(resolve, 100)); // Wait for GC
            }
            
            const worker = this.workers[workerIndex];
            const chunkPromise = new Promise<AnalysisResult>(async (resolve) => {
                worker.analyze(chunk);
                const [characters, themes] = await Promise.all([
                    this.extractCharacters(chunk),
                    this.extractThemes(chunk)
                ]);
                resolve({
                    characters,
                    themes,
                    relationships: new Map(),
                    metadata: {
                        processedLength: chunk.length,
                        chunkCount: 1,
                        processingTime: 0
                    }
                });
            });
            
            this.activeChunks.set(results.length, chunkPromise);
            
            const result = await chunkPromise;
            results.push(result);
            this.progress.processed += chunk.length;
            onProgress?.(this.progress);
            
            // Clear chunk from memory
            this.activeChunks.delete(results.length - 1);
            
            workerIndex = (workerIndex + 1) % this.workers.length;
        }
        
        return results;
    }
    
    private async mergeResultsEfficiently(results: AnalysisResult[]): Promise<TextAnalysis> {
        const merged: TextAnalysis = {
            characters: [],
            themes: [],
            relationships: new Map(),
            metadata: {
                processedLength: 0,
                chunkCount: results.length,
                processingTime: Date.now() - this.startTime,
                timestamp: Date.now(),
                version: '1.0.0'
            }
        };
        
        // Process results in batches to manage memory
        const batchSize = 10;
        for (let i = 0; i < results.length; i += batchSize) {
            const batch = results.slice(i, i + batchSize);
            
            batch.forEach(result => {
                if (result.characters) {
                    merged.characters.push(...result.characters);
                }
                if (result.themes) {
                    merged.themes.push(...result.themes);
                }
                if (result.relationships) {
                    result.relationships.forEach((value, key) => {
                        merged.relationships.set(key, value);
                    });
                }
                if (result.metadata) {
                    merged.metadata.processedLength += result.metadata.processedLength;
                }
            });
            
            // Allow GC to reclaim memory between batches
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        
        // Clean up results array
        results.length = 0;
        
        return merged;
    }
    
    private cleanup() {
        // Terminate all workers
        this.workers.forEach(worker => {
            worker.terminate();
        });
        this.workers = [];
        
        // Clear active chunks
        this.activeChunks.clear();
        
        // Reset progress
        this.progress = {
            processed: 0,
            total: 0,
            status: 'idle'
        };
        
        // Force garbage collection if available
        if (global && 'gc' in global) {
            (global as any).gc();
        }
    }
    
    // Helper methods with memory optimization
    private async extractCharacters(text: string): Promise<DetectedCharacter[]> {
        // Use a Map to deduplicate characters and minimize memory usage
        const characterMap = new Map<string, DetectedCharacter>();
        
        // Process text in smaller chunks to avoid large string operations
        const chunkSize = 5000;
        for (let i = 0; i < text.length; i += chunkSize) {
            const chunk = text.slice(i, Math.min(i + chunkSize, text.length));
            
            // Find potential character names (capitalized words)
            const matches = chunk.match(/[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*/g) || [];
            
            for (const name of matches) {
                if (characterMap.has(name)) {
                    // Update existing character
                    const character = characterMap.get(name)!;
                    if (character.occurrences.length < 10) { // Limit occurrences to save memory
                        character.occurrences.push(chunk);
                    }
                } else {
                    // Add new character with limited initial data
                    characterMap.set(name, {
                        name,
                        occurrences: [chunk],
                        type: 'character',
                        traits: [],
                        relationships: new Map(),
                        emotionalArcs: []
                    });
                }
            }
            
            // Allow GC to reclaim chunk memory
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        
        return Array.from(characterMap.values());
    }
    
    private async extractThemes(text: string): Promise<Theme[]> {
        // Process text in smaller chunks to minimize memory usage
        const chunkSize = 5000;
        const themeMap = new Map<string, Theme>();
        
        // Common themes to look for
        const commonThemes = [
            'love', 'war', 'peace', 'family', 'magic', 'power',
            'betrayal', 'redemption', 'justice', 'freedom'
        ];
        
        for (let i = 0; i < text.length; i += chunkSize) {
            const chunk = text.slice(i, Math.min(i + chunkSize, text.length));
            const lowerChunk = chunk.toLowerCase();
            
            for (const theme of commonThemes) {
                if (lowerChunk.includes(theme)) {
                    if (themeMap.has(theme)) {
                        const existingTheme = themeMap.get(theme)!;
                        existingTheme.strength = Math.min(1.0, existingTheme.strength + 0.1);
                        if (existingTheme.references.length < 5) { // Limit references to save memory
                            existingTheme.references.push(chunk);
                        }
                    } else {
                        themeMap.set(theme, {
                            name: theme,
                            strength: 0.1,
                            references: [chunk]
                        });
                    }
                }
            }
            
            // Allow GC to reclaim chunk memory
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        
        return Array.from(themeMap.values());
    }
}

// Export simplified interfaces with memory management
export async function processLargeText(text: string): Promise<TextAnalysis> {
    const analyzer = new TextAnalyzer();
    return analyzer.analyze(text);
}

export async function analyzeText(text: string): Promise<TextAnalysis> {
    const analyzer = new TextAnalyzer();
    return analyzer.analyze(text);
}