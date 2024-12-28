/// <reference types="react" />

declare module 'react' {
  // Core React types
  export type FC<P = {}> = import('react').FC<P>;
  export type ReactElement = import('react').ReactElement;
  export type ReactNode = import('react').ReactNode;
  export type Component<P = {}, S = {}> = import('react').Component<P, S>;
  export type ChangeEvent<T> = import('react').ChangeEvent<T>;

  // Hooks
  export const useState: typeof import('react').useState;
  export const useEffect: typeof import('react').useEffect;
  export const useCallback: typeof import('react').useCallback;
  export const useRef: typeof import('react').useRef;
  export const createContext: typeof import('react').createContext;
  export const useContext: typeof import('react').useContext;
  export const useReducer: typeof import('react').useReducer;
  export const useMemo: typeof import('react').useMemo;
  export const useLayoutEffect: typeof import('react').useLayoutEffect;

  // Add missing React types
  export interface ErrorInfo {
    componentStack: string;
  }
}

declare module '@testing-library/react' {
  export const render: typeof import('@testing-library/react').render;
  export const screen: typeof import('@testing-library/react').screen;
  export const fireEvent: typeof import('@testing-library/react').fireEvent;
} 