import { Language, SavedSpace, ThemeMode } from '../types';

const SPACES_KEY = 'umuryango_spaces_v2';
const ACTIVE_SPACE_KEY = 'umuryango_active_space_v2';
const LEGACY_SESSION_KEY = 'umuryango_session_v1';
const LAST_READ_KEY = 'umuryango_last_read_v2';
const LANG_KEY = 'umuryango_lang_v2';
const LANG_CHOSEN_KEY = 'umuryango_lang_chosen_v2';
const THEME_KEY = 'umuryango_theme_v1';
const DEVICE_UID_KEY = 'umuryango_device_uid_v1';

const VALID_LANGS: Language[] = ['rw', 'en', 'fr', 'sw', 'es', 'ar'];

export function getOrCreateLocalUid(): string {
  const existing = localStorage.getItem(DEVICE_UID_KEY);
  if (existing) return existing;
  const generated = `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(DEVICE_UID_KEY, generated);
  return generated;
}

export function loadSavedSpaces(): SavedSpace[] {
  try {
    const raw = localStorage.getItem(SPACES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedSpace[];
      if (Array.isArray(parsed)) {
        return parsed.filter((s) => s && s.familyId && s.spaceName && s.spacePassword && s.uid);
      }
    }
  } catch {
    // ignore
  }

  // Seamless migration from v1 single-session storage if present
  try {
    const legacyRaw = localStorage.getItem(LEGACY_SESSION_KEY);
    if (legacyRaw) {
      const leg = JSON.parse(legacyRaw) as {
        familyCode?: string;
        familyId?: string;
        jitsiRoomId?: string;
        uid?: string;
        name?: string;
        avatarColor?: string;
        avatarEmoji?: string;
        roleLabel?: string;
        demoMode?: boolean;
      };
      if (leg.familyCode && leg.familyId && leg.uid && leg.name) {
        const migrated: SavedSpace = {
          familyId: leg.familyId,
          spaceName: leg.familyCode,
          spacePassword: leg.familyCode,
          jitsiRoomId: leg.jitsiRoomId || `UmuryangoSpace-${leg.familyId.slice(4, 16)}`,
          uid: leg.uid,
          name: leg.name,
          avatarColor: leg.avatarColor || 'emerald',
          avatarEmoji: leg.avatarEmoji || '',
          roleLabel: leg.roleLabel || '',
          isCreator: false,
          requireApproval: false,
          approvalStatus: 'approved',
          demoMode: Boolean(leg.demoMode),
          joinedAt: Date.now(),
        };
        saveSpaces([migrated]);
        setActiveSpaceId(migrated.familyId);
        return [migrated];
      }
    }
  } catch {
    // ignore
  }

  return [];
}

export function saveSpaces(spaces: SavedSpace[]): void {
  localStorage.setItem(SPACES_KEY, JSON.stringify(spaces));
}

export function upsertSavedSpace(space: SavedSpace): SavedSpace[] {
  const existing = loadSavedSpaces();
  const idx = existing.findIndex((s) => s.familyId === space.familyId);
  const next = [...existing];
  if (idx >= 0) {
    next[idx] = space;
  } else {
    next.unshift(space);
  }
  saveSpaces(next);
  setActiveSpaceId(space.familyId);
  return next;
}

export function removeSavedSpace(familyId: string): SavedSpace[] {
  const next = loadSavedSpaces().filter((s) => s.familyId !== familyId);
  saveSpaces(next);
  if (getActiveSpaceId() === familyId) {
    setActiveSpaceId(next[0]?.familyId || null);
  }
  return next;
}

export function getActiveSpaceId(): string | null {
  return localStorage.getItem(ACTIVE_SPACE_KEY);
}

export function setActiveSpaceId(familyId: string | null): void {
  if (familyId) {
    localStorage.setItem(ACTIVE_SPACE_KEY, familyId);
  } else {
    localStorage.removeItem(ACTIVE_SPACE_KEY);
  }
}

export function loadActiveSpace(): SavedSpace | null {
  const spaces = loadSavedSpaces();
  if (spaces.length === 0) return null;
  const activeId = getActiveSpaceId();
  return spaces.find((s) => s.familyId === activeId) || spaces[0];
}

export function hasChosenLanguage(): boolean {
  return localStorage.getItem(LANG_CHOSEN_KEY) === '1';
}

export function loadPreferredLanguage(): Language {
  const saved = localStorage.getItem(LANG_KEY) as Language | null;
  if (saved && VALID_LANGS.includes(saved)) return saved;
  const legacy = localStorage.getItem('umuryango_lang_v1') as Language | null;
  if (legacy && VALID_LANGS.includes(legacy)) return legacy;
  return 'rw';
}

export function savePreferredLanguage(lang: Language, markChosen = true): void {
  localStorage.setItem(LANG_KEY, lang);
  if (markChosen) localStorage.setItem(LANG_CHOSEN_KEY, '1');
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

export function getLastReadMap(familyId: string): Record<string, number> {
  try {
    const all = JSON.parse(localStorage.getItem(LAST_READ_KEY) || '{}') as Record<
      string,
      Record<string, number>
    >;
    return all[familyId] || {};
  } catch {
    return {};
  }
}

export function markRoomRead(
  familyId: string,
  roomId: string,
  timestamp: number = Date.now()
): void {
  try {
    const all = JSON.parse(localStorage.getItem(LAST_READ_KEY) || '{}') as Record<
      string,
      Record<string, number>
    >;
    const map = all[familyId] || {};
    map[roomId] = Math.max(map[roomId] || 0, timestamp);
    all[familyId] = map;
    localStorage.setItem(LAST_READ_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}
