import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';
import { Habit, HabitLog } from '../types/habit';
import { DEFAULT_POSITIVE_HABITS, DEFAULT_NEGATIVE_HABITS } from '../constants/habits';
import { useBrainStore } from './brainStore';
import { randomUUID } from '../lib/uuid';

interface HabitStore {
  habits: Habit[];
  logs: HabitLog[];

  // Actions
  initializeDefaults: () => void;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'bestStreak'>) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  logHabit: (habitId: string, notes?: string) => HabitLog;
  getTodayLogs: (habitId?: string) => HabitLog[];
  getTodayCount: (habitId: string) => number;
  updateStreak: (habitId: string, completed: boolean) => void;
}

export const useHabitStore = create<HabitStore>()(
  persist(
    (set, get) => ({
      habits: [],
      logs: [],

      initializeDefaults: () => {
        const state = get();
        
        // Migration: Convert legacy string IDs (e.g. "positive-0") to UUIDs
        // to prevent RLS conflicts in Supabase
        const legacyHabits = state.habits.filter(h => h.id.startsWith('positive-') || h.id.startsWith('negative-'));
        if (legacyHabits.length > 0) {
          console.log('🔄 Migrating legacy habit IDs to UUIDs...');
          const newHabits = state.habits.map(h => {
            if (h.id.startsWith('positive-') || h.id.startsWith('negative-')) {
              const newId = randomUUID();
              // Also update logs that point to this habit
              set(state => ({
                logs: state.logs.map(l => l.habitId === h.id ? { ...l, habitId: newId } : l)
              }));
              return { ...h, id: newId };
            }
            return h;
          });
          set({ habits: newHabits });
        }

        if (get().habits.length === 0) {
          const defaultHabits: Habit[] = [
            ...DEFAULT_POSITIVE_HABITS.map((h) => ({
              ...h,
              id: randomUUID(),
              createdAt: new Date().toISOString(),
              streak: 0,
              bestStreak: 0,
            })),
            ...DEFAULT_NEGATIVE_HABITS.map((h) => ({
              ...h,
              id: randomUUID(),
              createdAt: new Date().toISOString(),
              streak: 0,
              bestStreak: 0,
            })),
          ];
          set({ habits: defaultHabits });
        }
      },

      addHabit: (habitData) => {
        const habit: Habit = {
          ...habitData,
          id: randomUUID(),
          createdAt: new Date().toISOString(),
          streak: 0,
          bestStreak: 0,
        };
        set(state => ({ habits: [...state.habits, habit] }));
      },

      updateHabit: (id, updates) => {
        set(state => ({
          habits: state.habits.map(h => 
            h.id === id ? { ...h, ...updates } : h
          ),
        }));
      },

      deleteHabit: (id) => {
        set(state => ({
          habits: state.habits.filter(h => h.id !== id),
        }));
      },

      logHabit: (habitId, notes) => {
        const habit = get().habits.find(h => h.id === habitId);
        if (!habit) throw new Error('Habit not found');

        const today = new Date().toISOString().split('T')[0];
        const todayLogs = get().getTodayLogs(habitId);

        // Calculate effect (with multiplier for addictive habits)
        let energyEffect = habit.energyDelta;
        let volatilityEffect = habit.volatilityDelta;

        if (habit.isAddictive && habit.category === 'negative') {
          const multiplier = 1 + todayLogs.length * 0.25;
          energyEffect = Math.round(energyEffect * multiplier);
          volatilityEffect = Math.round(volatilityEffect * multiplier);
        }

        // Create log
        const log: HabitLog = {
          id: randomUUID(),
          habitId,
          timestamp: new Date().toISOString(),
          energyEffect,
          volatilityEffect,
          notes,
          dayContext: today,
        };

        // Apply to brain state
        useBrainStore.getState().applyEffect(
          energyEffect,
          volatilityEffect,
          {
            type: habit.category === 'positive' ? 'habit_positive' : 'habit_negative',
            relatedId: log.id,
          }
        );

        // Update streak for positive habits (only once per day)
        if (habit.category === 'positive') {
          const alreadyLoggedToday = get().getTodayLogs(habitId).length > 0;
          if (!alreadyLoggedToday) {
            get().updateStreak(habitId, true);
          }
        }

        set(state => ({ logs: [log, ...state.logs].slice(0, 1000) }));
        return log;
      },

      getTodayLogs: (habitId) => {
        const today = new Date().toISOString().split('T')[0];
        return get().logs.filter(l => {
          const matchesDate = l.dayContext === today;
          const matchesHabit = habitId ? l.habitId === habitId : true;
          return matchesDate && matchesHabit;
        });
      },

      getTodayCount: (habitId) => {
        return get().getTodayLogs(habitId).length;
      },

      updateStreak: (habitId, completed) => {
        set(state => ({
          habits: state.habits.map(h => {
            if (h.id !== habitId) return h;

            const newStreak = completed ? h.streak + 1 : 0;
            return {
              ...h,
              streak: newStreak,
              bestStreak: Math.max(h.bestStreak, newStreak),
            };
          }),
        }));
      },
    }),
    {
      name: 'frictionflux-habits',
      storage: createJSONStorage(() => storage),
    }
  )
);
