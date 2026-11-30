import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { storage } from '../lib/storage/asyncStorage';

import { UserSettings } from '../types/user';

interface SettingsStore {
  settings: UserSettings;
  updateSettings: (updates: Partial<UserSettings>) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: {
        id: 'default-user',
        name: 'User',
        createdAt: new Date().toISOString(),
        onboardingComplete: false,
        why: 'To achieve peak mental clarity and break free from addictive cycles.',
        identityGoal: 'I am a resilient individual who navigates stress with grounding, not escapism.',
        notifications: {
          enabled: true,
          checkinTime: '08:00',
          mealReminders: true,
          workoutReminders: true,
          eveningReflection: true,
        },
        preferences: {
          hapticFeedback: true,
          darkMode: true,
          weekStartsOn: 1,
        },
      },
      updateSettings: (updates) => set(state => ({
        settings: { ...state.settings, ...updates }
      })),
    }),
    {
      name: 'frictionflux-settings',
      storage: createJSONStorage(() => storage),
    }
  )
);
