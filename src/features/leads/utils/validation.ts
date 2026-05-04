// Pragmatic email regex — good enough for client-side UX.
// The server (or a real backend) is the source of truth for strict validation.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}
