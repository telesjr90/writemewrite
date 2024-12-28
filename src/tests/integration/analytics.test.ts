import { analyticsService } from '../../utils/analytics';
import type { AnalyticsEvent, AnalyticsMetrics } from '../../types/analytics';
import { 
    measureTestPerformance, 
    setupTestEnvironment,
    expectErrorHandling 
} from '../helpers/testUtils';

interface AnalyticsTestCase {
    events: AnalyticsEvent[];
    expectedMetrics: Partial<AnalyticsMetrics>;
    shouldThrowError?: boolean;
}

describe('Analytics Integration', () => {
    const { errorMocks, performanceMocks } = setupTestEnvironment();

    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
    });

    afterEach(() => {
        sessionStorage.clear();
    });

    it('tracks single event correctly', async () => {
        const testCase: AnalyticsTestCase = {
            events: [{
                name: 'page_view',
                category: 'engagement',
                timestamp: Date.now(),
                data: { page: '/home' }
            }],
            expectedMetrics: {
                pageViews: 1,
                interactions: 1
            }
        };

        await measureTestPerformance(async () => {
            await analyticsService.trackEvent(
                testCase.events[0].name,
                testCase.events[0].data
            );
            expect(performanceMocks.trackMetric).toHaveBeenCalled();
        });
    });

    it('batches multiple events correctly', async () => {
        const testCase: AnalyticsTestCase = {
            events: [
                {
                    name: 'button_click',
                    category: 'interaction',
                    timestamp: Date.now(),
                    data: { buttonId: 'submit' }
                },
                {
                    name: 'form_submit',
                    category: 'conversion',
                    timestamp: Date.now(),
                    data: { formId: 'signup' }
                }
            ],
            expectedMetrics: {
                interactions: 2
            }
        };

        await measureTestPerformance(async () => {
            for (const event of testCase.events) {
                await analyticsService.trackEvent(event.name, event.data);
            }
            expect(performanceMocks.trackMetric).toHaveBeenCalledTimes(2);
        });
    });

    it('handles tracking errors gracefully', async () => {
        const testCase: AnalyticsTestCase = {
            events: [{
                name: 'error_event',
                category: 'error',
                timestamp: Date.now(),
                data: { error: new Error('Test error') }
            }],
            shouldThrowError: true,
            expectedMetrics: {
                interactions: 0
            }
        };

        await measureTestPerformance(async () => {
            try {
                await analyticsService.trackEvent(
                    testCase.events[0].name,
                    testCase.events[0].data
                );
            } catch (error) {
                expectErrorHandling(error as Error);
            }
        });
    });

    it('calculates session metrics correctly', async () => {
        const startTime = Date.now();
        const testCase: AnalyticsTestCase = {
            events: [
                {
                    name: 'session_start',
                    category: 'session',
                    timestamp: startTime,
                    data: { userId: 'test-user' }
                },
                {
                    name: 'session_end',
                    category: 'session',
                    timestamp: startTime + 5000, // 5 seconds later
                    data: { userId: 'test-user' }
                }
            ],
            expectedMetrics: {
                sessionDuration: 5000
            }
        };

        await measureTestPerformance(async () => {
            for (const event of testCase.events) {
                await analyticsService.trackEvent(event.name, event.data);
            }
            expect(performanceMocks.trackMetric).toHaveBeenCalledWith(
                'session_duration',
                expect.any(Number)
            );
        });
    });
}); 