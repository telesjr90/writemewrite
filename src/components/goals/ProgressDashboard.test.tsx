import { useMetrics } from '../../hooks/useMetrics';
import { render, screen } from '../../test-utils';
import { ProgressDashboard } from './ProgressDashboard';

// Mock the useMetrics hook
jest.mock('../../hooks/useMetrics', () => ({
  useMetrics: jest.fn(),
}));

// Mock the recharts library
jest.mock('recharts', () => ({
  Line: () => null,
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

// Mock the date picker components
jest.mock('@mui/x-date-pickers/TimePicker', () => ({
  TimePicker: ({ value, onChange }: any) => (
    <input
      type="time"
      value={value.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })}
      onChange={e => {
        const [hours, minutes] = e.target.value.split(':');
        const newDate = new Date(value);
        newDate.setHours(parseInt(hours, 10));
        newDate.setMinutes(parseInt(minutes, 10));
        onChange(newDate);
      }}
    />
  ),
}));

describe('ProgressDashboard', () => {
  const mockMetrics = {
    dailyWordCount: { target: 1000, current: 500 },
    writingTime: { target: 60, current: 30 },
    weeklyGoals: { total: 5, completed: 2 },
  };

  beforeEach(() => {
    (useMetrics as jest.Mock).mockReturnValue({
      metrics: mockMetrics,
      updateWordCount: jest.fn(),
      updateWritingTime: jest.fn(),
      completeWeeklyGoal: jest.fn(),
      setTargets: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders all progress tracking components', () => {
    render(<ProgressDashboard />);

    // Check for main component titles
    expect(screen.getByText('Writing Session')).toBeInTheDocument();
    expect(screen.getByText("Today's Progress")).toBeInTheDocument();
    expect(screen.getByText('Weekly Goals')).toBeInTheDocument();
    expect(screen.getByText('Achievements')).toBeInTheDocument();
    expect(screen.getByText('Writing Reminders')).toBeInTheDocument();
    expect(screen.getByText('Writing History')).toBeInTheDocument();
    expect(screen.getByText('Writing Goals')).toBeInTheDocument();
  });

  it('displays metrics data correctly', () => {
    render(<ProgressDashboard />);

    // Check for metrics values
    expect(screen.getByText('500 / 1000')).toBeInTheDocument();
    expect(screen.getByText('30 / 60')).toBeInTheDocument();
    expect(screen.getByText('2 / 5')).toBeInTheDocument();
  });

  it('renders charts and visualizations', () => {
    render(<ProgressDashboard />);

    // Check for chart containers
    const chartContainers = screen.getAllByTestId('responsive-container');
    expect(chartContainers.length).toBeGreaterThan(0);
  });

  it('maintains responsive layout', () => {
    render(<ProgressDashboard />);

    // Check for grid layout
    const gridItems = document.querySelectorAll('.MuiGrid-item');
    expect(gridItems.length).toBeGreaterThan(0);
  });
});
