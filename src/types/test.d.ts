import '@testing-library/jest-dom';
import { within } from '@testing-library/dom';

declare global {
  const within: typeof within;
  
  namespace jest {
    interface Matchers<R> {
      toHaveTextContent: (expected: string | RegExp) => R;
      toBeInTheDocument: () => R;
      toBeVisible: () => R;
      toHaveClass: (className: string) => R;
      toHaveAttribute: (attr: string, value?: string) => R;
    }
  }

  interface Window {
    ResizeObserver: typeof ResizeObserver;
    IntersectionObserver: typeof IntersectionObserver;
    matchMedia: (query: string) => MediaQueryList;
  }
}

export {}; 