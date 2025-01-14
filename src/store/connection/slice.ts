import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface ConnectionState {
  status: ConnectionStatus;
  error: Error | null;
  lastConnected: number | null;
  retryCount: number;
  isReconnecting: boolean;
}

const initialState: ConnectionState = {
  status: 'disconnected',
  error: null,
  lastConnected: null,
  retryCount: 0,
  isReconnecting: false,
};

const connectionSlice = createSlice({
  name: 'connection',
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<ConnectionStatus>) => {
      state.status = action.payload;
      if (action.payload === 'connected') {
        state.lastConnected = Date.now();
        state.error = null;
        state.retryCount = 0;
        state.isReconnecting = false;
      }
    },
    setError: (state, action: PayloadAction<Error | null>) => {
      state.error = action.payload;
      if (action.payload) {
        state.status = 'disconnected';
      }
    },
    incrementRetry: (state) => {
      state.retryCount += 1;
    },
    setReconnecting: (state, action: PayloadAction<boolean>) => {
      state.isReconnecting = action.payload;
      if (action.payload) {
        state.status = 'reconnecting';
      }
    },
    resetConnection: (state) => {
      state.status = 'disconnected';
      state.error = null;
      state.retryCount = 0;
      state.isReconnecting = false;
    },
  },
});

export const {
  setStatus,
  setError,
  incrementRetry,
  setReconnecting,
  resetConnection,
} = connectionSlice.actions;

export default connectionSlice.reducer; 