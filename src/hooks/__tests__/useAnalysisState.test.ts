import { renderHook, act } from '@testing-library/react-hooks';
import { useAnalysisState } from '../useAnalysisState';
import { AnalysisProvider } from '../../contexts/AnalysisContext';
import { MonitoringProvider } from '../../contexts/MonitoringContext';

describe('useAnalysisState', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MonitoringProvider>
            <AnalysisProvider>
                {children}
            </AnalysisProvider>
        </MonitoringProvider>
    );

    it('should initialize with default state', () => {
        const { result } = renderHook(() => useAnalysisState(), { wrapper });
        
        expect(result.current.analysis).toBeNull();
        expect(result.current.state).toBe('idle');
        expect(result.current.isProcessing).toBe(false);
    });

    it('should process text and update state', async () => {
        const { result } = renderHook(() => useAnalysisState(), { wrapper });
        
        await act(async () => {
            await result.current.processText('Sample text for analysis');
        });

        expect(result.current.state).toBe('complete');
        expect(result.current.isProcessing).toBe(false);
    });

    it('should handle errors during processing', async () => {
        const { result } = renderHook(() => useAnalysisState(), { wrapper });
        
        await act(async () => {
            try {
                await result.current.processText('');
            } catch (error) {
                expect(error).toBeDefined();
            }
        });

        expect(result.current.isProcessing).toBe(false);
    });
}); 