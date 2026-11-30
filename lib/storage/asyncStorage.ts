import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';
const isServer = typeof window === 'undefined';

// Unified Storage Interface using AsyncStorage (Native) and localStorage (Web)
interface UnifiedStorage {
  setItem: (key: string, value: string) => Promise<void>;
  getItem: (key: string) => Promise<string | null>;
  removeItem: (key: string) => Promise<void>;
  // Synchronous fallbacks for legacy/sync code if needed (will use localStorage on web, throw warning on native)
  set: (key: string, value: string | number | boolean) => void;
  getString: (key: string) => string | undefined;
  delete: (key: string) => void;
}

const createStorage = (): UnifiedStorage => {
  if (isWeb) {
    return {
      setItem: async (key, value) => { if (!isServer) localStorage.setItem(key, value); },
      getItem: async (key) => isServer ? null : localStorage.getItem(key),
      removeItem: async (key) => { if (!isServer) localStorage.removeItem(key); },
      set: (key, value) => { if (!isServer) localStorage.setItem(key, String(value)); },
      getString: (key) => isServer ? undefined : (localStorage.getItem(key) ?? undefined),
      delete: (key) => { if (!isServer) localStorage.removeItem(key); },
    };
  }

  // Native (AsyncStorage only)
  return {
    setItem: async (key, value) => {
      await AsyncStorage.setItem(key, value);
    },
    getItem: async (key) => {
      return await AsyncStorage.getItem(key);
    },
    removeItem: async (key) => {
      await AsyncStorage.removeItem(key);
    },
    // Warning: These sync methods don't work with AsyncStorage, so we perform an async write/delete in the background.
    set: (key, value) => {
      console.warn('Sync set() called on Native with AsyncStorage. Writing asynchronously in the background. Use setItem() for reliable storage.');
      void AsyncStorage.setItem(key, String(value));
    },
    getString: (key) => {
      console.warn('Sync getString() called on Native with AsyncStorage. Returning undefined. Use getItem() instead.');
      return undefined;
    },
    delete: (key) => {
      console.warn('Sync delete() called on Native with AsyncStorage. Removing asynchronously in the background. Use removeItem() for reliable deletion.');
      void AsyncStorage.removeItem(key);
    }
  };
};

export const storage = createStorage();
