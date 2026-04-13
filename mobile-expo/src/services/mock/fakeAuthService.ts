import type { LoginPayload, RegisterPayload, User } from '../../types';

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildUser(email: string, fullName?: string, preferredLanguage = 'fr'): User {
  const now = new Date().toISOString();
  return {
    id: Date.now(),
    email,
    full_name: fullName ?? email.split('@')[0].replace(/[._-]/g, ' '),
    preferred_language: preferredLanguage,
    created_at: now,
    updated_at: now,
  };
}

export const fakeAuthService = {
  async login(payload: LoginPayload): Promise<{ accessToken: string; user: User }> {
    await delay(550);
    return {
      accessToken: `demo-token-${Date.now()}`,
      user: buildUser(payload.email),
    };
  },
  async register(payload: RegisterPayload): Promise<{ accessToken: string; user: User }> {
    await delay(750);
    return {
      accessToken: `demo-token-${Date.now()}`,
      user: buildUser(payload.email, payload.full_name, payload.preferred_language ?? 'fr'),
    };
  },
};
