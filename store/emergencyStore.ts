import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';
import { EmergencySession } from '../types/emergency';
import { useBrainStore } from './brainStore';
import { randomUUID } from '../lib/uuid';

interface EmergencyStore {
  sessions: EmergencySession[];
  activeSessionId: string | null;

  startSession: () => string;
  updateSessionTechnique: (id: string, technique: EmergencySession['technique']) => void;
  endSession: (id: string, outcome: EmergencySession['outcome'], notes?: string) => void;
  initialize: () => void;
}

export const useEmergencyStore = create<EmergencyStore>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeSessionId: null,

      initialize: () => {
        const state = get();
        let changed = false;
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        
        const newSessions = state.sessions.map(s => {
          if (!uuidRegex.test(s.id)) {
            changed = true;
            return { ...s, id: randomUUID() };
          }
          return s;
        });

        if (changed) {
          console.log('🔄 Migrating legacy emergency session IDs to UUIDs...');
          set({ sessions: newSessions });
        }
      },

      startSession: () => {
        const brain = useBrainStore.getState();
        const id = randomUUID();
        const newSession: EmergencySession = {
          id,
          startedAt: new Date().toISOString(),
          endedAt: '',
          duration: 0,
          outcome: 'ongoing',
          energyBefore: brain.energy,
          volatilityBefore: brain.volatility,
          technique: 'countdown',
        };

        set(state => ({
          sessions: [newSession, ...state.sessions].slice(0, 200),
          activeSessionId: id,
        }));

        return id;
      },

      updateSessionTechnique: (id, technique) => {
        set(state => ({
          sessions: state.sessions.map(s => 
            s.id === id ? { ...s, technique } : s
          ),
        }));
      },

      endSession: (id, outcome, notes) => {
        const brain = useBrainStore.getState();
        const endedAt = new Date().toISOString();

        set(state => {
          const sessions = state.sessions.map(s => {
            if (s.id === id) {
              const duration = Math.floor(
                (new Date(endedAt).getTime() - new Date(s.startedAt).getTime()) / 1000
              );
              return {
                ...s,
                endedAt,
                duration,
                outcome,
                notes,
                energyAfter: brain.energy,
                volatilityAfter: brain.volatility,
              };
            }
            return s;
          });

          return {
            sessions,
            activeSessionId: null,
          };
        });

        // Apply brain effect
        if (outcome === 'survived') {
          // Massive energy boost and volatility drop for surviving an urge
          useBrainStore.getState().applyEffect(15, -20, {
            type: 'emergency',
            relatedId: id,
          });
        } else if (outcome === 'relapsed') {
          // Relapse penalty
          useBrainStore.getState().applyEffect(-30, 40, {
            type: 'emergency',
            relatedId: id,
          });
        }
      },
    }),
    {
      name: 'frictionflux-emergency',
      storage: createJSONStorage(() => storage),
    }
  )
);
