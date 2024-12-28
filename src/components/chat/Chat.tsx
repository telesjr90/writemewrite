import React, { useRef, useEffect } from 'react';
import { useChat } from '../../contexts/ChatContext';
import { Message } from './Message';
import { ChatInput } from './ChatInput';
import { v4 as uuidv4 } from 'uuid';
import type { ChatMessage } from '../../types/chat';

export const Chat: React.FC = () => {
    const { 
        messages, 
        addMessage, 
        updateMessage,
        isProcessing 
    } = useChat();
    
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = (content: string) => {
        const message: ChatMessage = {
            id: uuidv4(),
            type: 'text',
            content,
            timestamp: new Date(),
            sender: 'user',
            status: 'sent'
        };
        
        addMessage(message);
    };

    const handleFileUpload = async (file: File) => {
        const message: ChatMessage = {
            id: uuidv4(),
            type: 'text',
            content: `Uploading file: ${file.name}...`,
            timestamp: new Date(),
            sender: 'user',
            status: 'pending'
        };
        
        addMessage(message);
        
        try {
            const text = await file.text();
            updateMessage(message.id, {
                content: text,
                status: 'sent'
            });
        } catch (error) {
            updateMessage(message.id, {
                content: `Failed to upload file: ${error.message}`,
                status: 'error'
            });
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-4">
                {messages.map((message) => (
                    <Message
                        key={message.id}
                        message={message}
                        onConfirm={(confirmed) => {
                            // Handle confirmation
                        }}
                        onSuggestionSelect={(suggestion) => {
                            // Handle suggestion selection
                        }}
                    />
                ))}
                <div ref={messagesEndRef} />
            </div>
            
            <ChatInput
                onSend={handleSend}
                onFileUpload={handleFileUpload}
                disabled={isProcessing}
            />
        </div>
    );
}; 