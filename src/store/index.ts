import { atom } from 'recoil';

// Re-export all atoms
export * from './atoms';
// Re-export all effects
export * from './effects';
// Re-export all hooks
export * from './hooks';
// Re-export all selectors
export * from './selectors';

// Global state persistence key
export const RECOIL_STATE_KEY = 'project-bolt-state';

// Global state version for migrations
export const STATE_VERSION = 1;

// Debug mode atom
export const debugModeState = atom<boolean>({
  key: 'debugMode',
  default: process.env.NODE_ENV === 'development',
});
