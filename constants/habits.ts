import { Habit } from '../types/habit';
import Colors from './colors';

export const DEFAULT_POSITIVE_HABITS: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'bestStreak'>[] = [
  {
    label: 'Meditation (10m)',
    icon: '🧘',
    category: 'positive',
    energyDelta: 5,
    volatilityDelta: -10,
    color: Colors.primaryLight,
    timePreference: 'morning',
    isActive: true,
  },
  {
    label: 'Exercise (30m)',
    icon: '💪',
    category: 'positive',
    energyDelta: 10,
    volatilityDelta: -5,
    color: Colors.info,
    timePreference: 'anytime',
    isActive: true,
  },
  {
    label: 'Deep Work (1h)',
    icon: '🧠',
    category: 'positive',
    energyDelta: -5, // Drain energy
    volatilityDelta: -5, // But decrease volatility
    color: Colors.success,
    timePreference: 'morning',
    isActive: true,
  },
];

export const DEFAULT_NEGATIVE_HABITS: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'bestStreak'>[] = [
  {
    label: 'Doomscrolling',
    icon: '📱',
    category: 'negative',
    energyDelta: -10,
    volatilityDelta: 15,
    color: Colors.warning,
    isAddictive: true,
    timePreference: 'anytime',
    isActive: true,
  },
  {
    label: 'Junk Food',
    icon: '🍔',
    category: 'negative',
    energyDelta: -15,
    volatilityDelta: 5,
    color: Colors.danger,
    isAddictive: true,
    timePreference: 'anytime',
    isActive: true,
  },
];
