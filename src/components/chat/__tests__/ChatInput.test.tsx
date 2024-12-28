import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ChatInput } from '../ChatInput';

describe('ChatInput', () => {
    const mockOnSend = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders input field and send button', () => {
        render(<ChatInput onSend={mockOnSend} />);

        expect(screen.getByPlaceholderText(/type a message/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
    });

    it('calls onSend with input value when send button is clicked', () => {
        render(<ChatInput onSend={mockOnSend} />);

        const input = screen.getByPlaceholderText(/type a message/i);
        const sendButton = screen.getByRole('button', { name: /send/i });

        fireEvent.change(input, { target: { value: 'Test message' } });
        fireEvent.click(sendButton);

        expect(mockOnSend).toHaveBeenCalledWith('Test message');
    });

    it('calls onSend with input value when Enter is pressed', () => {
        render(<ChatInput onSend={mockOnSend} />);

        const input = screen.getByPlaceholderText(/type a message/i);

        fireEvent.change(input, { target: { value: 'Test message' } });
        fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

        expect(mockOnSend).toHaveBeenCalledWith('Test message');
    });

    it('does not call onSend when input is empty', () => {
        render(<ChatInput onSend={mockOnSend} />);

        const sendButton = screen.getByRole('button', { name: /send/i });
        fireEvent.click(sendButton);

        expect(mockOnSend).not.toHaveBeenCalled();
    });

    it('clears input after sending message', () => {
        render(<ChatInput onSend={mockOnSend} />);

        const input = screen.getByPlaceholderText(/type a message/i);
        const sendButton = screen.getByRole('button', { name: /send/i });

        fireEvent.change(input, { target: { value: 'Test message' } });
        fireEvent.click(sendButton);

        expect(input).toHaveValue('');
    });

    it('handles disabled state', () => {
        render(<ChatInput onSend={mockOnSend} disabled />);

        const input = screen.getByPlaceholderText(/type a message/i);
        const sendButton = screen.getByRole('button', { name: /send/i });

        expect(input).toBeDisabled();
        expect(sendButton).toBeDisabled();
    });

    it('shows loading state', () => {
        render(<ChatInput onSend={mockOnSend} isLoading />);

        const sendButton = screen.getByRole('button', { name: /send/i });
        expect(sendButton).toHaveClass('loading');
    });

    it('trims whitespace from input before sending', () => {
        render(<ChatInput onSend={mockOnSend} />);

        const input = screen.getByPlaceholderText(/type a message/i);
        const sendButton = screen.getByRole('button', { name: /send/i });

        fireEvent.change(input, { target: { value: '  Test message  ' } });
        fireEvent.click(sendButton);

        expect(mockOnSend).toHaveBeenCalledWith('Test message');
    });

    it('prevents sending when Shift+Enter is pressed', () => {
        render(<ChatInput onSend={mockOnSend} />);

        const input = screen.getByPlaceholderText(/type a message/i);

        fireEvent.change(input, { target: { value: 'Test message' } });
        fireEvent.keyDown(input, { key: 'Enter', code: 'Enter', shiftKey: true });

        expect(mockOnSend).not.toHaveBeenCalled();
    });
}); 