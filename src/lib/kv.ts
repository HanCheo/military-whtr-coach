import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

export function getStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveStoredJson<T>(key: string, value: T): void {
  const serialized = JSON.stringify(value);
  try {
    localStorage.setItem(key, serialized);
  } catch {
    // Ignore web storage quota errors
  }

  if (Capacitor.isNativePlatform()) {
    void Preferences.set({ key, value: serialized }).catch(() => {});
  }
}

export async function hydrateNativeJson<T>(key: string): Promise<T | null> {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    const { value } = await Preferences.get({ key });
    if (!value) return null;
    localStorage.setItem(key, value);
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}
