import React from 'react';
import { render as rtlRender, RenderOptions } from '@testing-library/react';
import { renderHook } from '@testing-library/react-hooks';
import { AnalysisProvider } from '../contexts/AnalysisContext';
import type { BeliefSystemStructure } from '../types/beliefSystem';

interface WrapperProps {
    children: React.ReactNode;
}

const Wrapper = ({ children }: WrapperProps): JSX.Element => (
    <AnalysisProvider>
        {children}
    </AnalysisProvider>
);

function customRender(
    ui: React.ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>
) {
    return rtlRender(ui, { wrapper: Wrapper, ...options });
}

export * from '@testing-library/react';
export { customRender as render, renderHook }; 