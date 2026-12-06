import type { Language } from './i18n';

export type ScreenState =
  | 'title'
  | 'selector'
  | 'settings'
  | 'playing'
  | 'paused'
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

export interface HudState {
  screen: ScreenState;
  language: Language;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  levelIndex: number;
  levelCount: number;
  levelName: string;
  hasKey: boolean;
  starsCollected: number;
  starsTotal: number;
  muted: boolean;
  unlockedLevel: number;
  completedLevels: number[];
  levelStars: Record<string, number>;
  levelStarMasks: Record<string, number>;
  flameCooldown: number;
  flameCooldownMax: number;
  levelBonus?: number;
  bossName?: string;
  bossHp?: number;
  bossMaxHp?: number;
  checkpointsActivated?: number;
  checkpointsTotal?: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    language: Language;
    score: number;
    highScore: number;
    lives: number;
    maxLives: number;
    level: number;
    unlockedLevel: number;
    hasKey: boolean;
    starsCollected: number;
    starsTotal: number;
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
  openSelector(): void;
  openSettings(): void;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestLevel: number;
  unlockedLevel: number;
  completedLevels: number[];
  levelStars: Record<string, number>;
  levelStarMasks: Record<string, number>;
  muted: boolean;
  language: Language;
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
