import { BrainState, DailyBrainLog } from './brain';
import { HabitLog, Habit } from './habit';
import { WorkoutLog } from './fitness';
import { DailyCheckin } from './checkin';
import { JournalEntry } from './journal';
import { Goal } from './goal';
import { UserSettings } from './user';
import { EmergencySession } from './emergency';

export * from './brain';
export * from './habit';
export * from './emergency';
export * from './fitness';
export * from './journal';
export * from './checkin';
export * from './goal';
export * from './user';
export * from './chat';

export interface AIContext {
  brain: BrainState;
  today: {
    positiveHabits: HabitLog[];
    negativeHabits: HabitLog[];
    workout?: WorkoutLog;
    meals: any[]; // MealLog
    checkin?: DailyCheckin;
    recentJournals: {
      date: string;
      content: string;
      mood: string | number;
    }[];
    energyTrend: number[];
    volatilityTrend: number[];
  };
  history: {
    last7Days: DailyBrainLog[];
    last30Days: DailyBrainLog[];
  };
  patterns: {
    mostCommonPositiveHabit: string;
    mostCommonNegativeHabit: string;
    bestEnergyDay: string;
    worstEnergyDay: string;
    averageEnergy: number;
    averageVolatility: number;
    streakDays: number;
    longestStreak: number;
  };
  goals: Goal[];
  settings: UserSettings;
  emergencyHistory: EmergencySession[];
}
