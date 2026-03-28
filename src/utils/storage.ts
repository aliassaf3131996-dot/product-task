import { MMKV } from "react-native-mmkv";
import type { StateStorage } from "zustand/middleware";

/**
 * MMKV storage instance.
 * For production: add encryptionKey derived from device keychain.
 * See: https://github.com/mrousavy/react-native-mmkv#encryption
 */
export const mmkv = new MMKV({
  id: "com-iqrax-architectx-storage",
});

/**
 * Zustand-compatible storage adapter for MMKV.
 * Use this with persist middleware instead of AsyncStorage.
 */
export const mmkvStorage: StateStorage = {
  getItem: (name: string): string | null => {
    return mmkv.getString(name) ?? null;
  },
  setItem: (name: string, value: string): void => {
    mmkv.set(name, value);
  },
  removeItem: (name: string): void => {
    mmkv.delete(name);
  },
};

/**
 * Type-safe storage helpers.
 */
export const storage = {
  getString: (key: string): string | undefined => mmkv.getString(key),
  setString: (key: string, value: string): void => mmkv.set(key, value),
  getNumber: (key: string): number | undefined => mmkv.getNumber(key),
  setNumber: (key: string, value: number): void => mmkv.set(key, value),
  getBoolean: (key: string): boolean | undefined => mmkv.getBoolean(key),
  setBoolean: (key: string, value: boolean): void => mmkv.set(key, value),
  delete: (key: string): void => mmkv.delete(key),
  clearAll: (): void => mmkv.clearAll(),
};
