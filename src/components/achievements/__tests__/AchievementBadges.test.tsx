import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AchievementBadges } from '../AchievementBadges';
import { Achievement } from '../AchievementBadge';
import { ThemeProvider } from '../../../components/theme/ThemeProvider';

describe('AchievementBadges', () => {
  const mockAchievements: Achievement[] = [
    {
      id: '1',
      title: 'First Achievement',
      description: 'First Description',
      progress: 0,
      isUnlocked: false,
      points: 100,
    },
    {
      id: '2',
      title: 'Second Achievement',
      description: 'Second Description',
      progress: 100,
      isUnlocked: true,
      points: 200,
    },
  ];

  const renderWithTheme = (ui: React.ReactElement) => {
    return render(
      <ThemeProvider>
        {ui}
      </ThemeProvider>
    );
  };

  it('renders all achievement badges', () => {
    renderWithTheme(<AchievementBadges achievements={mockAchievements} />);

    expect(screen.getByText('First Achievement')).toBeInTheDocument();
    expect(screen.getByText('Second Achievement')).toBeInTheDocument();
  });

  it('displays achievement details correctly', () => {
    renderWithTheme(<AchievementBadges achievements={mockAchievements} />);

    expect(screen.getByText('First Description')).toBeInTheDocument();
    expect(screen.getByText('Second Description')).toBeInTheDocument();
    expect(screen.getAllByText(/points/i)).toHaveLength(2);
  });

  it('handles empty achievements array', () => {
    renderWithTheme(<AchievementBadges achievements={[]} />);

    expect(screen.getByText(/no achievements available/i)).toBeInTheDocument();
  });

  it('calls onClick handler when badge is clicked', () => {
    const handleClick = jest.fn();
    renderWithTheme(
      <AchievementBadges
        achievements={mockAchievements}
        onBadgeClick={handleClick}
      />
    );

    const firstBadge = screen.getByText('First Achievement').closest('button');
    fireEvent.click(firstBadge!);

    expect(handleClick).toHaveBeenCalledWith(mockAchievements[0]);
  });

  it('applies custom className', () => {
    renderWithTheme(
      <AchievementBadges
        achievements={mockAchievements}
        className="custom-class"
      />
    );

    const container = screen.getByRole('list');
    expect(container).toHaveClass('achievement-badges', 'custom-class');
  });

  it('displays progress correctly', () => {
    renderWithTheme(<AchievementBadges achievements={mockAchievements} />);

    const progressBars = screen.getAllByRole('progressbar');
    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '0');
    expect(progressBars[1]).toHaveAttribute('aria-valuenow', '100');
  });

  it('shows locked/unlocked status visually', () => {
    renderWithTheme(<AchievementBadges achievements={mockAchievements} />);

    const badges = screen.getAllByRole('button');
    expect(badges[0]).toHaveClass('locked');
    expect(badges[1]).toHaveClass('unlocked');
  });

  it('filters achievements when filter prop is provided', () => {
    renderWithTheme(
      <AchievementBadges
        achievements={mockAchievements}
        filter="unlocked"
      />
    );

    expect(screen.queryByText('First Achievement')).not.toBeInTheDocument();
    expect(screen.getByText('Second Achievement')).toBeInTheDocument();
  });

  it('sorts achievements when sortBy prop is provided', () => {
    renderWithTheme(
      <AchievementBadges
        achievements={mockAchievements}
        sortBy="points"
      />
    );

    const badges = screen.getAllByRole('button');
    expect(badges[0]).toHaveTextContent('Second Achievement');
    expect(badges[1]).toHaveTextContent('First Achievement');
  });

  it('displays achievement icons when provided', () => {
    const achievementsWithIcons = mockAchievements.map(achievement => ({
      ...achievement,
      icon: 'test-icon.png',
    }));

    renderWithTheme(<AchievementBadges achievements={achievementsWithIcons} />);

    const icons = screen.getAllByRole('img');
    expect(icons).toHaveLength(2);
    icons.forEach(icon => {
      expect(icon).toHaveAttribute('src', 'test-icon.png');
    });
  });

  it('has correct accessibility attributes', () => {
    renderWithTheme(<AchievementBadges achievements={mockAchievements} />);

    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('aria-label', 'Achievement Badges');

    const badges = screen.getAllByRole('button');
    badges.forEach(badge => {
      expect(badge).toHaveAttribute('aria-pressed', 'false');
    });
  });
}); 