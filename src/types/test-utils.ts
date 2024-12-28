import { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { CharacterProvider } from '../contexts/CharacterContext';
import { PlotProvider } from '../contexts/PlotContext';
import type { CustomRenderOptions, TestWrapperProps, CustomRenderResult } from './test-types';

const TestWrapper = ({ children }: TestWrapperProps): ReactElement => {
  return (
    <CharacterProvider>
      <PlotProvider>
        {children}
      </PlotProvider>
    </CharacterProvider>
  );
};

export const customRender = (
  ui: ReactElement,
  options?: CustomRenderOptions
): CustomRenderResult => {
  return render(ui, { wrapper: TestWrapper, ...options });
};

// Re-export everything
export * from '@testing-library/react';
export { customRender as render }; 