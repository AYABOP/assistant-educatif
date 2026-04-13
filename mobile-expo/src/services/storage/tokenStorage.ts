import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'assistant_educatif_access_token';
const USER_KEY = 'assistant_educatif_user';

export interface StoredUser {
  id: number;
  email: string;
  full_name: string;
  preferred_language: string | null;
  created_at: string;
  updated_at: string;
}

function getWebStorage(): Storage | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return window.localStorage;
}

export async function saveToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    getWebStorage()?.setItem(TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return getWebStorage()?.getItem(TOKEN_KEY) ?? null;
  }

  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearToken(): Promise<void> {
  if (Platform.OS === 'web') {
    getWebStorage()?.removeItem(TOKEN_KEY);
    getWebStorage()?.removeItem(USER_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

export async function saveStoredUser(user: StoredUser): Promise<void> {
  const raw = JSON.stringify(user);

  if (Platform.OS === 'web') {
    getWebStorage()?.setItem(USER_KEY, raw);
    return;
  }

  await SecureStore.setItemAsync(USER_KEY, raw);
}

export async function getStoredUser(): Promise<StoredUser | null> {
  const raw =
    Platform.OS === 'web'
      ? getWebStorage()?.getItem(USER_KEY) ?? null
      : await SecureStore.getItemAsync(USER_KEY);

  if (!raw) return null;

  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    if (Platform.OS === 'web') {
      getWebStorage()?.removeItem(USER_KEY);
    } else {
      await SecureStore.deleteItemAsync(USER_KEY);
    }
    return null;
  }
}
