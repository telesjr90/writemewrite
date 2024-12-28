import { useEffect, useRef, useState, useCallback } from 'react';
import { monitoring } from '../services/monitoring';

interface WebSocketOptions {
  url: string;
  reconnectAttempts?: number;
  reconnectInterval?: number;
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (error: Event) => void;
}

export function useWebSocket(options: WebSocketOptions) {
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const [readyState, setReadyState] = useState<number>(WebSocket.CONNECTING);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = options.reconnectAttempts || 5;
  const reconnectInterval = options.reconnectInterval || 3000;

  const connect = useCallback(() => {
    try {
      const ws = new WebSocket(options.url);
      wsRef.current = ws;

      ws.onopen = () => {
        setReadyState(WebSocket.OPEN);
        reconnectAttemptsRef.current = 0;
        options.onOpen?.();
        monitoring.logEvent('websocket_connected');
      };

      ws.onclose = () => {
        setReadyState(WebSocket.CLOSED);
        options.onClose?.();
        monitoring.logEvent('websocket_disconnected');

        // Attempt reconnection
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current += 1;
          setTimeout(connect, reconnectInterval);
        }
      };

      ws.onerror = (error) => {
        options.onError?.(error);
        monitoring.logError('websocket_error', { error });
      };

      ws.onmessage = (event) => {
        setLastMessage(event.data);
        monitoring.logEvent('websocket_message_received', {
          size: event.data.length
        });
      };
    } catch (error) {
      monitoring.logError('websocket_connection_error', { error });
    }
  }, [options, maxReconnectAttempts, reconnectInterval]);

  useEffect(() => {
    connect();
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const sendMessage = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const message = JSON.stringify(data);
      wsRef.current.send(message);
      monitoring.logEvent('websocket_message_sent', {
        size: message.length
      });
    }
  }, []);

  return {
    lastMessage,
    readyState,
    sendMessage
  };
} 