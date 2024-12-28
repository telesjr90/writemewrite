import React from 'react';
import { ChatMessage } from '../../types/chat';
import { cn } from '../../utils/styles';

interface MessageProps {
    message: ChatMessage;
    onConfirm?: (confirmed: boolean) => void;
    onSuggestionSelect?: (suggestion: string) => void;
}

export const Message: React.FC<MessageProps> = ({
    message,
    onConfirm,
    onSuggestionSelect
}) => {
    const isSystem = message.sender === 'system';
    
    return (
        <div
            className={cn(
                'flex w-full mb-4',
                isSystem ? 'justify-start' : 'justify-end'
            )}
        >
            <div
                className={cn(
                    'max-w-[80%] rounded-lg p-4',
                    isSystem 
                        ? 'bg-white border border-gray-200' 
                        : 'bg-blue-500 text-white',
                    message.status === 'pending' && 'opacity-70'
                )}
            >
                {typeof message.content === 'string' ? (
                    <p className="text-sm">{message.content}</p>
                ) : (
                    <AnalysisContent 
                        analysis={message.content} 
                        onConfirm={onConfirm}
                    />
                )}
                
                {message.metadata?.suggestions && (
                    <div className="mt-2 flex flex-wrap gap-2">
                        {message.metadata.suggestions.map((suggestion, index) => (
                            <button
                                key={index}
                                onClick={() => onSuggestionSelect?.(suggestion)}
                                className="text-xs bg-opacity-20 bg-white px-2 py-1 rounded-full
                                         hover:bg-opacity-30 transition-colors"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                )}
                
                <div className="mt-1 text-xs opacity-50">
                    {new Date(message.timestamp).toLocaleTimeString()}
                </div>
            </div>
        </div>
    );
}; 