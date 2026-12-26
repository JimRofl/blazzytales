import { countStarMaskBits, detectDeviceLanguage, EPISODE_COUNT, type Language } from './i18n';
import type { EpisodeProgress, SaveData } from './types';
import { DEFAULT_FLAME_UPGRADES, sanitizeFlameUpgrades } from './upgrades';

const SAVE_KEY = 'puggy_leap_save_v1';
export const MAX_LEVELS = 15;
export const EPISODE_STARS_TOTAL = MAX_LEVELS * 3;
const memoryFallback = new Map<string, unknown>();

export function isEpisodeCompleted(ep: EpisodeProgress | null | undefined): boolean {
  if (!ep || !Array.isArray(ep.completedLevels)) return false;
  for (let lvl = 1; lvl <= MAX_LEVELS; lvl++) {
    if (!ep.completedLevels.includes(lvl)) return false;
  }
  return true;
}

export function getEpisodeCollectedStars(ep: EpisodeProgress | null | undefined): number {
  if (!ep || !ep.levelStars) return 0;
  let total = 0;
  for (let lvl = 1; lvl <= MAX_LEVELS; lvl++) {
    const count = ep.levelStars[String(lvl)];
    if (typeof count === 'number' && Number.isFinite(count) && count > 0) {
      total += Math.min(3, Math.floor(count));
    }
  }
  return Math.min(EPISODE_STARS_TOTAL, total);
}

export function createDefaultEpisodeProgress(unlockedLevel = 1): EpisodeProgress {
  return {
    unlockedLevel,
    completedLevels: [],
    levelStars: {},
    levelStarMasks: {},
    chestOpened: false,
  };
}

export function createDefaultEpisodes(): Record<string, EpisodeProgress> {
  const episodes: Record<string, EpisodeProgress> = {};
  for (let ep = 1; ep <= EPISODE_COUNT; ep++) {
    episodes[String(ep)] = createDefaultEpisodeProgress(ep === 1 ? 1 : 0);
  }
  return episodes;
}

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 11,
  coins: 0,
  bestLevel: 1,
  unlockedLevel: 1,
  completedLevels: [],
  levelStars: {},
  levelStarMasks: {},
  currentEpisode: 0,
  episodes: createDefaultEpisodes(),
  flameUpgrades: { ...DEFAULT_FLAME_UPGRADES },
  orbsUnlockedCheat: false,
  dungeonPuzzles: 0,
  dungeonPuzzleCompleted: false,
  dungeonDoorOpened: false,
  dungeonSwordClaimed: false,
  muted: false,
  musicVolume: 0.15,
  sfxVolume: 0.15,
  language: 'en',
  languageManual: false,
};

function sanitizeEpisodeProgress(
  raw: Partial<EpisodeProgress> | null | undefined,
  isFirstEpisode: boolean,
  fallbackBestLevel?: number
): EpisodeProgress {
  const src = raw && typeof raw === 'object' ? raw : {};
  const minUnlocked = isFirstEpisode ? 1 : 0;
  const rawUnlocked = Number.isFinite(src.unlockedLevel)
    ? (src.unlockedLevel as number)
    : Number.isFinite(fallbackBestLevel)
      ? (fallbackBestLevel as number)
      : minUnlocked;
  const unlockedLevel = Math.max(minUnlocked, Math.min(MAX_LEVELS, Math.floor(rawUnlocked)));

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

  return {
    unlockedLevel,
    completedLevels: Array.from(completedSet).sort((a, b) => a - b),
    levelStars,
    levelStarMasks,
    chestOpened: Boolean(src.chestOpened),
  };
}

