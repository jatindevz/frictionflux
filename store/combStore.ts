import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';
import { COMBScores, calculateCOMBScores } from '../lib/comb';
import { useBrainStore } from './brainStore';
import { useHabitStore } from './habitStore';

interface COMBStore {
  scores: COMBScores | null;
  history: COMBScores[];
  recalculate: () => void;
}

export const useCOMBStore = create<COMBStore>()(
  persist(
    (set, get) => ({
      scores: null,
      history: [],
      recalculate: () => {
        const brain = useBrainStore.getState();
        const habits = useHabitStore.getState();

        const today = new Date().toISOString().split('T')[0];
        
        let positiveCount = 0;
        let negativeCount = 0;

        habits.logs.forEach(log => {
          if (log.dayContext === today) {
            const habit = habits.habits.find(h => h.id === log.habitId);
            if (habit?.category === 'positive') positiveCount++;
            if (habit?.category === 'negative') negativeCount++;
          }
        });

        // Compute max streak for now
        const maxStreak = habits.habits.reduce((max, h) => Math.max(max, h.streak), 0);

        const newScores = calculateCOMBScores(
          brain.energy,
          brain.volatility,
          brain.momentum,
          maxStreak,
          positiveCount,
          negativeCount
        );

        set(state => ({
          scores: newScores,
          history: [...state.history.slice(-30), newScores], // Keep last 30
        }));
      },
    }),
    {
      name: 'frictionflux-comb',
      storage: createJSONStorage(() => storage),
    }
  )
);
