import React, { createContext, useEffect, useMemo, useState } from 'react';

import {
  getStoredColorMode,
  getStoredInterfaceLanguage,
  saveColorMode,
  saveInterfaceLanguage,
  type UiColorMode,
  type UiLanguage,
} from '../services/storage/uiPreferences';

interface UiPreferencesContextValue {
  colorMode: UiColorMode;
  interfaceLanguage: UiLanguage;
  isReady: boolean;
  toggleColorMode: () => Promise<void>;
  setInterfaceLanguage: (language: UiLanguage) => Promise<void>;
}

export const UiPreferencesContext = createContext<UiPreferencesContextValue | null>(null);

export function UiPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [colorMode, setColorMode] = useState<UiColorMode>('light');
  const [interfaceLanguage, setInterfaceLanguageState] = useState<UiLanguage>('fr');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const [storedColorMode, storedLanguage] = await Promise.all([
          getStoredColorMode(),
          getStoredInterfaceLanguage(),
        ]);

        if (!mounted) return;
        setColorMode(storedColorMode);
        setInterfaceLanguageState(storedLanguage);
      } finally {
        if (mounted) setIsReady(true);
      }
    }

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<UiPreferencesContextValue>(
    () => ({
      colorMode,
      interfaceLanguage,
      isReady,
      async toggleColorMode() {
        const nextMode: UiColorMode = colorMode === 'dark' ? 'light' : 'dark';
        setColorMode(nextMode);
        await saveColorMode(nextMode);
      },
      async setInterfaceLanguage(language: UiLanguage) {
        setInterfaceLanguageState(language);
        await saveInterfaceLanguage(language);
      },
    }),
    [colorMode, interfaceLanguage, isReady],
  );

  return <UiPreferencesContext.Provider value={value}>{children}</UiPreferencesContext.Provider>;
}
