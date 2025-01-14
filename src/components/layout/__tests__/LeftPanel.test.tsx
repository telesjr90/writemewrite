import { vi } from 'vitest';
import { fireEvent, render, screen, within } from '../../../test-utils';
import { LeftPanel } from '../LeftPanel';

describe('LeftPanel', () => {
  const mockGoals = {
    dailyWordCount: {
      current: 500,
      target: 1000,
    },
    chapterProgress: {
      current: 3,
      total: 10,
    },
    writingTime: {
      minutes: 120,
      target: 240,
    },
    weeklyGoals: {
      completed: 2,
      total: 5,
    },
  };

  const mockQuickAccess = [
    {
      id: '1',
      title: 'Chapter 1',
      type: 'chapter' as const,
      lastAccessed: new Date('2024-01-01'),
    },
    {
      id: '2',
      title: 'Character Profile',
      type: 'character' as const,
      lastAccessed: new Date('2024-01-02'),
    },
  ];

  const mockOnQuickAccessItemClick = vi.fn();

  beforeEach(() => {
    mockOnQuickAccessItemClick.mockClear();
  });

  const renderLeftPanel = (props = {}) => {
    return render(
      <LeftPanel
        goals={mockGoals}
        quickAccess={mockQuickAccess}
        onQuickAccessItemClick={mockOnQuickAccessItemClick}
        {...props}
      />
    );
  };

  it('renders without crashing', () => {
    renderLeftPanel();
    expect(screen.getByText('Progress')).toBeInTheDocument();
    expect(screen.getByText('Quick Access')).toBeInTheDocument();
  });

  it('displays goal metrics correctly', () => {
    renderLeftPanel();
    expect(screen.getByText('500 / 1000')).toBeInTheDocument();
    expect(screen.getByText('3 / 10')).toBeInTheDocument();
    expect(screen.getByText('Writing Time: 2h 0m')).toBeInTheDocument();
    expect(screen.getByText('Weekly Goals: 2/5')).toBeInTheDocument();
  });

  it('displays quick access items', () => {
    renderLeftPanel();
    expect(screen.getByText('Chapter 1')).toBeInTheDocument();
    expect(screen.getByText('Character Profile')).toBeInTheDocument();
  });

  it('handles quick access item clicks', () => {
    renderLeftPanel();
    fireEvent.click(screen.getByText('Chapter 1'));
    expect(mockOnQuickAccessItemClick).toHaveBeenCalledWith(mockQuickAccess[0]);
  });

  it('displays progress bars with correct colors', () => {
    renderLeftPanel();
    const dailyWordCountProgress = screen.getByRole('progressbar', {
      name: /daily word count/i,
    });
    const chapterProgress = screen.getByRole('progressbar', {
      name: /chapter progress/i,
    });

    expect(dailyWordCountProgress).toHaveClass(
      'MuiLinearProgress-colorWarning'
    );
    expect(chapterProgress).toHaveClass('MuiLinearProgress-colorWarning');
  });

  it('handles empty quick access list', () => {
    renderLeftPanel({ quickAccess: [] });
    const list = screen.getByTestId('quick-access-list');
    expect(within(list).queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('displays correct icons for different item types', () => {
    renderLeftPanel();
    expect(screen.getByTestId('DescriptionIcon')).toBeInTheDocument();
    expect(screen.getByTestId('GroupIcon')).toBeInTheDocument();
  });
});
