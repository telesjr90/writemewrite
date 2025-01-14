import { render } from '@testing-library/react';
import React from 'react';
import { CharacterProvider } from '../context/CharacterContext';
import { PlotProvider } from '../context/PlotContext';

const TestWrapper = ({ children }) => {
    return (
        <PlotProvider>
            <CharacterProvider>
                {children}
            </CharacterProvider>
        </PlotProvider>
    );
};

const customRender = (ui, options) => {
    return render(ui, { wrapper: TestWrapper, ...options });
};

export * from '@testing-library/react';
export { customRender as render };

