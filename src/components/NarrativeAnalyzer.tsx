import React, { useState } from 'react';
import { analyzeNarrative } from '../utils/narrativeAnalysis';
import type { NarrativeResult } from '../types/narrative';
import type { TextAnalysis } from '../types/text';

interface NarrativeAnalyzerProps {
  onAnalysis: (analysis: TextAnalysis) => void;
}

export const NarrativeAnalyzer: React.FC<NarrativeAnalyzerProps> = ({ onAnalysis }) => {
    const [text, setText] = useState('');
    const [analysis, setAnalysis] = useState<NarrativeResult | null>(null);
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async (text: string) => {
        setLoading(true);
        try {
            const analysis = await analyzeNarrative(text);
            onAnalysis({
                ...analysis,
                commonWords: [],
                wordCount: text.split(/\s+/).length,
                charCount: text.length,
                sentenceCount: text.split(/[.!?]+/).length,
                paragraphCount: text.split(/\n\s*\n/).length,
                averageWordLength: text.length / text.split(/\s+/).length,
                readingTime: Math.ceil(text.split(/\s+/).length / 200)
            });
        } catch (error) {
            console.error('Analysis failed:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Narrative Analyzer</h1>
            
            <div className="mb-4">
                <textarea
                    className="w-full h-48 p-2 border rounded"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter your narrative text here..."
                />
            </div>
            
            <button
                className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
                onClick={() => handleAnalyze(text)}
                disabled={!text || loading}
            >
                {loading ? 'Analyzing...' : 'Analyze'}
            </button>

            {analysis && (
                <div className="mt-8">
                    <h2 className="text-xl font-semibold mb-4">Analysis Results</h2>
                    
                    <div className="mb-6">
                        <h3 className="font-semibold mb-2">Characters</h3>
                        <ul className="list-disc pl-5">
                            {analysis.characters.map(char => (
                                <li key={char.id}>
                                    {char.name} ({char.type})
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="mb-6">
                        <h3 className="font-semibold mb-2">Themes</h3>
                        <ul className="list-disc pl-5">
                            {analysis.themes.map(theme => (
                                <li key={theme.id}>
                                    {theme.name} (strength: {theme.strength.toFixed(2)})
                                    <ul className="list-circle pl-5 text-sm text-gray-600">
                                        {theme.references.slice(0, 3).map((ref, idx) => (
                                            <li key={idx}>{ref}</li>
                                        ))}
                                    </ul>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-2">Plot Points</h3>
                        <ul className="list-decimal pl-5">
                            {analysis.plotPoints.slice(0, 5).map(point => (
                                <li key={point.id} className="mb-2">
                                    {point.description}
                                    <span className="text-sm text-gray-500 ml-2">
                                        (importance: {point.importance.toFixed(2)})
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
}; 