import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Character, Story, TestContext } from '../../types';

interface AllProvidersProps {
    children: React.ReactNode;
}

const AllProviders: React.FC<AllProvidersProps> = ({ children }) => {
    return (
        <div data-testid="test-wrapper">
            {children}
        </div>
    );
};

const customRender = (
    ui: React.ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>
) => ({
    user: userEvent.setup(),
    ...render(ui, { wrapper: AllProviders, ...options })
});

// Test data generators
const generateTestId = (...parts: string[]): string => parts.join('-');

const createTestStory = (id: string = 'test-story'): Story => ({
    id,
    title: `Test Story ${id}`,
    content: 'Test story content',
    characters: [],
    plotPoints: [],
    themes: [],
    metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: '1.0.0'
    }
});

const createTestContext = (overrides: Partial<TestContext> = {}): TestContext => ({
    userId: 'test-user',
    sessionId: 'test-session',
    permissions: ['read', 'write'],
    settings: {
        theme: 'light',
        language: 'en',
        notifications: true
    },
    ...overrides
});

export * from '@testing-library/react';
export { customRender as render, generateTestId, createTestStory, createTestContext }; 