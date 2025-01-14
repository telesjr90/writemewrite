import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AchievementBadge } from '../AchievementBadge';
import { ThemeProvider } from '../../../components/theme/ThemeProvider';

describe('AchievementBadge', () => {
  const mockAchievement = {
    id: '1',
    title: 'Test Achievement',
    description: 'Test Description',
    progress: 50,
    isUnlocked: false,
    points: 100,
  };

  const renderWithTheme = (ui: React.ReactElement) => {
    return render(
      <ThemeProvider>
        {ui}
      </ThemeProvider>
    );
  };

  it('renders achievement details correctly', () => {
    renderWithTheme(<AchievementBadge achievement={mockAchievement} />);

    expect(screen.getByText('Test Achievement')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('100 points')).toBeInTheDocument();
  });

  it('displays progress correctly', () => {
    renderWithTheme(<AchievementBadge achievement={mockAchievement} />);

    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '50');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
  });

  it('shows locked status correctly', () => {
    renderWithTheme(<AchievementBadge achievement={mockAchievement} />);

    const badge = screen.getByRole('button');
    expect(badge).toHaveClass('locked');
    expect(badge).not.toHaveClass('unlocked');
  });

  it('shows unlocked status correctly', () => {
    const unlockedAchievement = {
      ...mockAchievement,
      isUnlocked: true,
      progress: 100,
    };

    renderWithTheme(<AchievementBadge achievement={unlockedAchievement} />);

    const badge = screen.getByRole('button');
    expect(badge).toHaveClass('unlocked');
    expect(badge).not.toHaveClass('locked');
  });

  it('calls onClick handler when clicked', () => {
    const handleClick = jest.fn();
    renderWithTheme(
      <AchievementBadge
        achievement={mockAchievement}
        onClick={handleClick}
      />
    );

    const badge = screen.getByRole('button');
    fireEvent.click(badge);

    expect(handleClick).toHaveBeenCalledWith(mockAchievement);
  });

  it('applies custom className', () => {
    renderWithTheme(
      <AchievementBadge
        achievement={mockAchievement}
        className="custom-class"
      />
    );

    const badge = screen.getByRole('button');
    expect(badge).toHaveClass('achievement-badge', 'custom-class');
  });

  it('displays icon when provided', () => {
    const achievementWithIcon = {
      ...mockAchievement,
      icon: 'test-icon.png',
    };

    renderWithTheme(<AchievementBadge achievement={achievementWithIcon} />);

    const icon = screen.getByRole('img');
    expect(icon).toHaveAttribute('src', 'test-icon.png');
    expect(icon).toHaveAttribute('alt', 'Test Achievement icon');
  });

  it('shows default icon when no icon is provided', () => {
    renderWithTheme(<AchievementBadge achievement={mockAchievement} />);

    const icon = screen.getByRole('img');
    expect(icon).toHaveAttribute('src', 'default-achievement-icon.png');
    expect(icon).toHaveAttribute('alt', 'Test Achievement icon');
  });

  it('displays tooltip on hover', async () => {
    renderWithTheme(<AchievementBadge achievement={mockAchievement} />);

    const badge = screen.getByRole('button');
    fireEvent.mouseEnter(badge);

    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toHaveTextContent('Test Description');
    expect(tooltip).toHaveTextContent('50% Complete');
  });

  it('has correct accessibility attributes', () => {
    renderWithTheme(<AchievementBadge achievement={mockAchievement} />);

    const badge = screen.getByRole('button');
    expect(badge).toHaveAttribute('aria-label', 'Test Achievement - 50% Complete');
    expect(badge).toHaveAttribute('aria-pressed', 'false');
    expect(badge).toHaveAttribute('aria-describedby');
  });

  it('shows different styles based on rarity', () => {
    const achievementWithRarity = {
      ...mockAchievement,
      rarity: 'legendary',
    };

    renderWithTheme(<AchievementBadge achievement={achievementWithRarity} />);

    const badge = screen.getByRole('button');
    expect(badge).toHaveClass('legendary');
  });

  it('displays completion date for unlocked achievements', () => {
    const unlockedAchievement = {
      ...mockAchievement,
      isUnlocked: true,
      progress: 100,
      completedAt: '2024-01-01T12:00:00Z',
    };

    renderWithTheme(<AchievementBadge achievement={unlockedAchievement} />);

    expect(screen.getByText(/completed/i)).toBeInTheDocument();
    expect(screen.getByText(/january 1, 2024/i)).toBeInTheDocument();
  });
}); 