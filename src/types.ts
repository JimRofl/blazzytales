import type { Language } from './i18n';

export type ScreenState =
  | 'title'
  | 'selector'
  | 'editor'
  | 'settings'
  | 'stories'
  | 'dungeon'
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

export type FlameUpgradeId = 'reload' | 'range' | 'speed' | 'power';

export interface FlameUpgrades {
  reload: number;
  range: number;
  speed: number;
  power: number;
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
  dungeonPuzzles: number;
  dungeonPuzzleCompleted: boolean;
  dungeonDoorOpened: boolean;
  dungeonSwordClaimed: boolean;
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
  unlockedLevel: number;
  completedLevels: number[];
  levelStars: Record<string, number>;
  levelStarMasks: Record<string, number>;
  flameCooldown: number;
  flameCooldownMax: number;
  flameUpgrades: FlameUpgrades;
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
  isCustomLevel?: boolean;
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
    dungeonPuzzles: number;
    dungeonPuzzleCompleted: boolean;
    dungeonDoorOpened: boolean;
    dungeonSwordClaimed: boolean;
    musicVolume: number;
    sfxVolume: number;
    levelStars: Record<string, number>;
    levelStarMasks: Record<string, number>;
    flameStats?: FlameStats;
    flameUpgrades?: FlameUpgrades;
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
  openEditor?(): void;
  openSettings(): void;
  openLevelSettings?(): void;
  openStories(): void;
  openDungeon(): void;
  openCharacter(): void;
  unlockAllOrbs(): void;
  setDungeonPuzzles?(count: number): void;
  openDungeonPuzzleBoard?(): void;
  completeDungeonPuzzle?(): void;
  setDungeonStage?(stage: string): void;
  buyFlameUpgrade?(id: FlameUpgradeId): boolean;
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
  flameUpgrades?: FlameUpgrades;
  orbsUnlockedCheat?: boolean;
  dungeonPuzzles?: number;
  dungeonPuzzleCompleted?: boolean;
  dungeonDoorOpened?: boolean;
  dungeonSwordClaimed?: boolean;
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
  }
}
