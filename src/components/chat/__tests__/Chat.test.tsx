import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Chat } from '../Chat';
import type { ChatMessage } from '../../../types/chat';

describe('Chat', () => {
    const mockMessages: ChatMessage[] = [
        {
            id: '1',
            content: 'Hello',
            type: 'text',
            timestamp: new Date(Date.now() - 1000),
            sender: 'user',
            status: 'sent'
        },
        {
            id: '2',
            content: 'Hi there!',
            type: 'text',
            timestamp: new Date(Date.now()),
            sender: 'system',
            status: 'sent'
        }
    ];

    const mockOnSendMessage = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders chat messages correctly', () => {
        render(
            <Chat
                messages={mockMessages}
                onSendMessage={mockOnSendMessage}
            />
        );

        expect(screen.getByText('Hello')).toBeInTheDocument();
        expect(screen.getByText('Hi there!')).toBeInTheDocument();
    });

    it('displays messages in chronological order', () => {
        render(
            <Chat
                messages={mockMessages}
                onSendMessage={mockOnSendMessage}
            />
        );

        const messages = screen.getAllByRole('listitem');
        expect(messages).toHaveLength(2);
        expect(messages[0]).toHaveTextContent('Hello');
        expect(messages[1]).toHaveTextContent('Hi there!');
    });

    it('handles empty message list', () => {
        render(
            <Chat
                messages={[]}
                onSendMessage={mockOnSendMessage}
            />
        );

        expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    });

    it('scrolls to bottom when new messages arrive', () => {
        const scrollIntoViewMock = vi.fn();
        Element.prototype.scrollIntoView = scrollIntoViewMock;

        const { rerender } = render(
            <Chat
                messages={mockMessages}
                onSendMessage={mockOnSendMessage}
            />
        );

        const newMessages = [
            ...mockMessages,
            {
                id: '3',
                content: 'New message',
                type: 'text',
                timestamp: new Date(Date.now()),
                sender: 'user',
                status: 'sent'
            }
        ];

        rerender(
            <Chat
                messages={newMessages}
                onSendMessage={mockOnSendMessage}
            />
        );

        expect(scrollIntoViewMock).toHaveBeenCalled();
    });

    it('calls onSendMessage when a message is sent', () => {
        render(
            <Chat
                messages={mockMessages}
                onSendMessage={mockOnSendMessage}
            />
        );

        const input = screen.getByPlaceholderText(/type a message/i);
        const sendButton = screen.getByRole('button', { name: /send/i });

        fireEvent.change(input, { target: { value: 'New message' } });
        fireEvent.click(sendButton);

        expect(mockOnSendMessage).toHaveBeenCalledWith('New message');
    });

    it('clears input after sending a message', () => {
        render(
            <Chat
                messages={mockMessages}
                onSendMessage={mockOnSendMessage}
            />
        );

        const input = screen.getByPlaceholderText(/type a message/i);
        const sendButton = screen.getByRole('button', { name: /send/i });

        fireEvent.change(input, { target: { value: 'New message' } });
        fireEvent.click(sendButton);

        expect(input).toHaveValue('');
    });
}); 