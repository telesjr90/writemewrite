import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { AchievementNotificationManager } from '../AchievementNotificationManager';
import { Achievement } from '../AchievementBadge';
import { ThemeProvider } from '../../../components/theme/ThemeProvider';

jest.useFakeTimers();

describe('AchievementNotificationManager', () => {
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

  beforeEach(() => {
    jest.clearAllMocks();
    AchievementNotificationManager.getInstance().clearNotifications();
  });

  it('renders notifications when added', () => {
    renderWithTheme(<AchievementNotificationManager />);
    
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    act(() => {
      AchievementNotificationManager.getInstance().addNotification(mockAchievement);
    });

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Test Achievement')).toBeInTheDocument();
  });

  it('removes notifications after duration', () => {
    renderWithTheme(<AchievementNotificationManager />);

    act(() => {
      AchievementNotificationManager.getInstance().addNotification(mockAchievement);
    });

    expect(screen.getByRole('alert')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(5000); // Default duration
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('handles multiple notifications', () => {
    renderWithTheme(<AchievementNotificationManager />);

    const mockAchievement2: Achievement = {
      ...mockAchievement,
      id: '2',
      title: 'Second Achievement',
    };

    act(() => {
      AchievementNotificationManager.getInstance().addNotification(mockAchievement);
      AchievementNotificationManager.getInstance().addNotification(mockAchievement2);
    });

    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(screen.getByText('Test Achievement')).toBeInTheDocument();
    expect(screen.getByText('Second Achievement')).toBeInTheDocument();
  });

  it('removes specific notification when closed', () => {
    renderWithTheme(<AchievementNotificationManager />);

    const mockAchievement2: Achievement = {
      ...mockAchievement,
      id: '2',
      title: 'Second Achievement',
    };

    act(() => {
      AchievementNotificationManager.getInstance().addNotification(mockAchievement);
      AchievementNotificationManager.getInstance().addNotification(mockAchievement2);
    });

    expect(screen.getAllByRole('alert')).toHaveLength(2);

    act(() => {
      AchievementNotificationManager.getInstance().removeNotification(mockAchievement.id);
    });

    expect(screen.queryByText('Test Achievement')).not.toBeInTheDocument();
    expect(screen.getByText('Second Achievement')).toBeInTheDocument();
  });

  it('clears all notifications', () => {
    renderWithTheme(<AchievementNotificationManager />);

    const mockAchievement2: Achievement = {
      ...mockAchievement,
      id: '2',
      title: 'Second Achievement',
    };

    act(() => {
      AchievementNotificationManager.getInstance().addNotification(mockAchievement);
      AchievementNotificationManager.getInstance().addNotification(mockAchievement2);
    });

    expect(screen.getAllByRole('alert')).toHaveLength(2);

    act(() => {
      AchievementNotificationManager.getInstance().clearNotifications();
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('maintains singleton instance', () => {
    const instance1 = AchievementNotificationManager.getInstance();
    const instance2 = AchievementNotificationManager.getInstance();

    expect(instance1).toBe(instance2);
  });

  it('handles custom notification duration', () => {
    renderWithTheme(<AchievementNotificationManager />);

    act(() => {
      AchievementNotificationManager.getInstance().addNotification(mockAchievement, 2000);
    });

    expect(screen.getByRole('alert')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1999);
    });

    expect(screen.getByRole('alert')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1);
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('has correct accessibility attributes', () => {
    renderWithTheme(<AchievementNotificationManager />);

    act(() => {
      AchievementNotificationManager.getInstance().addNotification(mockAchievement);
    });

    const notifications = screen.getByRole('region', { name: /achievement notifications/i });
    expect(notifications).toHaveAttribute('aria-live', 'polite');
  });
}); 