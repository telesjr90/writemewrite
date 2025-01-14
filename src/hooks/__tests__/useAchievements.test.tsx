import { renderHook, act } from '@testing-library/react';
import { useAchievements } from '../useAchievements';
import { Achievement } from '../../components/achievements/AchievementBadge';

describe('useAchievements', () => {
  const mockAchievement: Achievement = {
    id: '1',
    title: 'Test Achievement',
    description: 'Test Description',
    progress: 0,
    isUnlocked: false,
    points: 100,
  };

  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('initializes with empty achievements', () => {
    const { result } = renderHook(() => useAchievements());

    expect(result.current.achievements).toEqual([]);
  });

  it('loads achievements from localStorage', () => {
    const storedAchievements = [mockAchievement];
    localStorage.setItem('achievements', JSON.stringify(storedAchievements));

    const { result } = renderHook(() => useAchievements());

    expect(result.current.achievements).toEqual(storedAchievements);
  });

  it('adds new achievement', () => {
    const { result } = renderHook(() => useAchievements());

    act(() => {
      result.current.addAchievement(mockAchievement);
    });

    expect(result.current.achievements).toContainEqual(mockAchievement);
    expect(JSON.parse(localStorage.getItem('achievements') || '[]')).toContainEqual(mockAchievement);
  });

  it('updates achievement progress', () => {
    const { result } = renderHook(() => useAchievements());

    act(() => {
      result.current.addAchievement(mockAchievement);
    });

    act(() => {
      result.current.updateProgress(mockAchievement.id, 50);
    });

    const updatedAchievement = result.current.achievements.find(a => a.id === mockAchievement.id);
    expect(updatedAchievement?.progress).toBe(50);
    expect(updatedAchievement?.isUnlocked).toBe(false);
  });

  it('unlocks achievement when progress reaches 100', () => {
    const { result } = renderHook(() => useAchievements());

    act(() => {
      result.current.addAchievement(mockAchievement);
    });

    act(() => {
      result.current.updateProgress(mockAchievement.id, 100);
    });

    const updatedAchievement = result.current.achievements.find(a => a.id === mockAchievement.id);
    expect(updatedAchievement?.progress).toBe(100);
    expect(updatedAchievement?.isUnlocked).toBe(true);
  });

  it('resets achievement progress', () => {
    const { result } = renderHook(() => useAchievements());

    act(() => {
      result.current.addAchievement(mockAchievement);
      result.current.updateProgress(mockAchievement.id, 50);
    });

    act(() => {
      result.current.resetProgress(mockAchievement.id);
    });

    const resetAchievement = result.current.achievements.find(a => a.id === mockAchievement.id);
    expect(resetAchievement?.progress).toBe(0);
    expect(resetAchievement?.isUnlocked).toBe(false);
  });

  it('resets all achievements', () => {
    const mockAchievement2: Achievement = {
      ...mockAchievement,
      id: '2',
      title: 'Second Achievement',
    };

    const { result } = renderHook(() => useAchievements());

    act(() => {
      result.current.addAchievement(mockAchievement);
      result.current.addAchievement(mockAchievement2);
      result.current.updateProgress(mockAchievement.id, 50);
      result.current.updateProgress(mockAchievement2.id, 100);
    });

    act(() => {
      result.current.resetAllProgress();
    });

    expect(result.current.achievements.every(a => a.progress === 0 && !a.isUnlocked)).toBe(true);
  });

  it('filters achievements by unlocked status', () => {
    const mockAchievement2: Achievement = {
      ...mockAchievement,
      id: '2',
      title: 'Second Achievement',
      isUnlocked: true,
      progress: 100,
    };

    const { result } = renderHook(() => useAchievements());

    act(() => {
      result.current.addAchievement(mockAchievement);
      result.current.addAchievement(mockAchievement2);
    });

    expect(result.current.getUnlockedAchievements()).toHaveLength(1);
    expect(result.current.getLockedAchievements()).toHaveLength(1);
  });

  it('calculates total points correctly', () => {
    const mockAchievement2: Achievement = {
      ...mockAchievement,
      id: '2',
      title: 'Second Achievement',
      isUnlocked: true,
      progress: 100,
      points: 200,
    };

    const { result } = renderHook(() => useAchievements());

    act(() => {
      result.current.addAchievement(mockAchievement);
      result.current.addAchievement(mockAchievement2);
      result.current.updateProgress(mockAchievement.id, 100);
    });

    expect(result.current.getTotalPoints()).toBe(300);
  });

  it('persists achievements to localStorage', () => {
    const { result } = renderHook(() => useAchievements());

    act(() => {
      result.current.addAchievement(mockAchievement);
    });

    const storedAchievements = JSON.parse(localStorage.getItem('achievements') || '[]');
    expect(storedAchievements).toContainEqual(mockAchievement);
  });
}); 