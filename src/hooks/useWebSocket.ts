import { useCallback, useEffect, useState } from 'react';
import { throughlineAnalysisService } from '../services/throughlineAnalysis';
import { AnalysisUpdate } from '../types/throughline';

interface WebSocketOptions<T> {
  onMessage?: (data: T) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
}

export function useWebSocket<T = AnalysisUpdate>(
  url: string,
  options: WebSocketOptions<T> = {}
) {
  const [connected, setConnected] = useState(false);
  const { onMessage, onConnect, onDisconnect, onError } = options;

  useEffect(() => {
    const messageHandler = (update: AnalysisUpdate) => {
      onMessage?.(update as unknown as T);
    };

    throughlineAnalysisService.addListener(messageHandler);

    throughlineAnalysisService
      .connect(url)
      .then(() => {
        setConnected(true);
        onConnect?.();
      })
      .catch(error => {
        onError?.(error);
      });

    return () => {
      throughlineAnalysisService.removeListener(messageHandler);
      throughlineAnalysisService.disconnect();
      setConnected(false);
      onDisconnect?.();
    };
  }, [url, onMessage, onConnect, onDisconnect, onError]);

  const sendMessage = useCallback((data: T) => {
    throughlineAnalysisService.sendUpdate(data as unknown as AnalysisUpdate);
  }, []);

  return {
    connected,
    sendMessage,
  };
}
