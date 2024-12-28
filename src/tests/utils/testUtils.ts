import { render as rtlRender } from '@testing-library/react';
import type { RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';
import { vi, type MockedFunction } from 'vitest';

/**
 * Custom render function that includes common providers and utilities
 */
export function render(
    ui: ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>
) {
    return rtlRender(ui, { ...options });
}

/**
 * Creates a mock function with TypeScript support
 */
export function createMockFn<T extends (...args: any[]) => any>() {
    return vi.fn() as unknown as MockedFunction<T>;
}

/**
 * Waits for all pending promises to resolve
 */
export const waitForPromises = () => new Promise(resolve => setImmediate(resolve));

/**
 * Creates a mock response object
 */
export function createMockResponse<T>(data: T, status = 200): Response {
    return {
        ok: status >= 200 && status < 300,
        status,
        json: async () => data,
        text: async () => JSON.stringify(data),
        headers: new Headers(),
        statusText: status === 200 ? 'OK' : 'Error',
        type: 'basic',
        url: 'http://localhost',
        redirected: false,
        body: null,
        bodyUsed: false,
        clone: () => createMockResponse(data, status),
        arrayBuffer: async () => new ArrayBuffer(0),
        blob: async () => new Blob(),
        formData: async () => new FormData(),
    };
}

/**
 * Creates a mock error response
 */
export function createMockErrorResponse(status = 500, message = 'Internal Server Error'): Response {
    return createMockResponse({ error: message }, status);
}

/**
 * Type-safe mock component props
 */
export function mockComponentProps<T extends object>(
    overrides?: Partial<T>
): T & { [K in keyof T]: T[K] } {
    return {
        ...overrides,
    } as T & { [K in keyof T]: T[K] };
}

/**
 * Creates a mock event object
 */
export function createMockEvent(type = 'click', overrides = {}): Partial<Event> {
    return {
        type,
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
        ...overrides,
    };
}

/**
 * Creates a mock keyboard event
 */
export function createMockKeyboardEvent(
    key: string,
    overrides = {}
): Partial<KeyboardEvent> {
    return {
        ...createMockEvent('keydown'),
        key,
        ...overrides,
    };
}

/**
 * Simulates a delay in tests
 */
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms)); 