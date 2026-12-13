import type { UserSummary } from '../types/api';

const SESSION_KEY = 'bankcore.session.v1';

export interface StoredSession {
  token: string;
  user: UserSummary;
}

export function readSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (!parsed || typeof parsed.token !== 'string' || !parsed.user) {
      return null;
    }
    return { token: parsed.token, user: parsed.user as UserSummary };
  } catch {
    return null;
  }
}

export function writeSession(session: StoredSession): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  window.localStorage.removeItem(SESSION_KEY);
}
