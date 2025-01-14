
export const createMockComponent = (displayName: string) => {
  const MockComponent = ({ children, ...props }: any) => (
    <div data-testid={`mock-${displayName.toLowerCase()}`} {...props}>
      {children}
    </div>
  );
  MockComponent.displayName = displayName;
  return MockComponent;
};

export const mockComponent = (path: string, displayName: string) => {
  const mockComp = createMockComponent(displayName);
  jest.mock(path, () => mockComp);
  return mockComp;
};

export const createTestId = (base: string, suffix?: string) => {
  return suffix ? `${base}-${suffix}` : base;
};

export const mockResizeObserver = () => {
  const mock = jest.fn();
  window.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
  return mock;
};

export const mockIntersectionObserver = () => {
  const mock = jest.fn();
  window.IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
    root: null,
    rootMargin: '',
    thresholds: [],
  }));
  return mock;
};
