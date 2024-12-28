import { configureStore } from '@reduxjs/toolkit';
import analysisReducer from './features/analysisSlice';

export const store = configureStore({
  reducer: {
    analysis: analysisReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 