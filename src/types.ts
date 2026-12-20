import type { Language } from './i18n';

export type ScreenState =
  | 'title'
  | 'selector'
  | 'settings'
  | 'stories'
  | 'character'
  | 'playing'
  | 'paused'
  | 'level_settings'
  | 'level_clear'
  | 'gameover'
  | 'victory';

export interface PlayerSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  onGround: boolean;
  facingRight: boolean;
  anim?: string | null;
  texture?: string | null;
}

export interface FlameStats {
  range: number;
  cooldown: number;
  speed: number;
  damage: number;
}

export interface EpisodeProgress {
  unlockedLevel: number;
  completedLevels: number[];
  levelStars: Record<string, number>;
  levelStarMasks: Record<string, number>;
  chestOpened?: boolean;
}

export interface HudState {
  screen: ScreenState;
  language: Language;
  coins: number;
  lives: number;
  maxLives: number;
  episodeIndex: number;
  episodeCount: number;
  levelIndex: number;
  levelCount: number;
  levelName: string;
  hasKey: boolean;
  starsCollected: number;
  starsTotal: number;
  totalCollectedStars: number;
  episodeStars: number;
  episodeStarsTotal: number;
  episodeChestOpened: boolean;
  shouldPlayChestOpen: boolean;
  orbsUnlockedCheat: boolean;
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
  unlockedLevel: number;
  completedLevels: number[];
  levelStars: Record<string, number>;
  levelStarMasks: Record<string, number>;
  flameCooldown: number;
  flameCooldownMax: number;
  bossName?: string;
  bossHp?: number;
  bossMaxHp?: number;
  checkpointsActivated?: number;
  checkpointsTotal?: number;
  levelClearPrevStars?: number;
  levelClearTotalStars?: number;
  levelClearPose?: number;
  bossDefeatPose?: number;
  levelClearRunId?: number;
  levelFailPose?: number;
  levelFailRunId?: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    language: Language;
    coins: number;
    lives: number;
    maxLives: number;
    episode: number;
    episodeCount: number;
    level: number;
    unlockedLevel: number;
    hasKey: boolean;
    starsCollected: number;
    starsTotal: number;
    totalCollectedStars: number;
    episodeStars: number;
    episodeStarsTotal: number;
    episodeChestOpened: boolean;
    orbsUnlockedCheat: boolean;
    musicVolume: number;
    sfxVolume: number;
    levelStars: Record<string, number>;
    levelStarMasks: Record<string, number>;
    flameStats?: FlameStats;
    flameCooldown?: number;
    enemiesDefeated?: number;
    enemiesRemaining?: number;
    bossHp?: number;
    bossMaxHp?: number;
    checkpointsActivated?: number;
    player: PlayerSnapshot;
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  restart(): void;
  loadLevel(index: number): void;
  selectEpisode(episodeIndex: number): void;
  openSelector(): void;
  openSettings(): void;
  openLevelSettings?(): void;
  openStories(): void;
  openCharacter(): void;
  unlockAllOrbs(): void;
  setFlameStats?(stats: Partial<FlameStats>): FlameStats;
  triggerLevelComplete?(prevStars?: number, totalStars?: number): void;
  triggerLevelFail?(): void;
}

export interface SaveData {
  schemaVersion: number;
  coins: number;
  bestLevel: number;
  unlockedLevel: number;
  completedLevels: number[];
  levelStars: Record<string, number>;
  levelStarMasks: Record<string, number>;
  currentEpisode: number;
  episodes: Record<string, EpisodeProgress>;
  orbsUnlockedCheat?: boolean;
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
  language: Language;
  languageManual?: boolean;
  levelCompletePoseBag?: number[];
  bossDefeatPoseBag?: number[];
  levelFailPoseBag?: number[];
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | unknown | void | Promise<Record<string, unknown> | unknown | void>,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: Record<string, unknown> | null): void;
      };
      multiplayer?: unknown;
    };
  }
}
