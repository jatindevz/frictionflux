import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';
import { BrainState, DailyBrainLog, BrainEvent } from '../types/brain';
import { randomUUID } from '../lib/uuid';
import { calculateNewState, calculateDailyRollover } from '../lib/engine/brainLogic';
import { BRAIN_PHASES } from '../constants/gameplay';

export interface BrainStore extends BrainState {
  energyStartOfDay: number;
  volatilityStartOfDay: number;
  todayEvents: BrainEvent[];
  history: DailyBrainLog[];

  // Actions
  applyEffect: (energyDelta: number, volatilityDelta: number, event: Omit<BrainEvent, 'id' | 'timestamp' | 'energyDelta' | 'volatilityDelta'>) => void;
  startNewDay: () => void;
  endDay: () => void;
  checkAndResetDay: () => void;
  getSnapshot: () => Pick<BrainState, 'energy' | 'volatility' | 'momentum'>;
}

export const useBrainStore = create<BrainStore>()(
  persist(
    (set, get) => ({
      // Initial state
      energy: 70,
      volatility: 25,
      momentum: 0,
      phase: BRAIN_PHASES.DAY as any,
      lastReset: new Date().toISOString().split('T')[0],
      energyStartOfDay: 70,
      volatilityStartOfDay: 25,
      todayEvents: [],
      history: [],

      applyEffect: (energyDelta, volatilityDelta, eventInfo) => {
        const state = get();
        const newState = calculateNewState(state, energyDelta, volatilityDelta);

        // Create event
        const event: BrainEvent = {
          id: randomUUID(),
          timestamp: new Date().toISOString(),
          type: eventInfo.type,
          energyDelta,
          volatilityDelta,
          relatedId: eventInfo.relatedId,
        };

        set({
          ...newState,
          todayEvents: [...state.todayEvents, event],
        });
      },

      startNewDay: () => {
        const state = get();
        const today = new Date().toISOString().split('T')[0];
        const newState = calculateDailyRollover(state);

        set({
          ...newState,
          phase: BRAIN_PHASES.DAY as any,
          lastReset: today,
          energyStartOfDay: newState.energy,
          volatilityStartOfDay: newState.volatility,
          todayEvents: [],
        });
      },

      endDay: () => {
        const state = get();
        if (state.phase === BRAIN_PHASES.NIGHT) return;

        const log: DailyBrainLog = {
          id: randomUUID(),
          date: state.lastReset,
          energyStart: state.energyStartOfDay,
          energyEnd: state.energy,
          volatilityStart: state.volatilityStartOfDay,
          volatilityEnd: state.volatility,
          momentumEnd: state.momentum,
          habitLogs: [],
          events: state.todayEvents,
        };

        set({
          phase: BRAIN_PHASES.NIGHT as any,
          history: [log, ...state.history].slice(0, 90), // Keep 90 days
        });
      },

      checkAndResetDay: () => {
        const state = get();
        const today = new Date().toISOString().split('T')[0];

        if (state.lastReset !== today) {
          if (state.phase === BRAIN_PHASES.DAY) {
            get().endDay();
          }
          get().startNewDay();
        }
      },

      getSnapshot: () => ({
        energy: get().energy,
        volatility: get().volatility,
        momentum: get().momentum,
      }),
    }),
    {
      name: 'frictionflux-brain',
      version: 1,
      storage: createJSONStorage(() => storage),
    }
  )
);
