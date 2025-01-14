import { act, render, screen } from '@testing-library/react';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { MainLayout } from '../MainLayout';

// Mock the useMediaQuery hook
jest.mock('../../../hooks/useMediaQuery');
const mockUseMediaQuery = useMediaQuery as jest.MockedFunction<typeof useMediaQuery>;

describe('MainLayout', () => {
  const mockLeftPanel = <div>Left Panel</div>;
  const mockRightPanel = <div>Right Panel</div>;
  const mockContent = <div>Main Content</div>;
  const mockOnLayoutChange = jest.fn();

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
    // Default to desktop view
    mockUseMediaQuery.mockReturnValue(false);
  });

  it('renders all panels on desktop view', () => {
    render(
      <MainLayout
        leftPanel={mockLeftPanel}
        rightPanel={mockRightPanel}
        onLayoutChange={mockOnLayoutChange}
      >
        {mockContent}
      </MainLayout>
    );

    expect(screen.getByText('Left Panel')).toBeInTheDocument();
    expect(screen.getByText('Right Panel')).toBeInTheDocument();
    expect(screen.getByText('Main Content')).toBeInTheDocument();
    expect(mockOnLayoutChange).toHaveBeenCalledWith({
      leftVisible: true,
      rightVisible: true
    });
  });

  it('hides right panel on tablet view', () => {
    // Mock tablet breakpoint
    mockUseMediaQuery
      .mockReturnValueOnce(false)  // isMobile
      .mockReturnValueOnce(true);  // isTablet

    render(
      <MainLayout
        leftPanel={mockLeftPanel}
        rightPanel={mockRightPanel}
        onLayoutChange={mockOnLayoutChange}
      >
        {mockContent}
      </MainLayout>
    );

    expect(screen.getByText('Left Panel')).toBeInTheDocument();
    expect(screen.queryByText('Right Panel')).not.toBeVisible();
    expect(screen.getByText('Main Content')).toBeInTheDocument();
    expect(mockOnLayoutChange).toHaveBeenCalledWith({
      leftVisible: true,
      rightVisible: false
    });
  });

  it('hides both panels on mobile view', () => {
    // Mock mobile breakpoint
    mockUseMediaQuery
      .mockReturnValueOnce(true)   // isMobile
      .mockReturnValueOnce(true);  // isTablet

    render(
      <MainLayout
        leftPanel={mockLeftPanel}
        rightPanel={mockRightPanel}
        onLayoutChange={mockOnLayoutChange}
      >
        {mockContent}
      </MainLayout>
    );

    expect(screen.queryByText('Left Panel')).not.toBeVisible();
    expect(screen.queryByText('Right Panel')).not.toBeVisible();
    expect(screen.getByText('Main Content')).toBeInTheDocument();
    expect(mockOnLayoutChange).toHaveBeenCalledWith({
      leftVisible: false,
      rightVisible: false
    });
  });

  it('applies custom panel widths', () => {
    render(
      <MainLayout
        leftPanel={mockLeftPanel}
        rightPanel={mockRightPanel}
        leftPanelWidth={300}
        rightPanelWidth={400}
      >
        {mockContent}
      </MainLayout>
    );

    const leftPanel = screen.getByText('Left Panel').parentElement;
    const rightPanel = screen.getByText('Right Panel').parentElement;

    expect(leftPanel).toHaveStyle({ width: '300px' });
    expect(rightPanel).toHaveStyle({ width: '400px' });
  });

  it('applies custom className', () => {
    render(
      <MainLayout
        className="custom-layout"
        leftPanel={mockLeftPanel}
        rightPanel={mockRightPanel}
      >
        {mockContent}
      </MainLayout>
    );

    const container = screen.getByRole('main');
    expect(container).toHaveClass('custom-layout');
  });

  it('has proper ARIA attributes', () => {
    render(
      <MainLayout
        leftPanel={mockLeftPanel}
        rightPanel={mockRightPanel}
      >
        {mockContent}
      </MainLayout>
    );

    expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Main application layout');
    expect(screen.getAllByRole('complementary')).toHaveLength(2);
    expect(screen.getAllByRole('complementary')[0]).toHaveAttribute('aria-label', 'Left sidebar');
    expect(screen.getAllByRole('complementary')[1]).toHaveAttribute('aria-label', 'Right sidebar');
  });

  it('updates layout when media queries change', () => {
    const { rerender } = render(
      <MainLayout
        leftPanel={mockLeftPanel}
        rightPanel={mockRightPanel}
        onLayoutChange={mockOnLayoutChange}
      >
        {mockContent}
      </MainLayout>
    );

    // Initial desktop view
    expect(mockOnLayoutChange).toHaveBeenLastCalledWith({
      leftVisible: true,
      rightVisible: true
    });

    // Change to tablet view
    act(() => {
      mockUseMediaQuery
        .mockReturnValueOnce(false)  // isMobile
        .mockReturnValueOnce(true);  // isTablet

      // Trigger a re-render
      rerender(
        <MainLayout
          leftPanel={mockLeftPanel}
          rightPanel={mockRightPanel}
          onLayoutChange={mockOnLayoutChange}
        >
          {mockContent}
        </MainLayout>
      );
    });

    expect(mockOnLayoutChange).toHaveBeenLastCalledWith({
      leftVisible: true,
      rightVisible: false
    });

    // Change to mobile view
    act(() => {
      mockUseMediaQuery
        .mockReturnValueOnce(true)   // isMobile
        .mockReturnValueOnce(true);  // isTablet

      // Trigger a re-render
      rerender(
        <MainLayout
          leftPanel={mockLeftPanel}
          rightPanel={mockRightPanel}
          onLayoutChange={mockOnLayoutChange}
        >
          {mockContent}
        </MainLayout>
      );
    });

    expect(mockOnLayoutChange).toHaveBeenLastCalledWith({
      leftVisible: false,
      rightVisible: false
    });
  });
});
