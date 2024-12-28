import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type { 
    MonitoringEvent, 
    MonitoringOptions, 
    MonitoringState 
} from '../types/monitoring';

interface MonitoringContextValue extends MonitoringState {
    logEvent: (type: string, data: any) => void;
    clearEvents: () => void;
    setOptions: (options: Partial<MonitoringOptions>) => void;
}

const initialState: MonitoringState = {
    events: [],
    options: {
        enabled: process.env.NODE_ENV === 'development',
        logLevel: 'info',
        maxEvents: 1000
    }
};

type MonitoringAction = 
    | { type: 'LOG_EVENT'; payload: MonitoringEvent }
    | { type: 'CLEAR_EVENTS' }
    | { type: 'SET_OPTIONS'; payload: Partial<MonitoringOptions> };

const MonitoringContext = createContext<MonitoringContextValue | undefined>(undefined);

function monitoringReducer(
    state: MonitoringState, 
    action: MonitoringAction
): MonitoringState {
    switch (action.type) {
        case 'LOG_EVENT':
            const events = [...state.events, action.payload]
                .slice(-state.options.maxEvents);
            return { ...state, events };
            
        case 'CLEAR_EVENTS':
            return { ...state, events: [] };
            
        case 'SET_OPTIONS':
            return {
                ...state,
                options: { ...state.options, ...action.payload }
            };
            
        default:
            return state;
    }
}

export function MonitoringProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = useReducer(monitoringReducer, initialState);
    
    const logEvent = useCallback((type: string, data: any) => {
        if (!state.options.enabled) return;
        
        const event: MonitoringEvent = {
            type,
            timestamp: Date.now(),
            data
        };
        
        dispatch({ type: 'LOG_EVENT', payload: event });
    }, [state.options.enabled]);
    
    const clearEvents = useCallback(() => {
        dispatch({ type: 'CLEAR_EVENTS' });
    }, []);
    
    const setOptions = useCallback((options: Partial<MonitoringOptions>) => {
        dispatch({ type: 'SET_OPTIONS', payload: options });
    }, []);
    
    const value: MonitoringContextValue = {
        ...state,
        logEvent,
        clearEvents,
        setOptions
    };
    
    return (
        <MonitoringContext.Provider value={value}>
            {children}
        </MonitoringContext.Provider>
    );
}

export function useMonitoring() {
    const context = useContext(MonitoringContext);
    if (context === undefined) {
        throw new Error('useMonitoring must be used within a MonitoringProvider');
    }
    return context;
} 