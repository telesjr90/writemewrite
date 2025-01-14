import { ErrorBoundary } from './ErrorBoundary';

export const AppRoot = () => (
    <ErrorBoundary>
        <LayeredNarrativeBuilder />
    </ErrorBoundary>
); 