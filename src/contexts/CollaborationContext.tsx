import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { User, Comment, Version, CollaborationState } from '../types/collaboration';
import { useWebSocket } from '../hooks/useWebSocket';
import { useAuth } from './AuthContext';

type CollaborationAction =
  | { type: 'USER_JOINED'; payload: User }
  | { type: 'USER_LEFT'; payload: string }
  | { type: 'USER_STATUS_CHANGED'; payload: { userId: string; status: User['status'] } }
  | { type: 'ADD_COMMENT'; payload: Comment }
  | { type: 'UPDATE_COMMENT'; payload: Comment }
  | { type: 'DELETE_COMMENT'; payload: string }
  | { type: 'CREATE_VERSION'; payload: Version }
  | { type: 'SWITCH_VERSION'; payload: string }
  | { type: 'SET_PENDING_CHANGES'; payload: boolean };

const initialState: CollaborationState = {
  users: [],
  activeUsers: new Set(),
  comments: {},
  versions: {},
  currentVersion: null,
  pendingChanges: false
};

function collaborationReducer(
  state: CollaborationState,
  action: CollaborationAction
): CollaborationState {
  switch (action.type) {
    case 'USER_JOINED':
      return {
        ...state,
        users: [...state.users, action.payload],
        activeUsers: new Set(state.activeUsers).add(action.payload.id)
      };

    case 'USER_LEFT':
      return {
        ...state,
        activeUsers: new Set(
          Array.from(state.activeUsers).filter(id => id !== action.payload)
        )
      };

    case 'USER_STATUS_CHANGED':
      return {
        ...state,
        users: state.users.map(user =>
          user.id === action.payload.userId
            ? { ...user, status: action.payload.status }
            : user
        )
      };

    case 'ADD_COMMENT':
      const analysisId = action.payload.analysisId;
      return {
        ...state,
        comments: {
          ...state.comments,
          [analysisId]: [...(state.comments[analysisId] || []), action.payload]
        }
      };

    // ... other cases

    default:
      return state;
  }
}

interface CollaborationContextValue {
  state: CollaborationState;
  addComment: (comment: Omit<Comment, 'id' | 'timestamp'>) => void;
  updateComment: (comment: Comment) => void;
  deleteComment: (commentId: string) => void;
  createVersion: (version: Omit<Version, 'id' | 'timestamp'>) => void;
  switchVersion: (versionId: string) => void;
}

const CollaborationContext = createContext<CollaborationContextValue | undefined>(
  undefined
);

export function CollaborationProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(collaborationReducer, initialState);
  const { user } = useAuth();
  const { sendMessage, lastMessage } = useWebSocket();

  useEffect(() => {
    if (lastMessage) {
      const data = JSON.parse(lastMessage);
      dispatch(data);
    }
  }, [lastMessage]);

  const value = {
    state,
    addComment: (comment) => {
      const fullComment = {
        ...comment,
        id: crypto.randomUUID(),
        timestamp: new Date(),
        userId: user.id
      };
      dispatch({ type: 'ADD_COMMENT', payload: fullComment });
      sendMessage({
        type: 'ADD_COMMENT',
        payload: fullComment
      });
    },
    // ... other methods
  };

  return (
    <CollaborationContext.Provider value={value}>
      {children}
    </CollaborationContext.Provider>
  );
}

export function useCollaboration() {
  const context = useContext(CollaborationContext);
  if (context === undefined) {
    throw new Error('useCollaboration must be used within a CollaborationProvider');
  }
  return context;
} 