function sanitizeSaveData(raw: Partial<SaveData> | null | undefined): SaveData {
  const src = raw && typeof raw === 'object' ? raw : {};
  const coins = Number.isFinite(src.coins) ? Math.max(0, Math.floor(src.coins as number)) : 0;
  const prevSchemaVersion = Number.isFinite(src.schemaVersion) ? Math.floor(src.schemaVersion as number) : 0;

  const rawEpisodes = src.episodes && typeof src.episodes === 'object' ? src.episodes : null;
  const episodes: Record<string, EpisodeProgress> = {};

  for (let ep = 1; ep <= EPISODE_COUNT; ep++) {
    const epKey = String(ep);
    if (rawEpisodes && rawEpisodes[epKey]) {
      episodes[epKey] = sanitizeEpisodeProgress(rawEpisodes[epKey], ep === 1);
    } else if (ep === 1) {
      // Backward-compatible migration from legacy flat Ep 1 save fields
      episodes[epKey] = sanitizeEpisodeProgress(
        {
          unlockedLevel: src.unlockedLevel,
          completedLevels: src.completedLevels,
          levelStars: src.levelStars,
          levelStarMasks: src.levelStarMasks,
        },
        true,
        src.bestLevel
      );
    } else {
      episodes[epKey] = createDefaultEpisodeProgress(0);
    }
  }

  // Enforce sequential episode unlock on migration from schema < 6 and ensure completed episodes unlock the next episode
  for (let ep = 2; ep <= EPISODE_COUNT; ep++) {
    const prevEp = episodes[String(ep - 1)];
    const currEp = episodes[String(ep)];
    if (isEpisodeCompleted(prevEp)) {
      currEp.unlockedLevel = Math.max(currEp.unlockedLevel, 1);
    } else if (prevSchemaVersion < 6 && currEp.completedLevels.length === 0 && currEp.unlockedLevel <= 1) {
      currEp.unlockedLevel = 0;
    }
  }

  const ep1 = episodes['1'];
  const bestLevel = Math.max(
    ep1.unlockedLevel,
    Number.isFinite(src.bestLevel) ? Math.min(MAX_LEVELS, Math.max(1, Math.floor(src.bestLevel as number))) : 1
  );

  const currentEpisode = Number.isFinite(src.currentEpisode)
    ? Math.max(0, Math.min(EPISODE_COUNT - 1, Math.floor(src.currentEpisode as number)))
    : 0;

  const hasManualOverride = src.languageManual === true && (src.language === 'ru' || src.language === 'en');
  const isLegacyManualRu = src.languageManual === undefined && src.language === 'ru';
  const languageManual = hasManualOverride || isLegacyManualRu;
  const language: Language = languageManual
    ? (src.language === 'ru' ? 'ru' : 'en')
    : detectDeviceLanguage();

  const musicVolume =
    typeof src.musicVolume === 'number' && Number.isFinite(src.musicVolume)
      ? Math.max(0, Math.min(1, src.musicVolume))
      : 0.15;
  const sfxVolume =
    typeof src.sfxVolume === 'number' && Number.isFinite(src.sfxVolume)
      ? Math.max(0, Math.min(1, src.sfxVolume))
      : 0.15;

  const poseBagSet = new Set<number>();
  if (Array.isArray(src.levelCompletePoseBag)) {
    for (const id of src.levelCompletePoseBag) {
      if (typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= 10) {
        poseBagSet.add(id);
      }
    }
  }
  const levelCompletePoseBag = Array.from(poseBagSet);

  const bossPoseBagSet = new Set<number>();
  if (Array.isArray(src.bossDefeatPoseBag)) {
    for (const id of src.bossDefeatPoseBag) {
      if (typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= BOSS_DEFEAT_POSE_COUNT) {
        bossPoseBagSet.add(id);
      }
    }
  }
  const bossDefeatPoseBag = Array.from(bossPoseBagSet);

  const failPoseBagSet = new Set<number>();
  if (Array.isArray(src.levelFailPoseBag)) {
    for (const id of src.levelFailPoseBag) {
      if (typeof id === 'number' && Number.isInteger(id) && id >= 1 && id <= LEVEL_FAIL_POSE_COUNT) {
        failPoseBagSet.add(id);
      }
    }
  }
  const levelFailPoseBag = Array.from(failPoseBagSet);

  const rawUpgrades =
    prevSchemaVersion < 11 && src.flameUpgrades && typeof src.flameUpgrades === 'object'
      ? {
          reload: typeof src.flameUpgrades.reload === 'number' ? Math.max(0, src.flameUpgrades.reload - 1) : 0,
          range: typeof src.flameUpgrades.range === 'number' ? Math.max(0, src.flameUpgrades.range - 1) : 0,
          speed: typeof src.flameUpgrades.speed === 'number' ? Math.max(0, src.flameUpgrades.speed - 1) : 0,
          power: typeof src.flameUpgrades.power === 'number' ? Math.max(0, src.flameUpgrades.power - 1) : 0,
        }
      : src.flameUpgrades;

  return {
    schemaVersion: DEFAULT_SAVE.schemaVersion,
    coins,
    bestLevel,
    unlockedLevel: ep1.unlockedLevel,
    completedLevels: [...ep1.completedLevels],
    levelStars: { ...ep1.levelStars },
    levelStarMasks: { ...ep1.levelStarMasks },
    currentEpisode,
    episodes,
    flameUpgrades: sanitizeFlameUpgrades(rawUpgrades),
    orbsUnlockedCheat: Boolean(src.orbsUnlockedCheat),
    dungeonPuzzles: Number.isFinite(src.dungeonPuzzles)
      ? Math.max(0, Math.floor(src.dungeonPuzzles as number))
      : 0,
    dungeonPuzzleCompleted: Boolean(src.dungeonPuzzleCompleted),
    dungeonDoorOpened: Boolean(src.dungeonDoorOpened),
    dungeonSwordClaimed: Boolean(src.dungeonSwordClaimed),
    muted: Boolean(src.muted),
    musicVolume,
    sfxVolume,
    language,
    languageManual,
    levelCompletePoseBag,
    bossDefeatPoseBag,
    levelFailPoseBag,
  };
}

