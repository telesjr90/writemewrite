import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip } from 'lucide-react';

interface ChatInputProps {
    onSend: (message: string) => void;
    onFileUpload?: (file: File) => void;
    disabled?: boolean;
    placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
    onSend,
    onFileUpload,
    disabled = false,
    placeholder = "Type a message..."
}) => {
    const [message, setMessage] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim() && !disabled) {
            onSend(message.trim());
            setMessage('');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    // Auto-resize textarea
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, [message]);

    return (
        <form 
            onSubmit={handleSubmit}
            className="border-t bg-white p-4"
        >
            <div className="flex items-end gap-2">
                {onFileUpload && (
                    <button
                        type="button"
                        className="p-2 text-gray-500 hover:text-gray-700"
                        onClick={() => {
                            const input = document.createElement('input');
                            input.type = 'file';
                            input.accept = '.txt,.md,.doc,.docx';
                            input.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) onFileUpload(file);
                            };
                            input.click();
                        }}
                    >
                        <Paperclip className="h-5 w-5" />
                    </button>
                )}
                
                <textarea
                    ref={textareaRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={placeholder}
                    disabled={disabled}
                    className="flex-1 resize-none max-h-32 p-2 border rounded-lg
                             focus:outline-none focus:ring-2 focus:ring-blue-500
                             disabled:opacity-50"
                    rows={1}
                />
                
                <button
                    type="submit"
                    disabled={!message.trim() || disabled}
                    className="p-2 text-blue-500 hover:text-blue-700
                             disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Send className="h-5 w-5" />
                </button>
            </div>
        </form>
    );
}; 