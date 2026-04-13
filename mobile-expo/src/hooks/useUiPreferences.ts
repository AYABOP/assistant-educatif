import { useContext } from 'react';

import { UiPreferencesContext } from '../context/UiPreferencesContext';

export function useUiPreferences() {
  const ctx = useContext(UiPreferencesContext);
  if (!ctx) throw new Error('useUiPreferences must be used inside UiPreferencesProvider.');
  return ctx;
}