export const LEVEL_COMPLETE_POSE_COUNT = 10;
export const BOSS_DEFEAT_POSE_COUNT = 3;
export const LEVEL_FAIL_POSE_COUNT = 4;

export function drawNextLevelCompletePose(save: SaveData): number {
  const validBag: number[] = [];
  const seen = new Set<number>();
  if (Array.isArray(save.levelCompletePoseBag)) {
    for (const id of save.levelCompletePoseBag) {
      if (
        typeof id === 'number' &&
        Number.isInteger(id) &&
        id >= 1 &&
        id <= LEVEL_COMPLETE_POSE_COUNT &&
        !seen.has(id)
      ) {
        seen.add(id);
        validBag.push(id);
      }
    }
  }
  const bag =
    validBag.length > 0
      ? validBag
      : Array.from({ length: LEVEL_COMPLETE_POSE_COUNT }, (_, idx) => idx + 1);
  const pickIdx = Math.floor(Math.random() * bag.length);
  const picked = bag.splice(pickIdx, 1)[0];
  save.levelCompletePoseBag = bag;
  return picked;
}

export function drawNextBossDefeatPose(save: SaveData): number {
  const validBag: number[] = [];
  const seen = new Set<number>();
  if (Array.isArray(save.bossDefeatPoseBag)) {
    for (const id of save.bossDefeatPoseBag) {
      if (
        typeof id === 'number' &&
        Number.isInteger(id) &&
        id >= 1 &&
        id <= BOSS_DEFEAT_POSE_COUNT &&
        !seen.has(id)
      ) {
        seen.add(id);
        validBag.push(id);
      }
    }
  }
  const bag =
    validBag.length > 0
      ? validBag
      : Array.from({ length: BOSS_DEFEAT_POSE_COUNT }, (_, idx) => idx + 1);
  const pickIdx = Math.floor(Math.random() * bag.length);
  const picked = bag.splice(pickIdx, 1)[0];
  save.bossDefeatPoseBag = bag;
  return picked;
}

export function drawNextLevelFailPose(save: SaveData): number {
  const validBag: number[] = [];
  const seen = new Set<number>();
  if (Array.isArray(save.levelFailPoseBag)) {
    for (const id of save.levelFailPoseBag) {
      if (
        typeof id === 'number' &&
        Number.isInteger(id) &&
        id >= 1 &&
        id <= LEVEL_FAIL_POSE_COUNT &&
        !seen.has(id)
      ) {
        seen.add(id);
        validBag.push(id);
      }
    }
  }
  const bag =
    validBag.length > 0
      ? validBag
      : Array.from({ length: LEVEL_FAIL_POSE_COUNT }, (_, idx) => idx + 1);
  const pickIdx = Math.floor(Math.random() * bag.length);
  const picked = bag.splice(pickIdx, 1)[0];
  save.levelFailPoseBag = bag;
  return picked;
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

// Keep the path-scoped save used by the standalone Pillowfort SDK in earlier builds.
const storageKey = 'pillowfort:storage:v1:' + (window.location.pathname || 'default');

function readLocalSave(): Partial<SaveData> {
  const records = safeLocalGet<Record<string, Partial<SaveData>>>(storageKey, {});
  return records?.[SAVE_KEY] ?? safeLocalGet<Partial<SaveData>>(SAVE_KEY, {});
}

export function getInitialLanguage(): Language {
  const localSave = readLocalSave();
  if (localSave?.languageManual === true && (localSave.language === 'ru' || localSave.language === 'en')) {
    return localSave.language;
  }
  if (localSave?.languageManual === undefined && localSave?.language === 'ru') {
    return 'ru';
  }
  return detectDeviceLanguage();
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  try {
    if (storage) {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 500));
      const rawSave = await Promise.race([
        storage.get<Partial<SaveData>>(SAVE_KEY),
        timeout,
      ]);
      return sanitizeSaveData(rawSave);
    }
  } catch {
    // Fall back gracefully
  }

  const localSave = readLocalSave();
  return sanitizeSaveData(localSave);
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(SAVE_KEY, data).catch(() => {});
  } else {
    const records = safeLocalGet<Record<string, unknown>>(storageKey, {});
    safeLocalSet(storageKey, { ...records, [SAVE_KEY]: data });
  }
}

export function registerAutoSave(getSnapshot: () => { save: SaveData }): () => void {
  const storage = window.pillowfort?.storage;
  if (!storage?.onAutoSave) {
    const save = () => persistSaveData(getSnapshot().save);
    const timer = window.setInterval(save, 10000);
    window.addEventListener('pagehide', save);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', save);
    };
  }
  return storage.onAutoSave(
    () => {
      const { save } = getSnapshot();
      return {
        [SAVE_KEY]: save,
      };
    },
    { intervalMs: 10000 }
  );
}

export function setTouchControls(_mode: 'playing' | 'menu'): void {
  window.pillowfort?.gamepad?.setControls(null);
}
