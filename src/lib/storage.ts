import { LocalSession, Language, ThemeMode } from '../types';

const SESSION_KEY = 'umuryango_session_v1';
const LAST_READ_KEY = 'umuryango_last_read_v1';
const LANG_KEY = 'umuryango_lang_v1';
const THEME_KEY = 'umuryango_theme_v1';
const DEVICE_UID_KEY = 'umuryango_device_uid_v1';

export function getOrCreateLocalUid(): string {
  const existing = localStorage.getItem(DEVICE_UID_KEY);
  if (existing) return existing;
  const generated = `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(DEVICE_UID_KEY, generated);
  return generated;
}

export function loadSession(): LocalSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalSession;
    if (!parsed.familyCode || !parsed.familyId || !parsed.uid || !parsed.name) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: LocalSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem(LANG_KEY, session.language);
  localStorage.setItem(THEME_KEY, session.theme);
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function loadPreferredLanguage(): Language {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === 'rw' || saved === 'en') return saved;
  return 'rw'; // Kinyarwanda-first friendly default for parents
}

export function savePreferredLanguage(lang: Language): void {
  localStorage.setItem(LANG_KEY, lang);
}

export function loadPreferredTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function savePreferredTheme(theme: ThemeMode): void {
  localStorage.setItem(THEME_KEY, theme);
}

export function getLastReadMap(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(LAST_READ_KEY) || '{}');
  } catch {
    return {};
  }
}

export function markRoomRead(roomId: string, timestamp: number = Date.now()): void {
  try {
    const map = getLastReadMap();
    map[roomId] = Math.max(map[roomId] || 0, timestamp);
    localStorage.setItem(LAST_READ_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}
