import { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { CollaborationSession, CollaborationUser, CollaborationUpdate } from '../types/collaboration';

export const useCollaboration = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [session, setSession] = useState<CollaborationSession | null>(null);
  const [users, setUsers] = useState<CollaborationUser[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);

  useEffect(() => {
    const newSocket = io(process.env.COLLABORATION_SERVER_URL || '');
    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const sendUpdate = useCallback((update: CollaborationUpdate) => {
    if (!socket) return;
    socket.emit('update', update);
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    socket.on('userJoined', (user: CollaborationUser) => {
      setUsers(prev => [...prev, user]);
    });

    socket.on('userLeft', (userId: string) => {
      setUsers(prev => prev.filter(u => u.id !== userId));
    });

    socket.on('update', (update: CollaborationUpdate) => {
      switch (update.type) {
        case 'cursor':
          setUsers(prev => prev.map(u => 
            u.id === update.userId 
              ? { ...u, cursor: update.data }
              : u
          ));
          break;
        case 'comment':
          setComments(prev => [...prev, update.data]);
          break;
        case 'suggestion':
          setSuggestions(prev => [...prev, update.data]);
          break;
      }
    });
  }, [socket]);

  return {
    session,
    users,
    sendUpdate,
    cursor,
    setCursor,
    comments,
    addComment: (comment: any) => {
      setComments(prev => [...prev, comment]);
      sendUpdate({
        type: 'comment',
        userId: session?.users[0].id || '',
        timestamp: new Date(),
        data: comment
      });
    },
    suggestions,
    addSuggestion: (suggestion: any) => {
      setSuggestions(prev => [...prev, suggestion]);
      sendUpdate({
        type: 'suggestion',
        userId: session?.users[0].id || '',
        timestamp: new Date(),
        data: suggestion
      });
    }
  };
}; 