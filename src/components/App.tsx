import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import Sidebar from './Sidebar';
import TextAnalyzer from './TextAnalyzer';
import Visualization from './Visualization';
import ErrorBoundary from './ErrorBoundary';
import { ThemeProvider } from './ThemeContext';
import ErrorNotifications from './ErrorNotifications';

const App: React.FC = () => {
    const theme = useSelector((state: RootState) => state.ui.theme);
    const sidebarOpen = useSelector((state: RootState) => state.ui.sidebarOpen);

    return (
        <ThemeProvider>
            <div className={`app ${theme}`}>
                <ErrorBoundary>
                    <div className="flex h-screen">
                        <Sidebar
                            className={`transition-all duration-300 ${
                                sidebarOpen ? 'w-64' : 'w-0'
                            }`}
                        />
                        <main className="flex-1 overflow-hidden">
                            <div className="h-full flex flex-col">
                                <TextAnalyzer className="p-4" />
                                <Visualization className="flex-1" />
                            </div>
                        </main>
                    </div>
                    <ErrorNotifications />
                </ErrorBoundary>
            </div>
        </ThemeProvider>
    );
};

export default App; 