import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Message } from '../Message';
import type { ChatMessage } from '../../../types/chat';

describe('Message', () => {
    const mockTextMessage: ChatMessage = {
        id: '1',
        content: 'Hello, world!',
        type: 'text',
        timestamp: new Date('2023-12-25T12:00:00Z'),
        sender: 'user',
        status: 'sent'
    };

    const mockAnalysisMessage: ChatMessage = {
        id: '2',
        content: {
            textAnalysis: {
                complexity: 0.75,
                readability: {
                    fleschKincaid: 8.5,
                    gunningFog: 10.2,
                    colemanLiau: 9.8,
                    smog: 9.0,
                    automatedReadability: 8.8,
                    averageGradeLevel: 9.3
                },
                sentiment: 0.6,
                uniqueWords: 100,
                avgSentenceLength: 15.5,
                sentenceVariety: 0.8,
                vocabularyDiversity: 0.7,
                topicCoherence: 0.85
            },
            narrativeAnalysis: {
                plotPoints: [],
                characters: [],
                relationships: [],
                themes: [],
                conflicts: []
            },
            metadata: {
                timestamp: Date.now(),
                version: '1.0.0',
                source: 'analysis-engine'
            }
        },
        type: 'analysis',
        timestamp: new Date('2023-12-25T12:01:00Z'),
        sender: 'system',
        status: 'sent'
    };

    it('renders text message correctly', () => {
        render(<Message message={mockTextMessage} />);

        expect(screen.getByText('Hello, world!')).toBeInTheDocument();
        expect(screen.getByText('12:00')).toBeInTheDocument();
    });

    it('renders analysis message correctly', () => {
        render(<Message message={mockAnalysisMessage} />);

        expect(screen.getByText(/complexity/i)).toBeInTheDocument();
        expect(screen.getByText('0.75')).toBeInTheDocument();
    });

    it('applies correct styling based on sender', () => {
        const { container } = render(<Message message={mockTextMessage} />);
        const messageElement = container.firstChild;

        expect(messageElement).toHaveClass('user-message');
    });

    it('shows pending status indicator', () => {
        const pendingMessage: ChatMessage = {
            ...mockTextMessage,
            status: 'pending'
        };

        render(<Message message={pendingMessage} />);
        expect(screen.getByTestId('pending-indicator')).toBeInTheDocument();
    });

    it('shows error status indicator', () => {
        const errorMessage: ChatMessage = {
            ...mockTextMessage,
            status: 'error'
        };

        render(<Message message={errorMessage} />);
        expect(screen.getByTestId('error-indicator')).toBeInTheDocument();
    });

    it('formats timestamp correctly', () => {
        render(<Message message={mockTextMessage} />);
        expect(screen.getByText('12:00')).toBeInTheDocument();
    });

    it('handles messages with suggestions', () => {
        const messageWithSuggestions: ChatMessage = {
            ...mockTextMessage,
            metadata: {
                suggestions: ['Suggestion 1', 'Suggestion 2']
            }
        };

        render(<Message message={messageWithSuggestions} />);
        expect(screen.getByText('Suggestion 1')).toBeInTheDocument();
        expect(screen.getByText('Suggestion 2')).toBeInTheDocument();
    });

    it('handles messages with related entities', () => {
        const messageWithEntities: ChatMessage = {
            ...mockTextMessage,
            metadata: {
                relatedEntities: ['Entity 1', 'Entity 2']
            }
        };

        render(<Message message={messageWithEntities} />);
        expect(screen.getByText('Entity 1')).toBeInTheDocument();
        expect(screen.getByText('Entity 2')).toBeInTheDocument();
    });
}); 