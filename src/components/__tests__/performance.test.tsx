import { render } from '@testing-library/react';
import { StatusBar } from '../StatusBar/StatusBar';
import { TopBar } from '../TopBar/TopBar';

describe('Component Performance', () => {
  it('TopBar renders without unnecessary updates', () => {
    const { rerender } = render(
      <TopBar
        projectTitle="Test"
        onSave={jest.fn()}
        onSettings={jest.fn()}
        onMenuToggle={jest.fn()}
      />
    );

    const startTime = performance.now();

    // Trigger 100 rerenders
    for (let i = 0; i < 100; i++) {
      rerender(
        <TopBar
          projectTitle="Test"
          onSave={jest.fn()}
          onSettings={jest.fn()}
          onMenuToggle={jest.fn()}
        />
      );
    }

    const endTime = performance.now();
    const averageRenderTime = (endTime - startTime) / 100;

    expect(averageRenderTime).toBeLessThan(1); // Less than 1ms per render
  });

  it('StatusBar updates efficiently with new props', () => {
    const { rerender } = render(
      <StatusBar
        wordCount={100}
        targetWordCount={1000}
        savingStatus="saved"
        analysisStatus="complete"
      />
    );

    const startTime = performance.now();

    // Update props 100 times
    for (let i = 0; i < 100; i++) {
      rerender(
        <StatusBar
          wordCount={100 + i}
          targetWordCount={1000}
          savingStatus="saved"
          analysisStatus="complete"
        />
      );
    }

    const endTime = performance.now();
    const averageUpdateTime = (endTime - startTime) / 100;

    expect(averageUpdateTime).toBeLessThan(1); // Less than 1ms per update
  });
});
