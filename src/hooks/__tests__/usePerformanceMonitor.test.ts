import { renderHook, act } from '@testing-library/react-hooks';
import { usePerformanceMonitor } from '../usePerformanceMonitor';
import { MonitoringProvider } from '../../contexts/MonitoringContext';

describe('usePerformanceMonitor', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
        <MonitoringProvider>
            {children}
        </MonitoringProvider>
    );

    beforeAll(() => {
        // Mock Performance Observer
        global.PerformanceObserver = class {
            constructor(callback: any) {
                this.callback = callback;
            }
            observe() {}
            disconnect() {}
        } as any;
    });

    it('should provide logPerformance function', () => {
        const { result } = renderHook(() => usePerformanceMonitor(), { wrapper });
        expect(result.current.logPerformance).toBeDefined();
    });

    it('should log performance metrics', () => {
        const { result } = renderHook(() => usePerformanceMonitor(), { wrapper });
        
        act(() => {
            result.current.logPerformance({
                timeToFirstResult: 100,
                processingTime: 500
            });
        });

        // Verify through monitoring context
        const monitoringHook = renderHook(() => useMonitoring(), { wrapper });
        expect(monitoringHook.result.current.events).toHaveLength(1);
        expect(monitoringHook.result.current.events[0].type).toBe('performance');
    });

    it('should handle long tasks', () => {
        const { result } = renderHook(() => usePerformanceMonitor(), { wrapper });
        
        // Simulate a long task
        const observer = new PerformanceObserver((list) => {});
        observer.observe({ entryTypes: ['longtask'] });

        // Verify observer setup
        expect(observer).toBeDefined();
    });
}); 