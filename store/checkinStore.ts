import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';

import { randomUUID } from '../lib/uuid';
import { DailyCheckin } from '../types/checkin';
import { useBrainStore } from './brainStore';

interface CheckinStore {
  checkins: DailyCheckin[];
  addCheckin: (checkin: Omit<DailyCheckin, 'id' | 'date' | 'timestamp' | 'energyAtTime' | 'volatilityAtTime'>) => void;
}

export const useCheckinStore = create<CheckinStore>()(
  persist(
    (set, get) => ({
      checkins: [],
      addCheckin: (checkinData) => {
        const today = new Date().toISOString().split('T')[0];
        if (get().checkins.some(c => c.date === today)) {
          return;
        }

        const brainSnapshot = useBrainStore.getState().getSnapshot();
        const checkin: DailyCheckin = {
          ...checkinData,
          id: randomUUID(),
          date: today,
          timestamp: new Date().toISOString(),
          energyAtTime: brainSnapshot.energy,
          volatilityAtTime: brainSnapshot.volatility,
        };

        // Apply brain effect
        useBrainStore.getState().applyEffect(10, -5, {
          type: 'checkin',
          relatedId: checkin.id,
        });

        set(state => ({ checkins: [checkin, ...state.checkins].slice(0, 365) }));
      },
    }),
    {
      name: 'frictionflux-checkin',
      storage: createJSONStorage(() => storage),
    }
  )
);
