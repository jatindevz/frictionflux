import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

export interface Store {
  completedExercises: Record<string, boolean>;
  toggleExercise: (date: string, exerciseId: string) => Promise<void>;
  isExerciseCompleted: (date: string, exerciseId: string) => boolean;
  getTodayProgress: (date: string, totalExercises: number) => number;
  toggleStomachVacuum: (date: string) => Promise<void>;
  isStomachVacuumDone: (date: string) => boolean;
  loadData: () => Promise<void>;
}

export const getKey = (date: string, exerciseId: string) => `${date}-${exerciseId}`;
export const getStomachKey = (date: string) => `stomach-${date}`;

export const useStore = create<Store>((set, get) => ({
  completedExercises: {},

  toggleExercise: async (date: string, exerciseId: string) => {
    const key = getKey(date, exerciseId);
    const currentState = get().completedExercises[key] || false;
    const newState = !currentState;

    await AsyncStorage.setItem(key, JSON.stringify(newState));

    set((state) => ({
      completedExercises: {
        ...state.completedExercises,
        [key]: newState,
      },
    }));
  },

  isExerciseCompleted: (date: string, exerciseId: string) => {
    const key = getKey(date, exerciseId);
    return get().completedExercises[key] || false;
  },

  getTodayProgress: (date: string, totalExercises: number) => {
    if (totalExercises === 0) return 0;

    const completedState = get().completedExercises;
    let completed = 0;

    // Count all keys that match this date
    Object.keys(completedState).forEach((key) => {
      if (
        key.startsWith(date) &&
        !key.startsWith("stomach-") &&
        completedState[key]
      ) {
        completed++;
      }
    });

    return Math.round((completed / totalExercises) * 100);
  },

  toggleStomachVacuum: async (date: string) => {
    const key = getStomachKey(date);
    const currentState = get().completedExercises[key] || false;
    const newState = !currentState;

    await AsyncStorage.setItem(key, JSON.stringify(newState));

    set((state) => ({
      completedExercises: {
        ...state.completedExercises,
        [key]: newState,
      },
    }));
  },

  isStomachVacuumDone: (date: string) => {
    const key = getStomachKey(date);
    return get().completedExercises[key] || false;
  },

  loadData: async () => {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      // Only load exercise completion keys, not Zustand store data
      const exerciseKeys = allKeys.filter(
        (key) => !key.startsWith('frictionflux-')
      );
      const data: Record<string, boolean> = {};

      for (const key of exerciseKeys) {
        const value = await AsyncStorage.getItem(key);
        data[key] = value ? JSON.parse(value) : false;
      }

      set({
        completedExercises: data,
      });
    } catch (error) {
      console.error("Failed to load data from AsyncStorage:", error);
    }
  },
}));
