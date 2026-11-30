import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';

import { WorkoutLog, MealLog } from '../types/fitness';
import { useBrainStore } from './brainStore';
import { randomUUID } from '../lib/uuid';

interface FitnessStore {
  logs: WorkoutLog[];
  mealLogs: MealLog[];
  logWorkout: (dayId: number, completedExercises: string[]) => void;
  logMeal: (mealId: string) => void;
}

export const useFitnessStore = create<FitnessStore>()(
  persist(
    (set) => ({
      logs: [],
      mealLogs: [],
      logWorkout: (dayId, completedExercises) => {
        const log: WorkoutLog = {
          id: randomUUID(),
          date: new Date().toISOString().split('T')[0],
          workoutDayId: dayId,
          exercisesCompleted: completedExercises,
          completedAt: new Date().toISOString(),
          energyEffect: 20,
          volatilityEffect: -10,
        };

        // Apply brain effect
        useBrainStore.getState().applyEffect(log.energyEffect, log.volatilityEffect, {
          type: 'workout',
          relatedId: log.id,
        });

        set(state => ({ logs: [log, ...state.logs].slice(0, 365) }));
      },
      logMeal: (mealId) => {
        const log: MealLog = {
          id: randomUUID(),
          mealId,
          date: new Date().toISOString().split('T')[0],
          completed: true,
          completedAt: new Date().toISOString(),
        };
        set(state => ({ mealLogs: [log, ...state.mealLogs].slice(0, 1000) }));
      },
    }),
    {
      name: 'frictionflux-fitness',
      storage: createJSONStorage(() => storage),
    }
  )
);
