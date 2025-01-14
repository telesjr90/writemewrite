import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { AchievementNotification } from '../AchievementNotification';
import { Achievement } from '../AchievementBadge';
import { ThemeProvider } from '../../../components/theme/ThemeProvider';

jest.useFakeTimers();

describe('AchievementNotification', () => {
  const mockAchievement: Achievement = {
    id: '1',
    title: 'Test Achievement',
    description: 'Test Description',
    progress: 100,
    isUnlocked: true,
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
    renderWithTheme(<AchievementNotification achievement={mockAchievement} />);

    expect(screen.getByText('Achievement Unlocked!')).toBeInTheDocument();
    expect(screen.getByText('Test Achievement')).toBeInTheDocument();
    expect(screen.getByText('+100 points')).toBeInTheDocument();
  });

  it('calls onClose after duration', () => {
    const handleClose = jest.fn();
    renderWithTheme(
      <AchievementNotification
        achievement={mockAchievement}
        onClose={handleClose}
        duration={1000}
      />
    );

    expect(handleClose).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('cleans up timer on unmount', () => {
    const handleClose = jest.fn();
    const { unmount } = renderWithTheme(
      <AchievementNotification
        achievement={mockAchievement}
        onClose={handleClose}
        duration={1000}
      />
    );

    unmount();

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(handleClose).not.toHaveBeenCalled();
  });

  it('displays close button when onClose is provided', () => {
    const handleClose = jest.fn();
    renderWithTheme(
      <AchievementNotification
        achievement={mockAchievement}
        onClose={handleClose}
      />
    );

    const closeButton = screen.getByRole('button', { name: /close notification/i });
    expect(closeButton).toBeInTheDocument();

    fireEvent.click(closeButton);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('does not display close button when onClose is not provided', () => {
    renderWithTheme(<AchievementNotification achievement={mockAchievement} />);

    const closeButton = screen.queryByRole('button', { name: /close notification/i });
    expect(closeButton).not.toBeInTheDocument();
  });

  it('displays icon when provided', () => {
    const achievementWithIcon: Achievement = {
      ...mockAchievement,
      icon: 'test-icon.png',
    };

    renderWithTheme(<AchievementNotification achievement={achievementWithIcon} />);

    const icon = screen.getByRole('img');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('src', 'test-icon.png');
  });

  it('applies custom className', () => {
    renderWithTheme(
      <AchievementNotification
        achievement={mockAchievement}
        className="custom-class"
      />
    );

    const notification = screen.getByRole('alert');
    expect(notification).toHaveClass('achievement-notification', 'custom-class');
  });

  it('has correct accessibility attributes', () => {
    renderWithTheme(<AchievementNotification achievement={mockAchievement} />);

    const notification = screen.getByRole('alert');
    expect(notification).toHaveAttribute('aria-live', 'polite');
  });
}); 