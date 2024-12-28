import '@testing-library/jest-dom';
import { within } from '@testing-library/dom';

declare global {
  const within: typeof within;
  
  namespace jest {
    interface Matchers<R> {
      toBeInTheDocument(): R;
      toHaveTextContent(text: string): R;
      toHaveClass(className: string): R;
      toBeVisible(): R;
      toHaveStyle(style: Record<string, any>): R;
      toBeValidBeliefSystem(): R;
      toHaveValidCharacterStructure(): R;
      toHaveValidThemeStructure(): R;
      toHaveValidPlotStructure(): R;
      toHaveValidAnalysisResult(): R;
    }
  }

  interface Window {
    ResizeObserver: typeof ResizeObserver;
    IntersectionObserver: typeof IntersectionObserver;
    matchMedia: (query: string) => MediaQueryList;
  }
}

export {}; 