export const runtimeConfig = {
  aiMode: process.env.EXPO_PUBLIC_AI_MODE ?? 'standard',
  demoMode: (process.env.EXPO_PUBLIC_DEMO_MODE ?? 'false').toLowerCase() === 'true',
};

export function getAiModeLabel(): string {
  if (runtimeConfig.demoMode) {
    return 'Premium Experience';
  }

  return 'Smart Study';
}

export function getAiModeDescription(): string {
  if (runtimeConfig.demoMode) {
    return 'A refined experience designed for fluid navigation and focused study sessions.';
  }

  return 'An organized space for notes, summaries, and study progress.';
}
