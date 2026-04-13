export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function requireMinLength(value: string, min: number): boolean {
  return value.trim().length >= min;
}

export function validatePassword(password: string): boolean {
  return password.length >= 8;
}
