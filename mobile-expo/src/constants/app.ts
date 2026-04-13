export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'French' },
  { code: 'ar', label: 'Arabic' },
] as const;

export type SupportedLanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code'];

export function normalizeLanguage(value: string): string {
  return value.trim().toLowerCase();
}

export function isSupportedLanguage(value: string): boolean {
  const normalized = normalizeLanguage(value);
  return SUPPORTED_LANGUAGES.some((item) => item.code === normalized);
}
