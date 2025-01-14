import { renderHook, act } from '@testing-library/react-hooks';
import { useAnalysisWebSocket } from '../useAnalysisWebSocket';
import { monitoring } from '../../services/monitoring';
import { logger } from '../../logging/config';

// Mock dependencies
jest.mock('../../services/monitoring');
jest.mock('../../logging/config');
jest.mock('../useWebSocket', () => ({
  useWebSocket: jest.fn().mockReturnValue({
    lastMessage: null,
    readyState: WebSocket.CONNECTING,
    sendMessage: jest.fn()
  })
}));

describe('useAnalysisWebSocket', () => {
  const mockUrl = 'ws://test-url';
  const mockCharacterUpdate = jest.fn();
  const mockRelationshipUpdate = jest.fn();
  const mockEventUpdate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() =>
      useAnalysisWebSocket({
        url: mockUrl,
        onCharacterUpdate: mockCharacterUpdate,
        onRelationshipUpdate: mockRelationshipUpdate,
        onEventUpdate: mockEventUpdate
      })
    );

    expect(result.current.isConnected).toBe(false);
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.error).toBeNull();
    expect(typeof result.current.requestAnalysis).toBe('function');
  });

  it('should handle character updates', () => {
    const mockCharacters = [{ id: '1', name: 'Test Character' }];
    const mockMessage = JSON.stringify({
      type: 'character',
      data: {
        characters: mockCharacters,
        timestamp: Date.now()
      }
    });

    const { result } = renderHook(() =>
      useAnalysisWebSocket({
        url: mockUrl,
        onCharacterUpdate: mockCharacterUpdate
      })
    );

    act(() => {
      // Simulate receiving a message
      result.current.handleMessage(mockMessage);
    });

    expect(mockCharacterUpdate).toHaveBeenCalledWith(mockCharacters);
    expect(monitoring.logEvent).toHaveBeenCalledWith('analysis_character_update', {
      count: mockCharacters.length
    });
  });

  it('should handle relationship updates', () => {
    const mockRelationships = [{ id: '1', sourceId: '1', targetId: '2' }];
    const mockMessage = JSON.stringify({
      type: 'relationship',
      data: {
        relationships: mockRelationships,
        timestamp: Date.now()
      }
    });

    const { result } = renderHook(() =>
      useAnalysisWebSocket({
        url: mockUrl,
        onRelationshipUpdate: mockRelationshipUpdate
      })
    );

    act(() => {
      result.current.handleMessage(mockMessage);
    });

    expect(mockRelationshipUpdate).toHaveBeenCalledWith(mockRelationships);
    expect(monitoring.logEvent).toHaveBeenCalledWith('analysis_relationship_update', {
      count: mockRelationships.length
    });
  });

  it('should handle event updates', () => {
    const mockEvents = [{ id: '1', type: 'test', timestamp: Date.now() }];
    const mockMessage = JSON.stringify({
      type: 'event',
      data: {
        events: mockEvents,
        timestamp: Date.now()
      }
    });

    const { result } = renderHook(() =>
      useAnalysisWebSocket({
        url: mockUrl,
        onEventUpdate: mockEventUpdate
      })
    );

    act(() => {
      result.current.handleMessage(mockMessage);
    });

    expect(mockEventUpdate).toHaveBeenCalledWith(mockEvents);
    expect(monitoring.logEvent).toHaveBeenCalledWith('analysis_event_update', {
      count: mockEvents.length
    });
  });

  it('should handle invalid messages', () => {
    const invalidMessage = 'invalid json';

    const { result } = renderHook(() =>
      useAnalysisWebSocket({
        url: mockUrl
      })
    );

    act(() => {
      result.current.handleMessage(invalidMessage);
    });

    expect(logger.error).toHaveBeenCalledWith('Error processing analysis update', expect.any(Object));
    expect(result.current.error).not.toBeNull();
  });

  it('should handle unknown update types', () => {
    const mockMessage = JSON.stringify({
      type: 'unknown',
      data: {
        timestamp: Date.now()
      }
    });

    const { result } = renderHook(() =>
      useAnalysisWebSocket({
        url: mockUrl
      })
    );

    act(() => {
      result.current.handleMessage(mockMessage);
    });

    expect(logger.warn).toHaveBeenCalledWith('Unknown analysis update type', { type: 'unknown' });
  });

  it('should request analysis when connected', () => {
    const mockText = 'test text';
    const mockSendMessage = jest.fn();

    jest.mock('../useWebSocket', () => ({
      useWebSocket: jest.fn().mockReturnValue({
        lastMessage: null,
        readyState: WebSocket.OPEN,
        sendMessage: mockSendMessage
      })
    }));

    const { result } = renderHook(() =>
      useAnalysisWebSocket({
        url: mockUrl
      })
    );

    act(() => {
      result.current.requestAnalysis(mockText);
    });

    expect(mockSendMessage).toHaveBeenCalledWith({
      type: 'ANALYSIS_REQUEST',
      payload: { text: mockText }
    });
    expect(monitoring.logEvent).toHaveBeenCalledWith('analysis_request_sent', {
      textLength: mockText.length
    });
  });

  it('should handle request analysis when disconnected', () => {
    const mockText = 'test text';
    const { result } = renderHook(() =>
      useAnalysisWebSocket({
        url: mockUrl
      })
    );

    act(() => {
      result.current.requestAnalysis(mockText);
    });

    expect(result.current.error).toEqual(new Error('WebSocket is not connected'));
  });
}); 