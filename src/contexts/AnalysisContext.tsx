import React, { createContext, useContext, useState, useCallback } from 'react';
import type { AnalysisResult } from '../types';

interface AnalysisContextType {
    analysis: AnalysisResult | null;
    setAnalysis: (analysis: AnalysisResult) => void;
    clearAnalysis: () => void;
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

interface AnalysisProviderProps {
    children: React.ReactNode;
}

export const AnalysisProvider = ({ children }: AnalysisProviderProps): JSX.Element => {
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const clearAnalysis = useCallback(() => {
        setAnalysis(null);
    }, []);

    return (
        <AnalysisContext.Provider 
            value={{ 
                analysis, 
                setAnalysis, 
                clearAnalysis, 
                isLoading, 
                setIsLoading 
            }}
        >
            {children}
        </AnalysisContext.Provider>
    );
};

export const useAnalysis = (): AnalysisContextType => {
    const context = useContext(AnalysisContext);
    if (context === undefined) {
        throw new Error('useAnalysis must be used within an AnalysisProvider');
    }
    return context;
}; 