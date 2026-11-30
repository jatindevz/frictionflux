import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';
import { Goal } from '../types/goal';

interface GoalStore {
  goals: Goal[];
}

export const useGoalStore = create<GoalStore>()(
  persist(
    (set) => ({
      goals: [],
    }),
    {
      name: 'frictionflux-goal',
      storage: createJSONStorage(() => storage),
    }
  )
);
