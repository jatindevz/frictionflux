import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';

import { JournalEntry } from '../types/journal';
import { useBrainStore } from './brainStore';
import { randomUUID } from '../lib/uuid';

interface JournalStore {
  entries: JournalEntry[];
  addEntry: (entry: Omit<JournalEntry, 'id' | 'timestamp' | 'energyAtTime' | 'volatilityAtTime'>) => void;
}

export const useJournalStore = create<JournalStore>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (entryData) => {
        const brainSnapshot = useBrainStore.getState().getSnapshot();
        const entry: JournalEntry = {
          ...entryData,
          id: randomUUID(),
          timestamp: new Date().toISOString(),
          energyAtTime: brainSnapshot.energy,
          volatilityAtTime: brainSnapshot.volatility,
        };

        // Apply brain effect
        useBrainStore.getState().applyEffect(5, -10, {
          type: 'journal',
          relatedId: entry.id,
        });

        set(state => ({ entries: [entry, ...state.entries].slice(0, 500) }));
      },
    }),
    {
      name: 'frictionflux-journal',
      storage: createJSONStorage(() => storage),
    }
  )
);
