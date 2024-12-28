import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { ReactNode } from 'react';

export function renderWithProviders(ui: ReactNode) {
  return render(
    <BrowserRouter>
      {ui}
    </BrowserRouter>
  );
}

export function mockConsoleError() {
  const originalError = console.error;
  beforeAll(() => {
    console.error = vi.fn();
  });
  
  afterAll(() => {
    console.error = originalError;
  });
}

export function mockConsoleWarn() {
  const originalWarn = console.warn;
  beforeAll(() => {
    console.warn = vi.fn();
  });
  
  afterAll(() => {
    console.warn = originalWarn;
  });
}

export function mockWindowFunctions() {
  beforeAll(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    Object.defineProperty(window, 'IntersectionObserver', {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      })),
    });

    Object.defineProperty(window, 'ResizeObserver', {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn(),
      })),
    });
  });
}

export function mockFetch() {
  beforeAll(() => {
    global.fetch = vi.fn();
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });
}

export function mockPerformance() {
  beforeAll(() => {
    Object.defineProperty(performance, 'memory', {
      value: {
        usedJSHeapSize: 0,
        totalJSHeapSize: 0,
        jsHeapSizeLimit: 0
      },
      configurable: true,
      enumerable: true,
      writable: true
    });
  });
} 