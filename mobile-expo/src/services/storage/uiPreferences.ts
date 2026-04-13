import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export type UiColorMode = 'light' | 'dark';
export type UiLanguage = 'fr' | 'en' | 'ar';

const LOCAL_WARNING_DISMISSED_KEY = 'assistant_educatif_local_warning_dismissed';
const COLOR_MODE_KEY = 'assistant_educatif_color_mode';
const INTERFACE_LANGUAGE_KEY = 'assistant_educatif_interface_language';

function getWebStorage(): Storage | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return window.localStorage;
}

async function setPreference(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    getWebStorage()?.setItem(key, value);
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

async function getPreference(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return getWebStorage()?.getItem(key) ?? null;
  }

  return SecureStore.getItemAsync(key);
}

export async function isLocalWarningDismissed(): Promise<boolean> {
  return (await getPreference(LOCAL_WARNING_DISMISSED_KEY)) === 'true';
}

export async function dismissLocalWarning(): Promise<void> {
  await setPreference(LOCAL_WARNING_DISMISSED_KEY, 'true');
}

export async function getStoredColorMode(): Promise<UiColorMode> {
  const value = await getPreference(COLOR_MODE_KEY);
  return value === 'dark' ? 'dark' : 'light';
}

export async function saveColorMode(mode: UiColorMode): Promise<void> {
  await setPreference(COLOR_MODE_KEY, mode);
}

export async function getStoredInterfaceLanguage(): Promise<UiLanguage> {
  const value = await getPreference(INTERFACE_LANGUAGE_KEY);
  if (value === 'en' || value === 'ar') return value;
  return 'fr';
}

export async function saveInterfaceLanguage(language: UiLanguage): Promise<void> {
  await setPreference(INTERFACE_LANGUAGE_KEY, language);
}
