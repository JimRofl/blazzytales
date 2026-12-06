import { countStarMaskBits, type Language } from './i18n';
import type { SaveData } from './types';

const SAVE_KEY = 'puggy_leap_save_v1';
const HIGH_SCORE_KEY = 'high_score';
const MAX_LEVELS = 9;
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 3,
  highScore: 0,
  bestLevel: 1,
  unlockedLevel: 1,
  completedLevels: [],
  levelStars: {},
  levelStarMasks: {},
  muted: false,
  language: 'en',
};

function sanitizeSaveData(raw: Partial<SaveData> | null | undefined, extraHigh = 0): SaveData {
  const src = raw && typeof raw === 'object' ? raw : {};
  const highScore = Math.max(
    Number.isFinite(src.highScore) ? (src.highScore as number) : 0,
    Number.isFinite(extraHigh) ? extraHigh : 0
  );
  const rawUnlocked = Number.isFinite(src.unlockedLevel)
    ? (src.unlockedLevel as number)
    : Number.isFinite(src.bestLevel)
      ? (src.bestLevel as number)
      : 1;
  const unlockedLevel = Math.max(1, Math.min(MAX_LEVELS, Math.floor(rawUnlocked)));
  const bestLevel = Math.max(
    unlockedLevel,
    Number.isFinite(src.bestLevel) ? Math.min(MAX_LEVELS, Math.max(1, Math.floor(src.bestLevel as number))) : 1
  );

  const completedSet = new Set<number>();
  if (Array.isArray(src.completedLevels)) {
    for (const id of src.completedLevels) {
      if (typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= MAX_LEVELS) {
        completedSet.add(id);
      }
    }
  }

  const levelStarMasks: Record<string, number> = {};
  if (src.levelStarMasks && typeof src.levelStarMasks === 'object') {
    for (const [k, v] of Object.entries(src.levelStarMasks)) {
      const numId = Number(k);
      if (Number.isInteger(numId) && numId >= 1 && numId <= MAX_LEVELS && typeof v === 'number' && Number.isFinite(v)) {
        levelStarMasks[String(numId)] = Math.floor(v) & 0b111;
      }
    }
  }

  const levelStars: Record<string, number> = {};
  if (src.levelStars && typeof src.levelStars === 'object') {
    for (const [k, v] of Object.entries(src.levelStars)) {
      const numId = Number(k);
      if (Number.isInteger(numId) && numId >= 1 && numId <= MAX_LEVELS && typeof v === 'number' && Number.isFinite(v)) {
        const clamped = Math.max(0, Math.min(3, Math.floor(v)));
        const key = String(numId);
        if (levelStarMasks[key] === undefined && clamped > 0) {
          levelStarMasks[key] = (1 << clamped) - 1;
        }
      }
    }
  }

  for (const [key, mask] of Object.entries(levelStarMasks)) {
    levelStars[key] = countStarMaskBits(mask);
  }

  const language: Language = src.language === 'ru' ? 'ru' : 'en';

  return {
    schemaVersion: DEFAULT_SAVE.schemaVersion,
    highScore,
    bestLevel,
    unlockedLevel,
    completedLevels: Array.from(completedSet).sort((a, b) => a - b),
    levelStars,
    levelStarMasks,
    muted: Boolean(src.muted),
    language,
  };
}

function safeLocalGet<T>(key: string, fallback: T): T {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        return JSON.parse(raw) as T;
      }
    }
  } catch {
    // Sandboxed iframes throw SecurityError on localStorage
  }
  return memoryFallback.has(key) ? (memoryFallback.get(key) as T) : fallback;
}

function safeLocalSet(key: string, value: unknown): void {
  memoryFallback.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore SecurityError in sandboxed iframes
  }
}

export function getInitialLanguage(): Language {
  const localSave = safeLocalGet<Partial<SaveData>>(SAVE_KEY, {});
  return localSave?.language === 'ru' ? 'ru' : 'en';
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  try {
    if (storage) {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 500));
      const [rawSave, rawHigh] = await Promise.race([
        Promise.all([storage.get<Partial<SaveData>>(SAVE_KEY), storage.get<number>(HIGH_SCORE_KEY, 0)]),
        timeout.then(() => [null, 0] as const),
      ]);
      return sanitizeSaveData(rawSave, rawHigh ?? 0);
    }
  } catch {
    // Fall back gracefully
  }

  const localSave = safeLocalGet<Partial<SaveData>>(SAVE_KEY, {});
  const localHigh = safeLocalGet<number>(HIGH_SCORE_KEY, 0);
  return sanitizeSaveData(localSave, localHigh);
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(SAVE_KEY, data).catch(() => {});
    void storage.set(HIGH_SCORE_KEY, data.highScore).catch(() => {});
  } else {
    safeLocalSet(SAVE_KEY, data);
    safeLocalSet(HIGH_SCORE_KEY, data.highScore);
  }
}

export function registerAutoSave(getSnapshot: () => { save: SaveData }): () => void {
  const storage = window.pillowfort?.storage;
  if (!storage?.onAutoSave) {
    return () => {};
  }
  return storage.onAutoSave(
    () => {
      const { save } = getSnapshot();
      return {
        [SAVE_KEY]: save,
        [HIGH_SCORE_KEY]: save.highScore,
      };
    },
    { intervalMs: 10000 }
  );
}

export function setTouchControls(_mode: 'playing' | 'menu'): void {
  window.pillowfort?.gamepad?.setControls(null);
}
