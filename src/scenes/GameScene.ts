import { packs, Pack, createAnimations } from './packs';
import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { computeSafeZoneCoverScale, getLogicalSize, getRenderDpr } from '../display';
import { gameBus } from '../events';
import {
  countStarMaskBits,
  detectDeviceLanguage,
  EPISODE_COUNT,
  getEpisodeDef,
  getLevelName,
  getTranslations,
  type Translations,
} from '../i18n';
import { getLevelDef, LEVELS, type LevelDef, type PointDef } from '../levels';
import {
  createDefaultEpisodeProgress,
  createDefaultEpisodes,
  DEFAULT_SAVE,
  drawNextBossDefeatPose,
  drawNextLevelCompletePose,
  drawNextLevelFailPose,
  EPISODE_STARS_TOTAL,
  getEpisodeCollectedStars,
  getInitialLanguage,
  isEpisodeCompleted,
  persistSaveData,
  registerAutoSave,
  setTouchControls,
} from '../platform';
import { resetTouchInput, touchInputState } from '../touchInput';
import type {
  EpisodeProgress,
  FlameStats,
  FlameUpgradeId,
  FlameUpgrades,
  HudState,
  SaveData,
  ScreenState,
} from '../types';
import {
  computeFlameStatsFromUpgrades,
  DEFAULT_FLAME_UPGRADES,
  getFlameUpgradeNextCost,
  MAX_FLAME_UPGRADE_LEVEL,
  sanitizeFlameUpgrades,
} from '../upgrades';

const GRAVITY_Y = 1280;
const MOVE_SPEED = 248;
const GROUND_ACCEL = 1950;
const AIR_ACCEL = 1450;
const JUMP_VY = -575;
const COYOTE_TIME = 0.115;
const JUMP_BUFFER_TIME = 0.125;
const DRAGON_SCALE = 0.155;
const DRAGON_RUN_SCALE_MULT = 1.085;
const DRAGON_JUMP_SCALE_MULT = 1.235;
const DRAGON_BODY_W = 180;
const DRAGON_BODY_H = 310;
const DOOR_SCALE = 0.36;
const DOOR_GROUND_SINK = 6;
const DOOR_LEFT_HINGE_OFFSET = (58 - 128) * DOOR_SCALE;
const DOOR_RIGHT_HINGE_OFFSET = (198 - 128) * DOOR_SCALE;
const DOOR_LOCK_Y_OFFSET = (256 - 159.5) * DOOR_SCALE;
const CHECKPOINT_POLE_SCALE = 0.62;
const CHECKPOINT_GROUND_SINK = 5;
const CHECKPOINT_FLAG_SCALE = 0.165;
const CHECKPOINT_FLAG_STRIPS = 20;
const CHECKPOINT_FLAG_ATTACH_X = 1.2;
const CHECKPOINT_FLAG_TOP_OFFSET = 68.5;
const CHECKPOINT_FLAG_LOW_OFFSET = 30.5;
const BAT_SCALE = 0.145;
const BAT_ANIM_SCALE = BAT_SCALE * 1.146;
const BOSS_SCALE = 0.245;
const BOSS_ANIM_SCALE_MULT = 1.43;
const BOSS_JUMP_ANIM_SCALE_MULT = 1.18;
const BOSS_GRAVITY = 1280;
const BOSS_ANTI_CAMP_SEC = 3.0;
const BOSS_BODY_W = 280;
const BOSS_BODY_H = 310;
const DEFAULT_MAX_LIVES = 3;
const DEFAULT_FLAME_STATS: FlameStats = {
  range: 152, // 50% of previous 304.5px range
  cooldown: 3.0,
  speed: 145, // 50% of previous 290 px/s speed
  damage: 1,
};
const HEDGEHOG_MAX_HP = 1;
const BAT_MAX_HP = 2;
const ARMADILLO_MAX_HP = 2;
const ECHIDNA_MAX_HP = 3;
const ENEMY_HP_BAR_W = 34;
const ENEMY_HP_BAR_H = 4;
const HEART_DROP_CHANCE = 0.25;
const COIN_DROP_CHANCE = 0.25;
const HEDGEHOG_COIN_VALUE = 1;
const BAT_COIN_VALUE = 3;
const ARMADILLO_COIN_VALUE = 3;
const ECHIDNA_COIN_VALUE = 3;
const DROP_LIFETIME = 10.0;
const DROP_BLINK_START = 8.0;
const WALL_TILE_SIZE = 64;
const WALL_TILE_SCALE = WALL_TILE_SIZE / 246;
const ARMADILLO_WALK_SCALE = 0.28;
const ARMADILLO_BALL_SCALE = 0.21;
const ECHIDNA_SCALE = 0.28;
const ECHIDNA_NEEDLE_SPEED = 245;
const ECHIDNA_NEEDLE_COUNT = 8;
const ECHIDNA_NEEDLE_LIFETIME = 1.65;
const SPIKE_SCALE = 0.34;
const SPIKE_WARN_SEC = 0.45;
const SPIKE_RETRACT_SEC = 0.25;

interface FlameTrailNode {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  phase: number;
}

interface ActiveFlame {
  sprite: Phaser.Physics.Arcade.Sprite;
  aura: Phaser.GameObjects.Image;
  core: Phaser.GameObjects.Image;
  trail: FlameTrailNode[];
  dir: 1 | -1;
  spawnX: number;
  spawnY: number;
  maxRange: number;
  speed: number;
  damage: number;
  powerScale: number;
  speedFactor: number;
  baseScaleX: number;
  baseScaleY: number;
  age: number;
  seed: number;
  emberTimer: number;
  smokeTimer: number;
  dissipating: boolean;
  dissipateTimer: number;
  dissipateDuration: number;
  vx: number;
}

interface MovingPlatformRuntime {
  sprite: Phaser.Physics.Arcade.Image;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  speed: number;
  progress: number;
  dir: 1 | -1;
  prevX: number;
  prevY: number;
  deltaX: number;
  deltaY: number;
}

interface HedgehogRuntime {
  sprite: Phaser.Physics.Arcade.Sprite;
  minX: number;
  maxX: number;
  speed: number;
  dir: 1 | -1;
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  hpBarBg: Phaser.GameObjects.Rectangle;
  hpBarFill: Phaser.GameObjects.Rectangle;
}

interface BatRuntime {
  sprite: Phaser.Physics.Arcade.Sprite;
  minX: number;
  maxX: number;
  baseY: number;
  speed: number;
  ampY: number;
  freqY: number;
  phase: number;
  patrolPhase: number;
  prevX: number;
  prevY: number;
  dir: 1 | -1;
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  hpBarBg: Phaser.GameObjects.Rectangle;
  hpBarFill: Phaser.GameObjects.Rectangle;
}

interface ArmadilloRuntime {
  sprite: Phaser.Physics.Arcade.Sprite;
  minX: number;
  maxX: number;
  groundY: number;
  speed: number;
  dir: 1 | -1;
  state: 'walking' | 'curled';
  stateTimer: number;
  walkDuration: number;
  curlDuration: number;
  wobblePhase: number;
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  hpBarBg: Phaser.GameObjects.Rectangle;
  hpBarFill: Phaser.GameObjects.Rectangle;
}

interface EchidnaRuntime {
  sprite: Phaser.Physics.Arcade.Sprite;
  minX: number;
  maxX: number;
  groundY: number;
  speed: number;
  dir: 1 | -1;
  wobblePhase: number;
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  hpBarBg: Phaser.GameObjects.Rectangle;
  hpBarFill: Phaser.GameObjects.Rectangle;
}

interface EchidnaNeedleRuntime {
  sprite: Phaser.Physics.Arcade.Image;
  age: number;
  maxAge: number;
}

interface RetractableSpikeRuntime {
  sprite: Phaser.GameObjects.Image;
  socket: Phaser.GameObjects.Image;
  x: number;
  y: number;
  upDuration: number;
  downDuration: number;
  timer: number;
  phase: 'down' | 'warning' | 'up' | 'retracting';
  activeHurt: boolean;
}

interface SecretWallRuntime {
  x: number;
  y: number;
  width: number;
  height: number;
  tiles: Phaser.GameObjects.Image[];
  revealed: boolean;
  currentAlpha: number;
}

interface ClimbRopeRuntime {
  x: number;
  topY: number;
  bottomY: number;
}

interface ThornPitRuntime {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface HeartDropRuntime {
  sprite: Phaser.Physics.Arcade.Image;
  age: number;
  maxAge: number;
}

interface CoinDropRuntime {
  sprite: Phaser.Physics.Arcade.Image;
  value: number;
  age: number;
  maxAge: number;
}

type BossState =
  | 'idle'
  | 'telegraph'
  | 'charge'
  | 'jump_windup'
  | 'jump_run'
  | 'jump_air'
  | 'jump_land'
  | 'recover';

interface BossRuntime {
  name: string;
  sprite: Phaser.Physics.Arcade.Sprite;
  minX: number;
  maxX: number;
  groundY: number;
  hp: number;
  maxHp: number;
  chargeSpeed: number;
  triggerX: number;
  state: BossState;
  stateTimer: number;
  hitFlashTimer: number;
  dustTimer: number;
  snortTimer: number;
  dir: 1 | -1;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  jumpRamCooldown: number;
  engaged: boolean;
}

interface CheckpointRuntime {
  x: number;
  y: number;
  baseY: number;
  flagLowY: number;
  flagTopY: number;
  pole: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  flagStrips: Phaser.GameObjects.Image[];
  zone: Phaser.GameObjects.Zone;
  activated: boolean;
  raiseProgress: number;
  unfurlProgress: number;
  wavePhase: number;
  gustBoost: number;
  hoistSparkleTimer: number;
}

interface RockDropperRuntime {
  x: number;
  spawnY: number;
  warnY: number;
  intervalSec: number;
  timerSec: number;
  fallSpeed: number;
  warningActive: boolean;
  warnIcon: Phaser.GameObjects.Image;
  warnLine: Phaser.GameObjects.Rectangle;
}

interface MushroomRuntime {
  sprite: Phaser.Physics.Arcade.Image;
  bounceVy: number;
  cooldown: number;
}

interface BossRainDrop {
  u: number; // normalized X [0..1]
  v: number; // normalized Y [0..1]
  len: number;
  speed: number;
  alpha: number;
}

interface BossLightningBolt {
  segments: Array<{ x1: number; y1: number; x2: number; y2: number; width: number }>;
  elapsed: number;
  duration: number;
  peakAlpha: number;
  doubleFlash: boolean;
}

interface BossArenaFxState {
  stormGlow: Phaser.GameObjects.Image;
  flashOverlay: Phaser.GameObjects.Rectangle;
  rainGfx: Phaser.GameObjects.Graphics;
  lightningGfx: Phaser.GameObjects.Graphics;
  emberEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  rainDrops: BossRainDrop[];
  activeBolt: BossLightningBolt | null;
  nextStrikeTimer: number;
  elapsed: number;
  visLeft: number;
  visTop: number;
  visW: number;
  visH: number;
}

export class GameScene extends Phaser.Scene {
  private saveData: SaveData = {
    ...DEFAULT_SAVE,
    completedLevels: [],
    levelStars: {},
    levelStarMasks: {},
    currentEpisode: 0,
    episodes: createDefaultEpisodes(),
    language: getInitialLanguage(),
    languageManual: false,
  };
  private audio!: AudioManager;
  private unsubscribeAutoSave?: () => void;

  // State
  private screen: ScreenState = 'title';
  private episodeIndex = 0;
  private levelIndex = 0;
  private levelBuildId = 0;
  private lives = DEFAULT_MAX_LIVES;
  private maxLives = DEFAULT_MAX_LIVES;
  private flameStats: FlameStats = { ...DEFAULT_FLAME_STATS };
  private hasKey = false;
  private starsCollected = 0;
  private starsTotal = 0;
  private runStarMask = 0;
  private levelStartStarMask = 0;
  private lastLevelClearPrevStars = 0;
  private lastLevelClearTotalStars = 0;
  private lastLevelClearPose = 1;
  private lastBossDefeatPose = 1;
  private levelClearRunId = 0;
  private lastLevelFailPose = 1;
  private levelFailRunId = 0;
  private enemiesDefeated = 0;
  private celebrating = false;
  private invulnTimer = 0;
  private respawnTimer = 0;
  private baseZoom = 1.65;
  private zoomPulseActive = false;
  private activeCheckpoint: PointDef | null = null;
  private pendingChestOpenEpisode: number | null = null;

  // Player & motion helpers
  private player!: Phaser.Physics.Arcade.Sprite;
  private facingDir: 1 | -1 = 1;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private wasOnGround = false;
  private jumpHeld = false;
  private activeMovingPlatform: MovingPlatformRuntime | null = null;
  private playerPrevLeft = 0;
  private playerPrevRight = 0;
  private playerPrevBottom = 0;
  private playerPlatformId: number | null = null;
  private playerSamePlatformTimer = 0;
  private lastJumpPressed = false;
  private lastFlamePressed = false;
  private lastPausePressed = false;
  private flameCooldown = 0;
  private flameInputSuppressTimer = 0;
  private flameAnimTimer = 0;
  private flameAnimDuration = 0.34;
  private pendingFlameShot = false;
  private pendingFlameDelay = 0;
  private flameMouthEmberTimer = 0;
  private flameMouthGlow?: Phaser.GameObjects.Image;
  private airborneAnimGrace = 0;
  private animTime = 0;
  private idleBlinkTimer = 2.6;
  private idleBlinkActive = 0;
  private runStepDustTimer = 0;
  private runStepSoundTimer = 0;
  private runStepAlt = false;
  private landAnimTimer = 0;
  private runStopping = false;
  private isClimbingRope = false;
  private activeRope: ClimbRopeRuntime | null = null;
  private ropeReleaseCooldown = 0;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    f: Phaser.Input.Keyboard.Key;
    x: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    p: Phaser.Input.Keyboard.Key;
    esc: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
  };

  // World & parallax
  private bgImage?: Phaser.GameObjects.Image;
  private bgSky?: Phaser.GameObjects.TileSprite;
  private bgMid?: Phaser.GameObjects.TileSprite;
  private bgOverlay?: Phaser.GameObjects.Rectangle;
  private bgAvailX = 0;
  private bgAvailY = 0;
  private levelGroup?: Phaser.GameObjects.Group;
  private platformGroup?: Phaser.Physics.Arcade.StaticGroup;
  private solidWallGroup?: Phaser.Physics.Arcade.StaticGroup;
  private secretWalls: SecretWallRuntime[] = [];
  private climbRopes: ClimbRopeRuntime[] = [];
  private thornPits: ThornPitRuntime[] = [];
  private staticCoinGroup?: Phaser.Physics.Arcade.Group;
  private startPlatformImgs: Phaser.GameObjects.Image[] = [];
  private startPlatformCollider?: Phaser.GameObjects.Zone;
  private startPlatformBounds?: { minX: number; maxX: number; y: number };
  private startPlatformDisappeared = false;
  private movingPlatforms: MovingPlatformRuntime[] = [];
  private mushrooms: MushroomRuntime[] = [];
  private hedgehogs: HedgehogRuntime[] = [];
  private bats: BatRuntime[] = [];
  private armadillos: ArmadilloRuntime[] = [];
  private echidnas: EchidnaRuntime[] = [];
  private needleGroup?: Phaser.Physics.Arcade.Group;
  private echidnaNeedles: EchidnaNeedleRuntime[] = [];
  private retractableSpikes: RetractableSpikeRuntime[] = [];
  private checkpoints: CheckpointRuntime[] = [];
  private boss?: BossRuntime;
  private rockDroppers: RockDropperRuntime[] = [];
  private rockGroup?: Phaser.Physics.Arcade.Group;
  private starGroup?: Phaser.Physics.Arcade.Group;
  private flameGroup?: Phaser.Physics.Arcade.Group;
  private activeFlames: ActiveFlame[] = [];
  private heartDropGroup?: Phaser.Physics.Arcade.Group;
  private heartDrops: HeartDropRuntime[] = [];
  private coinDropGroup?: Phaser.Physics.Arcade.Group;
  private coinDrops: CoinDropRuntime[] = [];
  private keySprite?: Phaser.Physics.Arcade.Sprite;
  private doorSprite?: Phaser.Physics.Arcade.Sprite;
  private doorGlow?: Phaser.GameObjects.Image;
  private doorAura?: Phaser.GameObjects.Image;
  private doorLeafLeft?: Phaser.GameObjects.Image;
  private doorLeafRight?: Phaser.GameObjects.Image;
  private doorLock?: Phaser.GameObjects.Image;
  private doorExitProp?: Phaser.GameObjects.Image;
  private doorExitHalo?: Phaser.GameObjects.Image;
  private startHintText?: Phaser.GameObjects.Text;
  private ambientEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private bossArenaFx?: BossArenaFxState;

  // Resize & event handlers
  private resizeHandler?: () => void;
  private customLevelDef: LevelDef | null = null;
  private isCustomLevel = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  private getCurrentLevel(idx = this.levelIndex): LevelDef {
    if (this.isCustomLevel && this.customLevelDef) {
      return this.customLevelDef;
    }
    return getLevelDef(this.episodeIndex, idx);
  }

  private get t(): Translations {
    return getTranslations(this.saveData.language);
  }

  private getEpisodeProgress(epIdx = this.episodeIndex): EpisodeProgress {
    const clamped = Phaser.Math.Clamp(epIdx, 0, EPISODE_COUNT - 1);
    const key = String(clamped + 1);
    if (!this.saveData.episodes) {
      this.saveData.episodes = createDefaultEpisodes();
    }
    if (!this.saveData.episodes[key]) {
      this.saveData.episodes[key] = createDefaultEpisodeProgress(clamped === 0 ? 1 : 0);
    }
    return this.saveData.episodes[key];
  }

  private syncLegacySaveFields(): void {
    const ep1 = this.getEpisodeProgress(0);
    this.saveData.unlockedLevel = ep1.unlockedLevel;
    this.saveData.bestLevel = Math.max(this.saveData.bestLevel, ep1.unlockedLevel);
    this.saveData.completedLevels = [...ep1.completedLevels];
    this.saveData.levelStars = { ...ep1.levelStars };
    this.saveData.levelStarMasks = { ...ep1.levelStarMasks };
    this.saveData.currentEpisode = this.episodeIndex;
  }

  private syncDocumentLanguage(): void {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.saveData.language;
      document.title = this.t.gameTitle;
    }
  }

  public init(data?: { save?: SaveData }): void {
    if (data?.save) {
      const episodes: Record<string, EpisodeProgress> = createDefaultEpisodes();
      if (data.save.episodes && typeof data.save.episodes === 'object') {
        for (let ep = 1; ep <= EPISODE_COUNT; ep++) {
          const k = String(ep);
          const rawEp = data.save.episodes[k];
          if (rawEp) {
            episodes[k] = {
              unlockedLevel: rawEp.unlockedLevel ?? (ep === 1 ? 1 : 0),
              completedLevels: [...(rawEp.completedLevels ?? [])],
              levelStars: { ...(rawEp.levelStars ?? {}) },
              levelStarMasks: { ...(rawEp.levelStarMasks ?? {}) },
              chestOpened: Boolean(rawEp.chestOpened),
            };
          }
        }
      } else {
        episodes['1'] = {
          unlockedLevel: data.save.unlockedLevel ?? 1,
          completedLevels: [...(data.save.completedLevels ?? [])],
          levelStars: { ...(data.save.levelStars ?? {}) },
          levelStarMasks: { ...(data.save.levelStarMasks ?? {}) },
          chestOpened: false,
        };
      }
      this.saveData = {
        ...DEFAULT_SAVE,
        ...data.save,
        completedLevels: [...episodes['1'].completedLevels],
        levelStars: { ...episodes['1'].levelStars },
        levelStarMasks: { ...episodes['1'].levelStarMasks },
        currentEpisode: Phaser.Math.Clamp(data.save.currentEpisode ?? 0, 0, EPISODE_COUNT - 1),
        episodes,
        flameUpgrades: sanitizeFlameUpgrades(data.save.flameUpgrades),
        language: data.save.language === 'ru' ? 'ru' : 'en',
        languageManual: Boolean(data.save.languageManual),
      };
    } else {
      this.saveData.flameUpgrades = sanitizeFlameUpgrades(this.saveData.flameUpgrades);
    }
    this.syncDocumentLanguage();
    this.screen = 'title';
    this.episodeIndex = Phaser.Math.Clamp(this.saveData.currentEpisode ?? 0, 0, EPISODE_COUNT - 1);
    this.levelIndex = 0;
    this.maxLives = DEFAULT_MAX_LIVES;
    this.lives = this.maxLives;
    this.flameStats = computeFlameStatsFromUpgrades(
      sanitizeFlameUpgrades(this.saveData.flameUpgrades)
    );
    this.hasKey = false;
    this.starsCollected = 0;
    this.starsTotal = 0;
    this.runStarMask = 0;
    this.enemiesDefeated = 0;
    this.celebrating = false;
    this.invulnTimer = 0;
    this.respawnTimer = 0;
    this.activeCheckpoint = null;
    this.pendingChestOpenEpisode = null;
    this.facingDir = 1;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.wasOnGround = false;
    this.activeMovingPlatform = null;
    this.playerPrevLeft = 0;
    this.playerPrevRight = 0;
    this.playerPrevBottom = 0;
    this.playerPlatformId = null;
    this.playerSamePlatformTimer = 0;
    this.zoomPulseActive = false;
    this.lastJumpPressed = false;
    this.lastFlamePressed = false;
    this.lastPausePressed = false;
    this.flameCooldown = 0;
    this.flameAnimTimer = 0;
    this.flameAnimDuration = 0.34;
    this.pendingFlameShot = false;
    this.pendingFlameDelay = 0;
    this.flameMouthEmberTimer = 0;
    this.flameMouthGlow = undefined;
    this.airborneAnimGrace = 0;
    this.animTime = 0;
    this.idleBlinkTimer = 2.6;
    this.idleBlinkActive = 0;
    this.runStepDustTimer = 0;
    this.runStepSoundTimer = 0;
    this.runStepAlt = false;
    this.landAnimTimer = 0;
    this.runStopping = false;
    this.isClimbingRope = false;
    this.activeRope = null;
    this.ropeReleaseCooldown = 0;

    this.bgImage = undefined;
    this.bgSky = undefined;
    this.bgMid = undefined;
    this.bgOverlay = undefined;
    this.bgAvailX = 0;
    this.bgAvailY = 0;
    this.levelGroup = undefined;
    this.platformGroup = undefined;
    this.solidWallGroup = undefined;
    this.secretWalls = [];
    this.climbRopes = [];
    this.thornPits = [];
    this.staticCoinGroup = undefined;
    this.startPlatformImgs = [];
    this.startPlatformCollider = undefined;
    this.startPlatformBounds = undefined;
    this.startPlatformDisappeared = false;
    this.rockGroup = undefined;
    this.starGroup = undefined;
    this.flameGroup = undefined;
    this.activeFlames = [];
    this.heartDropGroup = undefined;
    this.heartDrops = [];
    this.coinDropGroup = undefined;
    this.coinDrops = [];
    this.needleGroup = undefined;
    this.echidnaNeedles = [];
    this.keySprite = undefined;
    this.doorSprite = undefined;
    this.doorGlow = undefined;
    this.doorAura = undefined;
    this.doorLeafLeft = undefined;
    this.doorLeafRight = undefined;
    this.doorLock = undefined;
    this.doorExitProp = undefined;
    this.doorExitHalo = undefined;
    this.startHintText = undefined;
    this.ambientEmitter = undefined;
    this.bossArenaFx = undefined;
    this.boss = undefined;
    this.movingPlatforms = [];
    this.mushrooms = [];
    this.hedgehogs = [];
    this.bats = [];
    this.armadillos = [];
    this.echidnas = [];
    this.retractableSpikes = [];
    this.checkpoints = [];
    this.rockDroppers = [];
    this.player = undefined as unknown as Phaser.Physics.Arcade.Sprite;
  }

  public create(): void {
    this.audio = new AudioManager(
      this,
      this.saveData.muted,
      this.saveData.musicVolume,
      this.saveData.sfxVolume
    );
    this.physics.world.gravity.y = GRAVITY_Y;

    this.physics.world.pause();
    this.levelGroup = this.add.group();

    this.setupInputs();
    this.bindUiEvents();
    this.updateCameraLayout();

    // Ambient floating forest fireflies/pollen
    this.ambientEmitter = this.add.particles(0, 0, 'sparkle_px', {
      x: { min: 0, max: 2300 },
      y: { min: 100, max: 1450 },
      lifespan: 4200,
      speedY: { min: -18, max: -6 },
      speedX: { min: -12, max: 12 },
      scale: { start: 0.24, end: 0.03 },
      alpha: { start: 0.45, end: 0 },
      frequency: 160,
      quantity: 1,
    });
    this.ambientEmitter.setDepth(2);

    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      save: this.saveData,
    }));

    this.events.once('shutdown', this.handleShutdown, this);
    this.events.once('destroy', this.handleShutdown, this);

    this.game.events.once(Phaser.Core.Events.POST_RENDER, this.preloadPacks, this);
    this.registerWindowHandle();
    setTouchControls('menu');
    this.syncBgmForScreen();
    this.input.on('pointerdown', () => this.audio?.unlockAndStartBgm());
    this.input.keyboard?.on('keydown', () => this.audio?.unlockAndStartBgm());
    this.emitHudState();
  }

  private handleShutdown(): void {
    this.game.events.off(Phaser.Core.Events.POST_RENDER, this.preloadPacks, this);
    this.load.off('filecomplete', this.onPackFile, this);
    this.load.off('loaderror', this.onPackError, this);
    this.load.off('complete', this.onQueueComplete, this);
    this.pendingNavigation = undefined;
    this.packFiles.clear();
    document.getElementById('asset-progress')!.hidden = true;
    resetTouchInput();
    if (this.resizeHandler) {
      this.scale.off('resize', this.resizeHandler);
      this.resizeHandler = undefined;
    }
    this.unbindUiEvents();
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = undefined;
    }
    this.audio?.destroy();
    this.clearBossArenaEffects();
    this.doorExitProp?.destroy();
    this.doorExitProp = undefined;
    this.doorExitHalo?.destroy();
    this.doorExitHalo = undefined;
    this.player = undefined as unknown as Phaser.Physics.Arcade.Sprite;
    this.ambientEmitter = undefined;
    this.bgImage = undefined;
    this.bgSky = undefined;
    this.bgMid = undefined;
    this.bgOverlay = undefined;
    this.levelGroup = undefined;
    this.platformGroup = undefined;
    this.solidWallGroup = undefined;
    this.secretWalls = [];
    this.climbRopes = [];
    this.thornPits = [];
    this.staticCoinGroup = undefined;
    this.isClimbingRope = false;
    this.activeRope = null;
    this.ropeReleaseCooldown = 0;
    this.startPlatformImgs = [];
    this.startPlatformCollider = undefined;
    this.startPlatformBounds = undefined;
    this.rockGroup = undefined;
    this.starGroup = undefined;
    this.flameGroup = undefined;
    this.activeFlames = [];
    this.flameMouthGlow = undefined;
    this.heartDropGroup = undefined;
    this.heartDrops = [];
    this.coinDropGroup = undefined;
    this.coinDrops = [];
    this.needleGroup = undefined;
    this.echidnaNeedles = [];
    this.keySprite = undefined;
    this.doorSprite = undefined;
    this.doorGlow = undefined;
    this.doorAura = undefined;
    this.doorLeafLeft = undefined;
    this.doorLeafRight = undefined;
    this.doorLock = undefined;
    this.startHintText = undefined;
    this.boss = undefined;
    this.movingPlatforms = [];
    this.mushrooms = [];
    this.hedgehogs = [];
    this.bats = [];
    this.armadillos = [];
    this.echidnas = [];
    this.retractableSpikes = [];
    this.checkpoints = [];
    this.rockDroppers = [];
  }

  private createParallaxBackground(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.bgImage = this.add.image(w * 0.5, h * 0.5, 'bg_level_1').setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-20);
    this.bgOverlay = this.add.rectangle(w * 0.5, h * 0.5, w, h, 0x000000, 0).setScrollFactor(0).setDepth(-5).setVisible(false);
    this.layoutParallax();
  }

  private applyLevelBackground(level: LevelDef): void {
    const bg = level.background;
    if (bg.type === 'image') {
      if (this.bgImage) {
        if (this.textures.exists(bg.key)) {
          this.bgImage.setTexture(bg.key);
        } else if (bg.key.startsWith('bg_level_')) {
          const buildSnapshot = this.levelBuildId;
          this.load.once(`filecomplete-image-${bg.key}`, () => {
            if (this.textures.exists(bg.key)) {
              this.textures.get(bg.key).setFilter(Phaser.Textures.FilterMode.LINEAR);
            }
            if (this.bgImage?.active && this.levelBuildId === buildSnapshot) {
              this.bgImage.setTexture(bg.key);
              this.layoutParallax();
            }
          });
          const alreadyQueued =
            Array.from(this.load.list).some((f) => f.key === bg.key) ||
            Array.from(this.load.inflight).some((f) => f.key === bg.key);
          if (!alreadyQueued) {
            this.load.image(bg.key, `assets/backgrounds/${bg.key}.webp`);
          }
          this.prioritize(new Set([bg.key]));
          if (!this.load.isLoading()) {
            this.load.start();
          }
        }
        if (bg.tint !== undefined) {
          this.bgImage.setTint(bg.tint);
        } else {
          this.bgImage.clearTint();
        }
        this.bgImage.setVisible(true);
      }
      this.bgSky?.setVisible(false);
      this.bgMid?.setVisible(false);
    } else {
      this.bgImage?.setVisible(false);
      if (this.bgSky) {
        this.bgSky.setVisible(true);
        if (bg.tint !== undefined) {
          this.bgSky.setTint(bg.tint);
        } else {
          this.bgSky.clearTint();
        }
      }
      if (this.bgMid) {
        this.bgMid.setVisible(true);
        if (bg.tint !== undefined) {
          this.bgMid.setTint(bg.tint);
        } else {
          this.bgMid.clearTint();
        }
      }
    }

    if (this.bgOverlay) {
      if (bg.overlayColor !== undefined && (bg.overlayAlpha ?? 0) > 0) {
        this.bgOverlay.setFillStyle(bg.overlayColor, bg.overlayAlpha);
        this.bgOverlay.setVisible(true);
      } else {
        this.bgOverlay.setVisible(false);
      }
    }
    this.layoutParallax();
  }

  private layoutParallax(): void {
    const cam = this.cameras.main;
    const { width: vw, height: vh } = getLogicalSize(this);
    const zoom = Math.max(0.5, this.baseZoom);
    const visW = vw / zoom;
    const visH = vh / zoom;

    if (this.bgOverlay) {
      this.bgOverlay.setPosition(cam.width * 0.5, cam.height * 0.5);
      this.bgOverlay.setSize(visW + 60, visH + 60);
    }

    if (this.bgImage && this.bgImage.visible) {
      const texW = this.bgImage.width || 2600;
      const texH = this.bgImage.height || 1440;
      const coverScale = computeSafeZoneCoverScale(visW, visH, texW, texH);
      this.bgImage.setScale(coverScale);
      this.bgAvailX = Math.max(0, (texW * coverScale - visW) * 0.5);
      this.bgAvailY = Math.max(0, (texH * coverScale - visH) * 0.5);
      this.updateParallaxScroll();
    }

    if (this.bgSky && this.bgMid && this.bgSky.visible) {
      const scaleY = Math.max(visH / 1024, 0.25);
      this.bgSky.setPosition(cam.width * 0.5 - visW * 0.5, cam.height * 0.5 - visH * 0.5);
      this.bgSky.setSize(visW / scaleY + 40, 1024);
      this.bgSky.setScale(scaleY);

      const midScale = Math.max(visH / 1024, 0.25);
      this.bgMid.setPosition(cam.width * 0.5 - visW * 0.5, cam.height * 0.5 - visH * 0.5 + (visH - 1024 * midScale));
      this.bgMid.setSize(visW / midScale + 40, 1024);
      this.bgMid.setScale(midScale);
    }

    this.layoutBossArenaEffects();
  }

  private ensureBossFxTextures(): void {
    if (!this.textures.exists('boss_storm_glow')) {
      const tex = this.textures.createCanvas('boss_storm_glow', 256, 256);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
        grad.addColorStop(0, 'rgba(255, 220, 210, 0.95)');
        grad.addColorStop(0.28, 'rgba(255, 110, 95, 0.58)');
        grad.addColorStop(0.62, 'rgba(130, 62, 168, 0.22)');
        grad.addColorStop(1, 'rgba(30, 12, 54, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        tex.refresh();
      }
    }
    if (!this.textures.exists('boss_ember_px')) {
      const tex = this.textures.createCanvas('boss_ember_px', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255, 252, 224, 1)');
        grad.addColorStop(0.35, 'rgba(255, 184, 68, 0.92)');
        grad.addColorStop(0.7, 'rgba(255, 92, 26, 0.45)');
        grad.addColorStop(1, 'rgba(255, 56, 16, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }
  }

  private clearBossArenaEffects(): void {
    const fx = this.bossArenaFx;
    if (!fx) return;
    fx.stormGlow.destroy();
    fx.flashOverlay.destroy();
    fx.rainGfx.destroy();
    fx.lightningGfx.destroy();
    fx.emberEmitter.destroy();
    this.bossArenaFx = undefined;
  }

  private setupBossArenaEffects(level: LevelDef): void {
    this.clearBossArenaEffects();
    if (!level.boss) return;

    this.ensureBossFxTextures();

    const stormGlow = this.add
      .image(0, 0, 'boss_storm_glow')
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(-16)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.34);

    const rainGfx = this.add
      .graphics()
      .setScrollFactor(0)
      .setDepth(-14);

    const lightningGfx = this.add
      .graphics()
      .setScrollFactor(0)
      .setDepth(-13)
      .setBlendMode(Phaser.BlendModes.ADD);

    const flashOverlay = this.add
      .rectangle(0, 0, 100, 100, 0xd4ecff, 0)
      .setScrollFactor(0)
      .setDepth(-12)
      .setBlendMode(Phaser.BlendModes.ADD);

    const emberEmitter = this.add.particles(0, 0, 'boss_ember_px', {
      x: { min: 140, max: Math.max(400, level.worldWidth - 120) },
      y: { min: Math.max(260, level.worldHeight - 260), max: level.worldHeight + 10 },
      lifespan: { min: 2600, max: 4600 },
      speedY: { min: -78, max: -28 },
      speedX: { min: -28, max: 32 },
      scale: { start: 0.48, end: 0.06 },
      alpha: { start: 0.88, end: 0 },
      tint: [0xff7722, 0xffaa33, 0xffe066, 0xff5a2a],
      blendMode: Phaser.BlendModes.ADD,
      frequency: 65,
      quantity: 1,
    });
    emberEmitter.setDepth(-6);

    const rainDrops: BossRainDrop[] = [];
    for (let i = 0; i < 42; i++) {
      rainDrops.push({
        u: Math.random(),
        v: Math.random(),
        len: 14 + Math.random() * 20,
        speed: 0.55 + Math.random() * 0.45,
        alpha: 0.1 + Math.random() * 0.16,
      });
    }

    this.bossArenaFx = {
      stormGlow,
      flashOverlay,
      rainGfx,
      lightningGfx,
      emberEmitter,
      rainDrops,
      activeBolt: null,
      nextStrikeTimer: 1.35 + Math.random() * 1.1,
      elapsed: 0,
      visLeft: 0,
      visTop: 0,
      visW: 800,
      visH: 500,
    };

    this.layoutBossArenaEffects();
  }

  private layoutBossArenaEffects(): void {
    const fx = this.bossArenaFx;
    if (!fx) return;
    const cam = this.cameras.main;
    const { width: vw, height: vh } = getLogicalSize(this);
    const zoom = Math.max(0.5, this.baseZoom);
    const visW = vw / zoom;
    const visH = vh / zoom;
    const visLeft = cam.width * 0.5 - visW * 0.5;
    const visTop = cam.height * 0.5 - visH * 0.5;

    fx.visLeft = visLeft;
    fx.visTop = visTop;
    fx.visW = visW;
    fx.visH = visH;

    fx.stormGlow.setPosition(visLeft + visW * 0.52, visTop + visH * 0.28);
    fx.stormGlow.setDisplaySize(visW * 0.72, visH * 0.62);

    fx.flashOverlay.setPosition(cam.width * 0.5, cam.height * 0.5);
    fx.flashOverlay.setSize(visW + 60, visH + 60);
  }

  private spawnBossLightningBolt(fx: BossArenaFxState): void {
    const startX = fx.visLeft + fx.visW * Phaser.Math.FloatBetween(0.32, 0.68);
    const startY = fx.visTop + fx.visH * Phaser.Math.FloatBetween(0.04, 0.16);
    const endY = fx.visTop + fx.visH * Phaser.Math.FloatBetween(0.48, 0.66);
    const totalH = Math.max(60, endY - startY);
    const steps = Phaser.Math.Between(7, 10);
    const segments: BossLightningBolt['segments'] = [];

    let curX = startX;
    let curY = startY;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const jitter = (1 - t * 0.35) * fx.visW * 0.042;
      const nextX = curX + Phaser.Math.FloatBetween(-jitter, jitter);
      const nextY = startY + totalH * t + Phaser.Math.FloatBetween(-4, 4);
      segments.push({
        x1: curX,
        y1: curY,
        x2: nextX,
        y2: nextY,
        width: Math.max(1.2, 3.2 * (1 - t * 0.45)),
      });

      // Spawn 1-2 jagged forks from upper/mid segments
      if (i >= 2 && i <= steps - 2 && Math.random() < 0.44) {
        const branchDir = Math.random() < 0.5 ? -1 : 1;
        let bx = nextX;
        let by = nextY;
        const bSteps = Phaser.Math.Between(2, 4);
        for (let b = 1; b <= bSteps; b++) {
          const bnx = bx + branchDir * Phaser.Math.FloatBetween(12, 26) + Phaser.Math.FloatBetween(-8, 8);
          const bny = by + Phaser.Math.FloatBetween(14, 28);
          segments.push({
            x1: bx,
            y1: by,
            x2: bnx,
            y2: bny,
            width: Math.max(0.9, 1.8 * (1 - b / (bSteps + 1))),
          });
          bx = bnx;
          by = bny;
        }
      }

      curX = nextX;
      curY = nextY;
    }

    const engaged = Boolean(this.boss?.engaged);
    fx.activeBolt = {
      segments,
      elapsed: 0,
      duration: Phaser.Math.FloatBetween(0.36, 0.52),
      peakAlpha: engaged ? Phaser.Math.FloatBetween(0.82, 1.0) : Phaser.Math.FloatBetween(0.65, 0.85),
      doubleFlash: Math.random() < 0.65,
    };
  }

  private updateBossArenaEffects(dt: number): void {
    const fx = this.bossArenaFx;
    if (!fx) return;

    fx.elapsed += dt;
    const t = fx.elapsed;
    const bossAlive = Boolean(this.boss && this.boss.hp > 0);
    const bossEngaged = Boolean(this.boss?.engaged && this.boss.hp > 0);

    // 1. Lightning strike timing & double-flicker rendering
    let flashIntensity = 0;
    fx.lightningGfx.clear();

    if (fx.activeBolt) {
      const bolt = fx.activeBolt;
      bolt.elapsed += dt;
      const p = Phaser.Math.Clamp(bolt.elapsed / bolt.duration, 0, 1);

      let env = 0;
      if (bolt.doubleFlash) {
        if (p < 0.14) {
          env = p / 0.14;
        } else if (p < 0.28) {
          env = Phaser.Math.Linear(1, 0.22, (p - 0.14) / 0.14);
        } else if (p < 0.42) {
          env = Phaser.Math.Linear(0.22, 0.92, (p - 0.28) / 0.14);
        } else {
          env = 0.92 * Math.pow(1 - (p - 0.42) / 0.58, 1.65);
        }
      } else {
        env = p < 0.15 ? p / 0.15 : Math.pow(1 - (p - 0.15) / 0.85, 1.6);
      }

      const boltAlpha = Phaser.Math.Clamp(env * bolt.peakAlpha, 0, 1);
      flashIntensity = boltAlpha;

      if (boltAlpha > 0.02) {
        for (const seg of bolt.segments) {
          // Outer electric cyan glow
          fx.lightningGfx.lineStyle(seg.width * 3.4, 0x62c4ff, boltAlpha * 0.28);
          fx.lightningGfx.beginPath();
          fx.lightningGfx.moveTo(seg.x1, seg.y1);
          fx.lightningGfx.lineTo(seg.x2, seg.y2);
          fx.lightningGfx.strokePath();

          // Mid bright sky-blue arc
          fx.lightningGfx.lineStyle(seg.width * 1.7, 0xa8e2ff, boltAlpha * 0.62);
          fx.lightningGfx.beginPath();
          fx.lightningGfx.moveTo(seg.x1, seg.y1);
          fx.lightningGfx.lineTo(seg.x2, seg.y2);
          fx.lightningGfx.strokePath();

          // Crisp white-hot core
          fx.lightningGfx.lineStyle(seg.width * 0.8, 0xffffff, boltAlpha);
          fx.lightningGfx.beginPath();
          fx.lightningGfx.moveTo(seg.x1, seg.y1);
          fx.lightningGfx.lineTo(seg.x2, seg.y2);
          fx.lightningGfx.strokePath();
        }
      }

      if (bolt.elapsed >= bolt.duration) {
        fx.activeBolt = null;
        fx.nextStrikeTimer = bossEngaged
          ? Phaser.Math.FloatBetween(2.1, 4.5)
          : bossAlive
            ? Phaser.Math.FloatBetween(2.8, 5.6)
            : Phaser.Math.FloatBetween(4.6, 8.2);
      }
    } else {
      fx.nextStrikeTimer -= dt;
      if (fx.nextStrikeTimer <= 0) {
        this.spawnBossLightningBolt(fx);
      }
    }

    // 2. Sky flash overlay & pulsing storm cloud glow
    const overlayAlpha = flashIntensity * (bossEngaged ? 0.24 : 0.18);
    fx.flashOverlay.setAlpha(overlayAlpha);

    const pulse = 0.5 + 0.32 * Math.sin(t * 1.65) + 0.18 * Math.sin(t * 3.1 + 1.4);
    const baseGlowAlpha = bossEngaged ? 0.34 : bossAlive ? 0.26 : 0.18;
    fx.stormGlow.setAlpha(Phaser.Math.Clamp(baseGlowAlpha + pulse * 0.14 + flashIntensity * 0.34, 0, 0.85));
    const glowScaleBoost = 1 + pulse * 0.06 + flashIntensity * 0.12;
    fx.stormGlow.setDisplaySize(fx.visW * 0.72 * glowScaleBoost, fx.visH * 0.62 * glowScaleBoost);
    fx.stormGlow.setTint(flashIntensity > 0.35 ? 0xbbe4ff : bossEngaged ? 0xff5a52 : 0xd84458);

    // 3. Slanted atmospheric storm rain streaks across the open sky
    fx.rainGfx.clear();
    const rainBoost = 1 + flashIntensity * 1.4;
    for (const drop of fx.rainDrops) {
      drop.v += drop.speed * dt;
      drop.u -= drop.speed * 0.19 * dt;
      if (drop.v > 1.05) {
        drop.v -= 1.12;
        drop.u = Math.random();
      }
      if (drop.u < -0.05) {
        drop.u += 1.1;
      }
      // Keep rain softest near edges, brightest in the center sky valley
      const centerMask = 1 - Math.min(1, Math.abs(drop.u - 0.5) * 2.1);
      const a = Phaser.Math.Clamp(drop.alpha * (0.4 + 0.6 * centerMask) * rainBoost, 0, 0.45);
      if (a <= 0.015) continue;
      const rx = fx.visLeft + drop.u * fx.visW;
      const ry = fx.visTop + drop.v * fx.visH;
      fx.rainGfx.lineStyle(1.1, 0xc8e4ff, a);
      fx.rainGfx.beginPath();
      fx.rainGfx.moveTo(rx, ry);
      fx.rainGfx.lineTo(rx - drop.len * 0.24, ry + drop.len);
      fx.rainGfx.strokePath();
    }
  }

  private setupInputs(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.cursors = kb.createCursorKeys();
    this.keys = {
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      f: kb.addKey(Phaser.Input.Keyboard.KeyCodes.F),
      x: kb.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      p: kb.addKey(Phaser.Input.Keyboard.KeyCodes.P),
      esc: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
      r: kb.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      m: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
    };

    kb.on('keydown-P', () => this.togglePause());
    kb.on('keydown-ESC', () => this.togglePause());
    kb.on('keydown-M', () => this.toggleMute());
    kb.on('keydown-R', () => {
      if (this.screen === 'playing') {
        this.audio.playSfx('sfx_click', 0.5);
        this.restartCurrentLevel();
      }
    });
    kb.on('keydown-ENTER', () => this.handleMenuConfirm());
    kb.on('keydown-SPACE', () => {
      if (this.screen !== 'playing') {
        this.handleMenuConfirm();
      }
    });
    kb.on('keydown-LEFT', () => {
      if (this.screen === 'selector') {
        this.onUiChangeEpisode(-1);
      }
    });
    kb.on('keydown-RIGHT', () => {
      if (this.screen === 'selector') {
        this.onUiChangeEpisode(1);
      }
    });
  }

  private onUiStart = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.openSelector();
  };

  private onUiOpenSelector = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.openSelector();
  };

  private onUiOpenSettings = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.openSettings();
  };

  private onUiOpenStories = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.openStories();
  };

  private onUiOpenDungeon = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.openDungeon();
  };

  private onUiDungeonPuzzleDelta = (delta: number): void => {
    this.audio.unlockAndStartBgm();
    const cur = Math.max(0, Math.floor(this.saveData.dungeonPuzzles ?? 0));
    const next = Math.max(0, cur + delta);
    if (next !== cur) {
      this.saveData.dungeonPuzzles = next;
      persistSaveData(this.saveData);
      this.audio.playSfx(delta > 0 ? 'sfx_gem' : 'sfx_click', 0.45);
      this.emitHudState();
    } else {
      this.audio.playSfx('sfx_click', 0.3);
    }
  };

  private onUiDungeonPuzzleComplete = (): void => {
    this.audio.unlockAndStartBgm();
    this.saveData.dungeonPuzzleCompleted = true;
    persistSaveData(this.saveData);
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.dungeonCompletedToast, '#ffe478');
  };

  private onUiDungeonDoorOpened = (): void => {
    this.audio.unlockAndStartBgm();
    this.saveData.dungeonDoorOpened = true;
    persistSaveData(this.saveData);
    this.emitHudState();
  };

  private onUiDungeonSwordClaimed = (): void => {
    this.audio.unlockAndStartBgm();
    this.saveData.dungeonSwordClaimed = true;
    this.saveData.dungeonDoorOpened = true;
    this.saveData.dungeonPuzzleCompleted = true;
    persistSaveData(this.saveData);
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.dungeonSwordClaimedToast, '#ffe478');
  };

  private onUiOpenCharacter = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.openCharacter();
  };

  private onUiResetProgress = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.resetProgress();
  };

  private onUiUnlockAllLevels = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.unlockAllLevels();
  };

  private onUiCompleteAllLevels = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.completeAllLevels();
  };

  private onUiUnlockAllOrbs = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.unlockAllOrbs();
  };

  private onUiToggleLanguage = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.toggleLanguage();
  };

  private onUiBackToTitle = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.5);
    this.setScreen('title');
  };

  private onUiExitToSelector = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.5);
    this.exitToSelector();
  };

  private onUiSelectLevel = (levelIndex: number): void => {
    const epProg = this.getEpisodeProgress();
    if (levelIndex + 1 > epProg.unlockedLevel) {
      return;
    }
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.selectLevel(levelIndex);
  };

  private onUiSelectEpisode = (episodeIndex: number): void => {
    const next = Phaser.Math.Clamp(Math.floor(episodeIndex), 0, EPISODE_COUNT - 1);
    if (next === this.episodeIndex) return;
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.5);
    this.episodeIndex = next;
    this.saveData.currentEpisode = next;
    persistSaveData(this.saveData);
    this.emitHudState();
  };

  private onUiChangeEpisode = (delta: number): void => {
    const next = ((this.episodeIndex + delta) % EPISODE_COUNT + EPISODE_COUNT) % EPISODE_COUNT;
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.5);
    this.episodeIndex = next;
    this.saveData.currentEpisode = next;
    persistSaveData(this.saveData);
    this.emitHudState();
  };

  private onUiNextLevel = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.advanceToNextLevel();
  };

  private onUiRestartGame = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    if (this.screen === 'gameover' || this.screen === 'paused' || this.screen === 'level_settings') {
      this.restartCurrentLevel();
    } else if (this.screen === 'victory') {
      this.selectLevel(0);
    } else {
      this.startNewRun();
    }
  };

  private onUiResume = (): void => {
    if (this.screen === 'paused' || this.screen === 'level_settings') {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.5);
      this.setScreen('playing');
    }
  };

  private onUiTogglePause = (): void => {
    this.togglePause();
  };

  private onUiOpenLevelSettings = (): void => {
    if (this.screen === 'playing') {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.55);
      this.setScreen('level_settings');
    } else if (this.screen === 'level_settings' || this.screen === 'paused') {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.5);
      this.setScreen('playing');
    }
  };

  private onUiCloseLevelSettings = (): void => {
    if (this.screen === 'level_settings' || this.screen === 'paused') {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.5);
      this.setScreen('playing');
    }
  };

  private onUiSetMusicVolume = (volume: number): void => {
    const clamped = Phaser.Math.Clamp(Number.isFinite(volume) ? volume : 0.15, 0, 1);
    this.audio.unlockAndStartBgm();
    this.audio.setMusicVolume(clamped);
    this.saveData.musicVolume = clamped;
    this.saveData.muted = this.audio.isMuted();
    persistSaveData(this.saveData);
  };

  private onUiSetSfxVolume = (volume: number): void => {
    const clamped = Phaser.Math.Clamp(Number.isFinite(volume) ? volume : 0.15, 0, 1);
    this.audio.unlockAndStartBgm();
    this.audio.setSfxVolume(clamped);
    this.saveData.sfxVolume = clamped;
    this.saveData.muted = this.audio.isMuted();
    persistSaveData(this.saveData);
  };

  private onUiToggleMute = (): void => {
    this.toggleMute();
  };

  private onUiUnlockAudio = (): void => {
    this.audio?.unlockAndStartBgm();
  };

  private onUiFireFlame = (): void => {
    if (
      this.screen === 'playing' &&
      !this.celebrating &&
      this.respawnTimer <= 0 &&
      this.flameCooldown <= 0 &&
      this.flameInputSuppressTimer <= 0
    ) {
      this.audio?.unlockAndStartBgm();
      this.fireFlame();
    }
  };

  private onUiCheatDelta = (kind: 'heart' | 'star' | 'coin', delta: number): void => {
    const allowedInMenuCoinHud =
      kind === 'coin' && (this.screen === 'selector' || this.screen === 'character');
    if (!allowedInMenuCoinHud && (this.screen !== 'playing' || this.celebrating)) return;
    this.audio?.unlockAndStartBgm();

    let changed = false;
    if (kind === 'heart') {
      const next = Phaser.Math.Clamp(this.lives + delta, 0, 99);
      if (next !== this.lives) {
        this.lives = next;
        changed = true;
      }
    } else if (kind === 'star') {
      const maxStars = Math.max(3, this.starsTotal || 3);
      const next = Phaser.Math.Clamp(this.starsCollected + delta, 0, maxStars);
      if (next !== this.starsCollected) {
        this.starsCollected = next;
        const mask = next > 0 ? (1 << Math.min(next, 3)) - 1 : 0;
        this.runStarMask = mask;
        const levelNum = this.levelIndex + 1;
        const key = String(levelNum);
        const epProg = this.getEpisodeProgress();
        epProg.levelStars = {
          ...epProg.levelStars,
          [key]: next,
        };
        epProg.levelStarMasks = {
          ...epProg.levelStarMasks,
          [key]: mask,
        };
        if (getEpisodeCollectedStars(epProg) >= EPISODE_STARS_TOTAL && !epProg.chestOpened) {
          this.pendingChestOpenEpisode = this.episodeIndex;
        }
        this.syncLegacySaveFields();
        persistSaveData(this.saveData);
        changed = true;
      }
    } else if (kind === 'coin') {
      const next = Math.max(0, this.saveData.coins + delta);
      if (next !== this.saveData.coins) {
        this.saveData.coins = next;
        persistSaveData(this.saveData);
        changed = true;
      }
    }

    if (changed) {
      if (delta > 0) {
        this.audio?.playSfx('sfx_gem', 0.42, 1.22);
      } else {
        this.audio?.playSfx('sfx_click', 0.36, 0.85);
      }
      this.emitHudState();
    }
  };

  private onUiChestOpened = (epIdx: number): void => {
    const epProg = this.getEpisodeProgress(epIdx);
    epProg.chestOpened = true;
    if (this.pendingChestOpenEpisode === epIdx) {
      this.pendingChestOpenEpisode = null;
    }
    this.syncLegacySaveFields();
    persistSaveData(this.saveData);
  };

  private onUiBuyFlameUpgrade = (id: FlameUpgradeId): void => {
    this.audio?.unlockAndStartBgm();
    this.buyFlameUpgrade(id);
  };

  private onUiOpenEditor = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.openEditor();
  };

  private onUiTestCustomLevel = (level: LevelDef): void => {
    this.audio.unlockAndStartBgm();
    this.testCustomLevel(level);
  };

  private onUiReturnToEditor = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.5);
    this.openEditor();
  };

  private bindUiEvents(): void {
    gameBus.on('ui:start', this.onUiStart);
    gameBus.on('ui:open-selector', this.onUiOpenSelector);
    gameBus.on('ui:open-editor', this.onUiOpenEditor);
    gameBus.on('ui:test-custom-level', this.onUiTestCustomLevel);
    gameBus.on('ui:return-to-editor', this.onUiReturnToEditor);
    gameBus.on('ui:open-settings', this.onUiOpenSettings);
    gameBus.on('ui:open-stories', this.onUiOpenStories);
    gameBus.on('ui:open-dungeon', this.onUiOpenDungeon);
    gameBus.on('ui:open-character', this.onUiOpenCharacter);
    gameBus.on('ui:back-to-title', this.onUiBackToTitle);
    gameBus.on('ui:exit-to-selector', this.onUiExitToSelector);
    gameBus.on('ui:select-level', this.onUiSelectLevel);
    gameBus.on('ui:select-episode', this.onUiSelectEpisode);
    gameBus.on('ui:change-episode', this.onUiChangeEpisode);
    gameBus.on('ui:next-level', this.onUiNextLevel);
    gameBus.on('ui:restart-game', this.onUiRestartGame);
    gameBus.on('ui:resume', this.onUiResume);
    gameBus.on('ui:toggle-pause', this.onUiTogglePause);
    gameBus.on('ui:open-level-settings', this.onUiOpenLevelSettings);
    gameBus.on('ui:close-level-settings', this.onUiCloseLevelSettings);
    gameBus.on('ui:set-music-volume', this.onUiSetMusicVolume);
    gameBus.on('ui:set-sfx-volume', this.onUiSetSfxVolume);
    gameBus.on('ui:toggle-mute', this.onUiToggleMute);
    gameBus.on('ui:reset-progress', this.onUiResetProgress);
    gameBus.on('ui:unlock-all-levels', this.onUiUnlockAllLevels);
    gameBus.on('ui:complete-all-levels', this.onUiCompleteAllLevels);
    gameBus.on('ui:unlock-all-orbs', this.onUiUnlockAllOrbs);
    gameBus.on('ui:toggle-language', this.onUiToggleLanguage);
    gameBus.on('ui:unlock-audio', this.onUiUnlockAudio);
    gameBus.on('ui:fire-flame', this.onUiFireFlame);
    gameBus.on('ui:cheat-delta', this.onUiCheatDelta);
    gameBus.on('ui:dungeon-puzzle-delta', this.onUiDungeonPuzzleDelta);
    gameBus.on('ui:dungeon-puzzle-complete', this.onUiDungeonPuzzleComplete);
    gameBus.on('ui:dungeon-door-opened', this.onUiDungeonDoorOpened);
    gameBus.on('ui:dungeon-sword-claimed', this.onUiDungeonSwordClaimed);
    gameBus.on('ui:chest-opened', this.onUiChestOpened);
    gameBus.on('ui:buy-flame-upgrade', this.onUiBuyFlameUpgrade);
  }

  private unbindUiEvents(): void {
    gameBus.off('ui:start', this.onUiStart);
    gameBus.off('ui:open-selector', this.onUiOpenSelector);
    gameBus.off('ui:open-editor', this.onUiOpenEditor);
    gameBus.off('ui:test-custom-level', this.onUiTestCustomLevel);
    gameBus.off('ui:return-to-editor', this.onUiReturnToEditor);
    gameBus.off('ui:open-settings', this.onUiOpenSettings);
    gameBus.off('ui:open-stories', this.onUiOpenStories);
    gameBus.off('ui:open-dungeon', this.onUiOpenDungeon);
    gameBus.off('ui:open-character', this.onUiOpenCharacter);
    gameBus.off('ui:back-to-title', this.onUiBackToTitle);
    gameBus.off('ui:exit-to-selector', this.onUiExitToSelector);
    gameBus.off('ui:select-level', this.onUiSelectLevel);
    gameBus.off('ui:select-episode', this.onUiSelectEpisode);
    gameBus.off('ui:change-episode', this.onUiChangeEpisode);
    gameBus.off('ui:next-level', this.onUiNextLevel);
    gameBus.off('ui:restart-game', this.onUiRestartGame);
    gameBus.off('ui:resume', this.onUiResume);
    gameBus.off('ui:toggle-pause', this.onUiTogglePause);
    gameBus.off('ui:open-level-settings', this.onUiOpenLevelSettings);
    gameBus.off('ui:close-level-settings', this.onUiCloseLevelSettings);
    gameBus.off('ui:set-music-volume', this.onUiSetMusicVolume);
    gameBus.off('ui:set-sfx-volume', this.onUiSetSfxVolume);
    gameBus.off('ui:toggle-mute', this.onUiToggleMute);
    gameBus.off('ui:reset-progress', this.onUiResetProgress);
    gameBus.off('ui:unlock-all-levels', this.onUiUnlockAllLevels);
    gameBus.off('ui:complete-all-levels', this.onUiCompleteAllLevels);
    gameBus.off('ui:unlock-all-orbs', this.onUiUnlockAllOrbs);
    gameBus.off('ui:toggle-language', this.onUiToggleLanguage);
    gameBus.off('ui:unlock-audio', this.onUiUnlockAudio);
    gameBus.off('ui:fire-flame', this.onUiFireFlame);
    gameBus.off('ui:cheat-delta', this.onUiCheatDelta);
    gameBus.off('ui:dungeon-puzzle-delta', this.onUiDungeonPuzzleDelta);
    gameBus.off('ui:dungeon-puzzle-complete', this.onUiDungeonPuzzleComplete);
    gameBus.off('ui:dungeon-door-opened', this.onUiDungeonDoorOpened);
    gameBus.off('ui:dungeon-sword-claimed', this.onUiDungeonSwordClaimed);
    gameBus.off('ui:chest-opened', this.onUiChestOpened);
    gameBus.off('ui:buy-flame-upgrade', this.onUiBuyFlameUpgrade);
  }

  private handleMenuConfirm(): void {
    if (this.screen === 'title') {
      this.onUiOpenSelector();
    } else if (this.screen === 'level_clear') {
      if (this.isCustomLevel) {
        this.restartCurrentLevel();
      } else {
        this.onUiNextLevel();
      }
    } else if (this.screen === 'victory') {
      if (this.episodeIndex + 1 < EPISODE_COUNT) {
        this.onUiNextLevel();
      } else {
        this.onUiRestartGame();
      }
    } else if (this.screen === 'gameover') {
      this.onUiRestartGame();
    } else if (this.screen === 'paused') {
      this.onUiResume();
    }
  }

  private syncBgmForScreen(): void {
    if (!this.audio) return;
    if (
      this.screen === 'level_clear' ||
      this.screen === 'gameover' ||
      this.screen === 'victory'
    ) {
      this.audio.fadeOutBgm(1050);
      return;
    }
    if (this.screen === 'dungeon') {
      this.audio.setBgmTrack('bgm_dungeon', 0.25, 420);
      return;
    }
    if (this.screen === 'stories') {
      this.audio.setBgmTrack('bgm_stories', 0.26, 420);
      return;
    }
    if (this.screen === 'selector' || this.screen === 'editor') {
      this.audio.setBgmTrack('bgm_selector', 0.36, 360);
      return;
    }
    if (this.screen === 'character') {
      this.audio.setBgmTrack('bgm_character', 0.34, 380);
      return;
    }
    if (this.screen === 'title' || this.screen === 'settings') {
      this.audio.setBgmTrack('bgm_menu', 0.34, 380);
      return;
    }
    const level = this.getCurrentLevel();
    if (level.boss && this.boss && this.boss.engaged && this.boss.hp > 0) {
      this.audio.setBgmTrack('bgm_boss', 0.42, 320);
    } else {
      this.audio.setBgmTrack('bgm_forest', 0.34, 360);
    }
  }

  private setScreen(next: ScreenState): void {
    const prev = this.screen;
    this.screen = next;
    if (this.startHintText?.active) {
      this.startHintText.setVisible(next === 'playing');
    }
    if (next === 'playing') {
      if (prev !== 'playing') {
        resetTouchInput();
        this.lastFlamePressed = true;
        this.lastJumpPressed = true;
        this.flameInputSuppressTimer = Math.max(this.flameInputSuppressTimer, 0.26);
      }
      this.physics.world.resume();
      setTouchControls('playing');
    } else {
      this.physics.world.pause();
      resetTouchInput();
      setTouchControls('menu');
    }
    this.syncBgmForScreen();
    this.emitHudState();
  }

  private togglePause(): void {
    if (this.screen === 'playing') {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.5);
      this.setScreen('paused');
    } else if (this.screen === 'paused' || this.screen === 'level_settings') {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.5);
      this.setScreen('playing');
    }
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.saveData.muted = muted;
    persistSaveData(this.saveData);
    this.emitHudState();
  }

  // Track only files accepted by Phaser. Cached files are skipped on a retry.
  private packFiles = new Map<Pack, { keys: Set<string>; total: number; failed: boolean }>();
  private pendingNavigation?: { pack: Pack; navigate: () => void };

  private preloadPacks(): void {
    this.load.maxParallelDownloads = 6;
    this.load.on('filecomplete', this.onPackFile, this);
    this.load.on('loaderror', this.onPackError, this);
    this.load.on('complete', this.onQueueComplete, this);
    for (const pack of Object.keys(packs) as Pack[]) this.queuePack(pack);
    const backgrounds = new Set<string>();
    for (const level of LEVELS) {
      const bg = level.background;
      if (bg.type === 'image' && bg.key.startsWith('bg_level_') && bg.key !== 'bg_level_1') {
        backgrounds.add(bg.key);
      }
    }
    for (const key of backgrounds) this.load.image(key, `assets/backgrounds/${key}.webp`);
    this.load.start();
  }

  private queuePack(pack: Pack): void {
    const current = this.packFiles.get(pack);
    if (current && !current.failed) return;
    // A retry must still wait for sibling files that were already in flight.
    const keys = current?.keys ?? new Set<string>();
    const track = (key: string) => keys.add(key);
    this.load.on('addfile', track);
    packs[pack].call(this);
    this.load.off('addfile', track);
    this.packFiles.set(pack, { keys, total: keys.size, failed: false });
    if (!keys.size && pack === 'level') createAnimations.call(this);
  }

  // Phaser consumes its pending Set in insertion order. Leave in-flight requests alone.
  private prioritize(keys: Set<string>): void {
    const queue = this.load.list;
    for (const file of Array.from(queue)) {
      if (keys.has(file.key)) continue;
      queue.delete(file);
      queue.add(file);
    }
  }

  private showPackProgress(pack: Pack): void {
    const { keys, total } = this.packFiles.get(pack)!;
    const overlay = document.getElementById('asset-progress')!;
    overlay.textContent = this.t.loadingForest + ' ' + Math.round(100 * (1 - keys.size / total)) + '%';
    overlay.hidden = false;
  }

  private onPackFile(key: string): void {
    for (const [pack, { keys }] of this.packFiles) {
      if (!keys.delete(key)) continue;
      if (!keys.size && pack === 'level') createAnimations.call(this);
      if (this.pendingNavigation?.pack !== pack) return;
      if (keys.size) return this.showPackProgress(pack);
      const { navigate } = this.pendingNavigation;
      this.pendingNavigation = undefined;
      document.getElementById('asset-progress')!.hidden = true;
      navigate();
      return;
    }
  }

  private onPackError(file: Phaser.Loader.File): void {
    for (const [pack, { keys }] of this.packFiles) {
      if (keys.has(file.key)) this.failPack(pack);
    }
  }

  private onQueueComplete(): void {
    // Decode errors can finish without a filecomplete event.
    for (const [pack, { keys }] of this.packFiles) {
      if (keys.size) this.failPack(pack);
    }
  }

  private failPack(pack: Pack): void {
    this.packFiles.get(pack)!.failed = true;
    if (this.pendingNavigation?.pack !== pack) return;
    this.pendingNavigation = undefined;
    document.getElementById('asset-progress')!.hidden = true;
    gameBus.emit('hud:toast', this.saveData.language === 'ru' ? 'Ошибка загрузки. Повторите попытку' : 'Loading failed. Try again', '#ffe885');
  }

  private ensurePack(pack: Pack, navigate: () => void): boolean {
    if (this.pendingNavigation) return false;
    this.queuePack(pack);
    const { keys } = this.packFiles.get(pack)!;
    if (!keys.size) return true;
    this.pendingNavigation = { pack, navigate };
    this.prioritize(keys);
    this.showPackProgress(pack);
    if (!this.load.isLoading()) this.load.start();
    return false;
  }

  private openSelector(): void {
    this.isCustomLevel = false;
    if (!this.ensurePack('selector', () => this.openSelector())) return;
    const epProg = this.getEpisodeProgress();
    if (getEpisodeCollectedStars(epProg) >= EPISODE_STARS_TOTAL && !epProg.chestOpened) {
      this.pendingChestOpenEpisode = this.episodeIndex;
    }
    this.setScreen('selector');
    const levelFiles = this.packFiles.get('level');
    if (levelFiles?.keys.size) this.prioritize(levelFiles.keys);
  }

  private openEditor(): void {
    if (!this.ensurePack('level', () => this.openEditor())) return;
    this.isCustomLevel = false;
    this.setScreen('editor');
  }

  private testCustomLevel(level: LevelDef): void {
    if (!this.ensurePack('level', () => this.testCustomLevel(level))) return;
    if (!this.bgImage) this.createParallaxBackground();
    this.customLevelDef = level;
    this.isCustomLevel = true;
    this.lives = this.maxLives;
    this.enemiesDefeated = 0;
    this.buildLevel(0);
    this.setScreen('playing');
  }

  private openSettings(): void {
    if (!this.ensurePack('settings', () => this.openSettings())) return;
    this.setScreen('settings');
  }

  private openStories(): void {
    if (!this.ensurePack('stories', () => this.openStories())) return;
    this.setScreen('stories');
  }

  private openDungeon(board = false): void {
    if (!this.ensurePack('dungeon', () => this.openDungeon(board))) return;
    if (this.screen !== 'dungeon') this.setScreen('dungeon');
    if (board) gameBus.emit('hud:dungeon-open-board');
  }

  private openCharacter(): void {
    if (!this.ensurePack('character', () => this.openCharacter())) return;
    this.setScreen('character');
  }

  private getFlameUpgrades(): FlameUpgrades {
    const safe = sanitizeFlameUpgrades(this.saveData.flameUpgrades);
    this.saveData.flameUpgrades = safe;
    return safe;
  }

  private buyFlameUpgrade(id: FlameUpgradeId): boolean {
    const upgrades = this.getFlameUpgrades();
    const currentLevel = upgrades[id] ?? 0;
    if (currentLevel >= MAX_FLAME_UPGRADE_LEVEL) {
      return false;
    }
    const cost = getFlameUpgradeNextCost(id, currentLevel);
    if (cost === null || this.saveData.coins < cost) {
      this.audio?.playSfx('sfx_warning', 0.62);
      return false;
    }
    this.saveData.coins = Math.max(0, this.saveData.coins - cost);
    upgrades[id] = Math.min(MAX_FLAME_UPGRADE_LEVEL, currentLevel + 1);
    this.saveData.flameUpgrades = { ...upgrades };
    this.flameStats = computeFlameStatsFromUpgrades(this.saveData.flameUpgrades);
    if (this.flameCooldown > this.flameStats.cooldown) {
      this.flameCooldown = this.flameStats.cooldown;
    }
    persistSaveData(this.saveData);
    this.audio?.playSfx('sfx_cash_register', 0.72);
    this.emitHudState();
    return true;
  }

  private getTotalCollectedStars(): number {
    let total = 0;
    const episodes = this.saveData.episodes ?? {};
    for (const epProg of Object.values(episodes)) {
      if (!epProg || !epProg.levelStars) continue;
      for (const count of Object.values(epProg.levelStars)) {
        if (typeof count === 'number' && Number.isFinite(count) && count > 0) {
          total += Math.min(3, Math.floor(count));
        }
      }
    }
    return total;
  }

  private resetProgress(): void {
    this.episodeIndex = 0;
    this.pendingChestOpenEpisode = null;
    this.saveData = {
      ...DEFAULT_SAVE,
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
      muted: this.saveData.muted,
      language: detectDeviceLanguage(),
      languageManual: false,
    };
    this.flameStats = computeFlameStatsFromUpgrades(this.saveData.flameUpgrades!);
    const wasMuted = this.saveData.muted;
    this.audio?.setMusicVolume(this.saveData.musicVolume);
    this.audio?.setSfxVolume(this.saveData.sfxVolume);
    if (wasMuted) {
      this.audio?.setMuted(true);
    }
    this.syncDocumentLanguage();
    this.starsCollected = 0;
    this.runStarMask = 0;
    persistSaveData(this.saveData);
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.toastProgressReset, '#ffb4a2');
  }

  private unlockAllLevels(): void {
    for (let ep = 0; ep < EPISODE_COUNT; ep++) {
      const epProg = this.getEpisodeProgress(ep);
      epProg.unlockedLevel = LEVELS.length;
    }
    this.syncLegacySaveFields();
    this.saveData.bestLevel = LEVELS.length;
    persistSaveData(this.saveData);
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.toastAllUnlocked, '#a8ffbe');
  }

  private completeAllLevels(): void {
    const allLevelIds = LEVELS.map((lvl) => lvl.id);
    for (let ep = 0; ep < EPISODE_COUNT; ep++) {
      const epProg = this.getEpisodeProgress(ep);
      epProg.unlockedLevel = LEVELS.length;
      epProg.completedLevels = [...allLevelIds];
      for (const lvlId of allLevelIds) {
        const key = String(lvlId);
        epProg.levelStars[key] = 3;
        epProg.levelStarMasks[key] = 0b111;
      }
    }
    this.syncLegacySaveFields();
    this.saveData.bestLevel = LEVELS.length;
    persistSaveData(this.saveData);
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.toastAllCompleted, '#ffe885');
  }

  private unlockAllOrbs(): void {
    this.saveData.orbsUnlockedCheat = true;
    persistSaveData(this.saveData);
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.toastAllOrbsUnlocked, '#ffe885');
  }

  private toggleLanguage(): void {
    this.saveData.language = this.saveData.language === 'en' ? 'ru' : 'en';
    this.saveData.languageManual = true;
    this.syncDocumentLanguage();
    persistSaveData(this.saveData);
    if (this.startHintText?.active) {
      const level = this.getCurrentLevel();
      this.startHintText.setText(level.boss ? this.t.hintBoss : this.t.hintLevel1);
    }
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.toastLanguageChanged, '#ffe885');
  }

  private exitToSelector(): void {
    // Discard current level run state (persisted stars & coins stay saved) and return to selector
    this.isCustomLevel = false;
    this.lives = this.maxLives;
    this.hasKey = false;
    this.starsCollected = 0;
    this.runStarMask = 0;
    this.enemiesDefeated = 0;
    this.celebrating = false;
    this.activeCheckpoint = null;
    const epProg = this.getEpisodeProgress();
    if (getEpisodeCollectedStars(epProg) >= EPISODE_STARS_TOTAL && !epProg.chestOpened) {
      this.pendingChestOpenEpisode = this.episodeIndex;
    }
    this.buildLevel(0);
    this.setScreen('selector');
  }

  private startNewRun(): void {
    this.isCustomLevel = false;
    this.selectLevel(0);
  }

  private selectLevel(idx: number): void {
    if (!this.ensurePack('level', () => this.selectLevel(idx))) return;
    if (!this.bgImage) this.createParallaxBackground();
    this.isCustomLevel = false;
    const clamped = Phaser.Math.Clamp(idx, 0, LEVELS.length - 1);
    this.lives = this.maxLives;
    this.enemiesDefeated = 0;
    this.levelIndex = clamped;
    this.buildLevel(clamped);
    this.setScreen('playing');
    gameBus.emit('hud:level-intro', this.getCurrentLevel().id, this.episodeIndex + 1);
  }

  private restartCurrentLevel(): void {
    this.lives = this.maxLives;
    this.buildLevel(this.levelIndex);
    this.setScreen('playing');
    if (!this.isCustomLevel) {
      gameBus.emit('hud:level-intro', this.getCurrentLevel().id, this.episodeIndex + 1);
    }
  }

  private completeCurrentLevel(): void {
    if (this.isCustomLevel) {
      this.starsCollected = countStarMaskBits(this.runStarMask & 0b111);
      this.lastLevelClearPrevStars = 0;
      this.lastLevelClearTotalStars = this.starsCollected;
      this.lastLevelClearPose = drawNextLevelCompletePose(this.saveData);
      this.levelClearRunId += 1;
      return;
    }
    const levelNum = this.levelIndex + 1;
    const epProg = this.getEpisodeProgress();
    if (!epProg.completedLevels.includes(levelNum)) {
      epProg.completedLevels = [...epProg.completedLevels, levelNum].sort((a, b) => a - b);
    }
    const key = String(levelNum);
    const prevMask = this.levelStartStarMask & 0b111;
    const savedMask = (epProg.levelStarMasks[key] ?? 0) & 0b111;
    const mergedMask = (savedMask | this.runStarMask) & 0b111;
    this.runStarMask = mergedMask;
    this.starsCollected = countStarMaskBits(mergedMask);
    this.lastLevelClearPrevStars = Math.min(this.starsCollected, countStarMaskBits(prevMask));
    this.lastLevelClearTotalStars = this.starsCollected;
    const isBossLevel = Boolean(this.getCurrentLevel().boss) || levelNum === 15;
    if (isBossLevel) {
      this.lastBossDefeatPose = drawNextBossDefeatPose(this.saveData);
    } else {
      this.lastLevelClearPose = drawNextLevelCompletePose(this.saveData);
    }
    this.levelClearRunId += 1;
    epProg.levelStarMasks = {
      ...epProg.levelStarMasks,
      [key]: mergedMask,
    };
    epProg.levelStars = {
      ...epProg.levelStars,
      [key]: this.starsCollected,
    };
    if (getEpisodeCollectedStars(epProg) >= EPISODE_STARS_TOTAL && !epProg.chestOpened) {
      this.pendingChestOpenEpisode = this.episodeIndex;
    }
    if (levelNum < LEVELS.length) {
      epProg.unlockedLevel = Math.max(epProg.unlockedLevel, levelNum + 1);
    }
    if ((isEpisodeCompleted(epProg) || levelNum >= LEVELS.length) && this.episodeIndex + 1 < EPISODE_COUNT) {
      const nextEpProg = this.getEpisodeProgress(this.episodeIndex + 1);
      nextEpProg.unlockedLevel = Math.max(nextEpProg.unlockedLevel, 1);
    }
    this.syncLegacySaveFields();
    persistSaveData(this.saveData);
  }

  private advanceToNextLevel(): void {
    if (this.isCustomLevel) {
      this.restartCurrentLevel();
      return;
    }
    const nextIdx = this.levelIndex + 1;
    if (nextIdx >= LEVELS.length) {
      if (this.episodeIndex + 1 < EPISODE_COUNT) {
        this.episodeIndex += 1;
        this.saveData.currentEpisode = this.episodeIndex;
        const nextEpProg = this.getEpisodeProgress(this.episodeIndex);
        nextEpProg.unlockedLevel = Math.max(nextEpProg.unlockedLevel, 1);
        this.syncLegacySaveFields();
        persistSaveData(this.saveData);
        this.selectLevel(0);
        return;
      }
      this.setScreen('victory');
      return;
    }
    this.levelIndex = nextIdx;
    this.lives = this.maxLives;
    const epProg = this.getEpisodeProgress();
    epProg.unlockedLevel = Math.max(epProg.unlockedLevel, this.levelIndex + 1);
    this.syncLegacySaveFields();
    persistSaveData(this.saveData);
    this.buildLevel(this.levelIndex);
    this.setScreen('playing');
    gameBus.emit('hud:level-intro', this.getCurrentLevel().id, this.episodeIndex + 1);
  }

  private clearLevelObjects(): void {
    this.movingPlatforms = [];
    this.mushrooms = [];
    this.hedgehogs = [];
    this.bats = [];
    this.armadillos = [];
    this.echidnas = [];
    this.echidnaNeedles = [];
    this.retractableSpikes = [];
    this.secretWalls = [];
    this.climbRopes = [];
    this.thornPits = [];
    this.isClimbingRope = false;
    this.activeRope = null;
    this.ropeReleaseCooldown = 0;
    this.checkpoints = [];
    this.rockDroppers = [];
    this.heartDrops = [];
    this.coinDrops = [];
    this.startPlatformImgs = [];
    this.startPlatformCollider = undefined;
    this.startPlatformBounds = undefined;
    this.startPlatformDisappeared = false;
    this.boss = undefined;
    this.keySprite = undefined;
    this.doorSprite = undefined;
    this.doorGlow = undefined;
    this.doorAura = undefined;
    this.doorLeafLeft = undefined;
    this.doorLeafRight = undefined;
    this.doorLock = undefined;
    this.doorExitProp?.destroy();
    this.doorExitProp = undefined;
    this.doorExitHalo?.destroy();
    this.doorExitHalo = undefined;
    this.startHintText = undefined;
    this.activeMovingPlatform = null;
    this.clearBossArenaEffects();

    if (this.platformGroup?.children) this.platformGroup.clear(true, true);
    if (this.solidWallGroup?.children) this.solidWallGroup.clear(true, true);
    if (this.rockGroup?.children) this.rockGroup.clear(true, true);
    if (this.starGroup?.children) this.starGroup.clear(true, true);
    if (this.staticCoinGroup?.children) this.staticCoinGroup.clear(true, true);
    this.clearAllActiveFlames();
    if (this.flameMouthGlow?.active) this.flameMouthGlow.destroy();
    this.flameMouthGlow = undefined;
    if (this.flameGroup?.children) this.flameGroup.clear(true, true);
    if (this.heartDropGroup?.children) this.heartDropGroup.clear(true, true);
    if (this.coinDropGroup?.children) this.coinDropGroup.clear(true, true);
    if (this.needleGroup?.children) this.needleGroup.clear(true, true);
    if (this.levelGroup?.children) this.levelGroup.clear(true, true);
  }

  private buildLevel(idx: number): void {
    this.levelBuildId += 1;
    this.clearLevelObjects();
    const level: LevelDef = this.getCurrentLevel(idx);

    this.hasKey = false;
    const epProg = this.getEpisodeProgress();
    const savedStarMask = this.isCustomLevel ? 0 : (epProg.levelStarMasks[String(level.id)] ?? 0) & 0b111;
    this.levelStartStarMask = savedStarMask;
    this.runStarMask = savedStarMask;
    this.starsCollected = countStarMaskBits(savedStarMask);
    this.starsTotal = level.stars.length;
    this.celebrating = false;
    this.invulnTimer = 0;
    this.respawnTimer = 0;
    this.activeCheckpoint = null;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.zoomPulseActive = false;
    this.flameCooldown = 0;
    this.flameInputSuppressTimer = 0.26;
    this.lastFlamePressed = true;
    this.lastJumpPressed = true;
    resetTouchInput();
    this.flameAnimTimer = 0;
    this.pendingFlameShot = false;
    this.pendingFlameDelay = 0;
    this.flameMouthEmberTimer = 0;
    this.airborneAnimGrace = 0;
    this.idleBlinkTimer = 2.6;
    this.idleBlinkActive = 0;
    this.runStepDustTimer = 0;
    this.runStepSoundTimer = 0.08;
    this.runStepAlt = false;
    this.landAnimTimer = 0;
    this.runStopping = false;
    this.isClimbingRope = false;
    this.activeRope = null;
    this.ropeReleaseCooldown = 0;
    this.playerPlatformId = null;
    this.playerSamePlatformTimer = 0;

    // Sync BGM track for the active screen (menu screens keep bgm_menu; Level 15 starts with bgm_forest until arena entry)
    this.syncBgmForScreen();

    this.physics.world.setBounds(0, -160, level.worldWidth, level.worldHeight + 360);
    this.cameras.main.setBounds(0, 0, level.worldWidth, level.worldHeight);
    if (this.ambientEmitter) {
      this.ambientEmitter.setConfig({
        x: { min: 0, max: level.worldWidth },
        y: { min: 100, max: level.worldHeight - 80 },
      });
      this.ambientEmitter.setVisible(!level.boss);
    }
    this.updateCameraLayout();
    this.applyLevelBackground(level);
    this.setupBossArenaEffects(level);

    const levelGroup = this.levelGroup ?? (this.levelGroup = this.add.group());
    const platformGroup = this.physics.add.staticGroup();
    const solidWallGroup = this.physics.add.staticGroup();
    const rockGroup = this.physics.add.group({ allowGravity: true, immovable: false });
    const starGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    const staticCoinGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    const flameGroup = this.physics.add.group({ allowGravity: false, immovable: false });
    const heartDropGroup = this.physics.add.group({ allowGravity: true, immovable: false });
    const coinDropGroup = this.physics.add.group({ allowGravity: true, immovable: false });
    const needleGroup = this.physics.add.group({ allowGravity: false, immovable: false });
    this.platformGroup = platformGroup;
    this.solidWallGroup = solidWallGroup;
    this.rockGroup = rockGroup;
    this.starGroup = starGroup;
    this.staticCoinGroup = staticCoinGroup;
    this.flameGroup = flameGroup;
    this.heartDropGroup = heartDropGroup;
    this.coinDropGroup = coinDropGroup;
    this.needleGroup = needleGroup;

    // 0. Decorative Scenery Props (ancient shrine arches, hollow tree trunk, etc.)
    for (const prop of level.sceneryProps ?? []) {
      if (!this.textures.exists(prop.key)) continue;
      const img = this.add
        .image(prop.x, prop.y, prop.key)
        .setOrigin(prop.originX ?? 0.5, prop.originY ?? 1)
        .setScale(prop.scale)
        .setFlipX(Boolean(prop.flipX))
        .setAlpha(prop.alpha ?? 1)
        .setDepth(prop.depth ?? 4.5);
      levelGroup.add(img);
    }

    // 1. Floating Earth / Stone Ruin / One-Way Wooden Platforms (one-way pass-through from below)
    for (const plat of level.platforms) {
      const style = plat.style ?? 'earth';
      const blockSpan = 118;
      const totalWidth =
        style === 'wood' && plat.widthPx ? plat.widthPx : plat.blocks * blockSpan + 6;
      const startX = plat.x - (plat.blocks - 1) * blockSpan * 0.5;
      const blockImgs: Phaser.GameObjects.Image[] = [];

      // Optional deep earthen/stone sub-ground fill so pits read as true chasms
      if (plat.extendGroundFill) {
        const leftEdge = plat.x - totalWidth * 0.5 + 4;
        const fillW = totalWidth - 8;
        const fillTop = plat.y + (style === 'ruin' ? 68 : 44);
        const fillH = Math.max(64, level.worldHeight - fillTop + 80);
        const subRect = this.add
          .rectangle(leftEdge, fillTop, fillW, fillH, style === 'ruin' ? 0x2a2f2b : 0x3b2a20, 1)
          .setOrigin(0, 0)
          .setDepth(4.2);
        levelGroup.add(subRect);

        const cols = Math.max(1, Math.floor(fillW / WALL_TILE_SIZE));
        const rows = Math.max(1, Math.ceil(fillH / WALL_TILE_SIZE));
        const tileStepX = fillW / cols;
        const tileScaleX = tileStepX / 246;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const tile = this.add
              .image(
                leftEdge + c * tileStepX + tileStepX * 0.5,
                fillTop + r * WALL_TILE_SIZE + WALL_TILE_SIZE * 0.5,
                'stone_wall_block'
              )
              .setOrigin(0.5, 0.5)
              .setScale(tileScaleX, WALL_TILE_SCALE)
              .setTint(style === 'ruin' ? 0x627065 : 0x7c6a5e)
              .setDepth(4.4);
            levelGroup.add(tile);
          }
        }
      }

      if (style === 'wood' && this.textures.exists('wood_platform')) {
        const scaleX = totalWidth / 490;
        const scaleY = Phaser.Math.Clamp(scaleX * 0.88, 0.28, 0.44);
        const img = this.add
          .image(plat.x, plat.y - 6, 'wood_platform')
          .setOrigin(0.5, 0)
          .setScale(scaleX, scaleY)
          .setDepth(5.2);
        levelGroup.add(img);
        blockImgs.push(img);
      } else if (style === 'ruin' && this.textures.exists('ruin_stone_block')) {
        for (let i = 0; i < plat.blocks; i++) {
          const bx = startX + i * blockSpan;
          const img = this.add
            .image(bx, plat.y - 6, 'ruin_stone_block')
            .setOrigin(0.5, 0)
            .setScale(0.285, 0.235)
            .setDepth(5);
          levelGroup.add(img);
          blockImgs.push(img);
        }
      } else {
        for (let i = 0; i < plat.blocks; i++) {
          const bx = startX + i * blockSpan;
          const img = this.add
            .image(bx, plat.y - 8, 'earth_block')
            .setOrigin(0.5, 0)
            .setScale(0.25)
            .setDepth(5);
          levelGroup.add(img);
          blockImgs.push(img);
        }
      }

      const colliderH = style === 'wood' ? 24 : 36;
      const collider = this.add.zone(plat.x, plat.y + colliderH * 0.5, totalWidth - 8, colliderH);
      this.physics.add.existing(collider, true);
      const body = collider.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      body.checkCollision.up = true;
      platformGroup.add(collider);
      levelGroup.add(collider);

      if (plat.isStartPlatform) {
        this.startPlatformImgs = blockImgs;
        this.startPlatformCollider = collider;
        this.startPlatformBounds = {
          minX: plat.x - totalWidth * 0.5,
          maxX: plat.x + totalWidth * 0.5,
          y: plat.y,
        };
      }
    }

    // 1a. Wooden Suspension Bridges (one-way walkable top)
    for (const br of level.suspensionBridges ?? []) {
      if (this.textures.exists('suspension_bridge')) {
        const sx = br.width / 478;
        const sy = Phaser.Math.Clamp(sx * 0.85, 0.45, 0.72);
        const img = this.add
          .image(br.x, br.y - 18, 'suspension_bridge')
          .setOrigin(0.5, 0.5)
          .setScale(sx, sy)
          .setDepth(5.3);
        levelGroup.add(img);
      }
      const bZone = this.add.zone(br.x, br.y + 12, br.width - 14, 24);
      this.physics.add.existing(bZone, true);
      const bBody = bZone.body as Phaser.Physics.Arcade.StaticBody;
      bBody.checkCollision.down = false;
      bBody.checkCollision.left = false;
      bBody.checkCollision.right = false;
      bBody.checkCollision.up = true;
      platformGroup.add(bZone);
      levelGroup.add(bZone);
    }

    // 1a-2. Climbable Ropes / Vines (scaffolding & hollow tree)
    for (const rope of level.climbRopes ?? []) {
      const gfx = this.add.graphics().setDepth(5.8);
      const topY = rope.topY;
      const botY = rope.bottomY;
      // Subtle dark outline
      gfx.lineStyle(9, 0x3b2412, 0.92);
      gfx.beginPath();
      gfx.moveTo(rope.x, topY);
      gfx.lineTo(rope.x, botY);
      gfx.strokePath();
      // Warm braided hemp rope core
      gfx.lineStyle(5, 0xd8a860, 1);
      gfx.beginPath();
      gfx.moveTo(rope.x, topY);
      gfx.lineTo(rope.x, botY);
      gfx.strokePath();
      // Knots & small forest vine leaves every 28px
      for (let ry = topY + 14; ry < botY - 8; ry += 28) {
        gfx.fillStyle(0x9a6b32, 1);
        gfx.fillRoundedRect(rope.x - 5, ry - 3, 10, 6, 2);
        gfx.fillStyle(0xf0c97e, 0.9);
        gfx.fillRect(rope.x - 3, ry - 2, 4, 2);
        if (Math.floor((ry - topY) / 28) % 2 === 0) {
          const leafDir = Math.floor((ry - topY) / 56) % 2 === 0 ? 1 : -1;
          gfx.fillStyle(0x52a846, 0.95);
          gfx.fillEllipse(rope.x + leafDir * 8, ry, 9, 4.5);
        }
      }
      // Top wooden anchor peg
      gfx.fillStyle(0x5b391e, 1);
      gfx.fillRoundedRect(rope.x - 10, topY - 4, 20, 8, 3);
      levelGroup.add(gfx);

      this.climbRopes.push({
        x: rope.x,
        topY,
        bottomY: botY,
      });
    }

    // 1a-3. Lower Danger Chasm Thorny Brambles
    for (const pit of level.thornPits ?? []) {
      const tileW = 240;
      const count = Math.max(1, Math.ceil(pit.width / tileW));
      const actualTileW = pit.width / count;
      const scaleX = actualTileW / 512;
      const scaleY = 0.56;
      const mist = this.add
        .rectangle(pit.x + pit.width * 0.5, pit.y - 26, pit.width + 24, 92, 0x3b1f4c, 0.34)
        .setDepth(11.1);
      levelGroup.add(mist);
      for (let i = 0; i < count; i++) {
        const tx = pit.x + i * actualTileW + actualTileW * 0.5;
        if (this.textures.exists('thorn_bramble')) {
          const bramble = this.add
            .image(tx, pit.y + 10, 'thorn_bramble')
            .setOrigin(0.5, 1)
            .setScale(scaleX * 1.03, scaleY)
            .setDepth(11.5);
          levelGroup.add(bramble);
        }
      }
      this.thornPits.push({
        left: pit.x + 8,
        right: pit.x + pit.width - 8,
        top: pit.y - 46,
        bottom: pit.y + 40,
      });
    }

    // 1b. Solid Stone/Earth Walls (full 4-sided collision)
    for (const wall of level.solidWalls ?? []) {
      const w = wall.cols * WALL_TILE_SIZE;
      const h = wall.rows * WALL_TILE_SIZE;
      for (let r = 0; r < wall.rows; r++) {
        for (let c = 0; c < wall.cols; c++) {
          const tile = this.add
            .image(
              wall.x + c * WALL_TILE_SIZE + WALL_TILE_SIZE * 0.5,
              wall.y + r * WALL_TILE_SIZE + WALL_TILE_SIZE * 0.5,
              'stone_wall_block'
            )
            .setOrigin(0.5, 0.5)
            .setScale(WALL_TILE_SCALE)
            .setDepth(5.4);
          levelGroup.add(tile);
        }
      }
      const wallCollider = this.add.zone(wall.x + w * 0.5, wall.y + h * 0.5, w, h);
      this.physics.add.existing(wallCollider, true);
      solidWallGroup.add(wallCollider);
      levelGroup.add(wallCollider);
    }

    // 1c. Secret Wall Passages (illusory stone masonry that fades when walked through)
    for (const sw of level.secretWalls ?? []) {
      const w = sw.cols * WALL_TILE_SIZE;
      const h = sw.rows * WALL_TILE_SIZE;
      const tiles: Phaser.GameObjects.Image[] = [];
      for (let r = 0; r < sw.rows; r++) {
        for (let c = 0; c < sw.cols; c++) {
          const tile = this.add
            .image(
              sw.x + c * WALL_TILE_SIZE + WALL_TILE_SIZE * 0.5,
              sw.y + r * WALL_TILE_SIZE + WALL_TILE_SIZE * 0.5,
              'stone_wall_block'
            )
            .setOrigin(0.5, 0.5)
            .setScale(WALL_TILE_SCALE)
            .setTint(0xf2eadc)
            .setDepth(12.2);
          levelGroup.add(tile);
          tiles.push(tile);
        }
      }
      this.secretWalls.push({
        x: sw.x,
        y: sw.y,
        width: w,
        height: h,
        tiles,
        revealed: false,
        currentAlpha: 1,
      });
    }

    // 2. Moving Mossy Log Platforms
    for (const mp of level.movingPlatforms) {
      const sprite = this.physics.add.image(mp.x, mp.y, 'moving_platform').setScale(0.29).setDepth(6);
      const body = sprite.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      body.moves = false;
      body.setSize(420, 110);
      body.setOffset(46, 124);
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      body.checkCollision.up = true;
      body.updateFromGameObject();
      body.prev.copy(body.position);
      body.prevFrame.copy(body.position);
      levelGroup.add(sprite);

      this.movingPlatforms.push({
        sprite,
        startX: mp.x,
        startY: mp.y,
        endX: mp.endX,
        endY: mp.endY,
        speed: mp.speed,
        progress: 0,
        dir: 1,
        prevX: mp.x,
        prevY: mp.y,
        deltaX: 0,
        deltaY: 0,
      });
    }

    // 3. Bouncy Mushroom Pads (classic or glowing forest ruins cluster)
    for (const m of level.mushrooms) {
      const useGlow = m.style === 'glow' && this.textures.exists('glow_mushroom_pad');
      const sprite = this.physics.add
        .image(m.x, m.y + (useGlow ? 4 : 0), useGlow ? 'glow_mushroom_pad' : 'mushroom_pad')
        .setOrigin(0.5, 1)
        .setScale(useGlow ? 0.205 : 0.27)
        .setDepth(7);
      const body = sprite.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      if (useGlow) {
        body.setSize(320, 210);
        body.setOffset(96, 185);
      } else {
        body.setSize(190, 110);
        body.setOffset(33, 24);
      }
      body.updateFromGameObject();
      levelGroup.add(sprite);

      this.mushrooms.push({
        sprite,
        bounceVy: m.bounceVy ?? -830,
        cooldown: 0,
      });
    }

    // 4. Checkpoint Flags (v3 pole + mossy base nestled on grass + multi-strip waving flag)
    for (let cpIdx = 0; cpIdx < level.checkpoints.length; cpIdx++) {
      const cp = level.checkpoints[cpIdx];
      const baseY = cp.y + CHECKPOINT_GROUND_SINK;
      const flagLowY = baseY - CHECKPOINT_FLAG_LOW_OFFSET;
      const flagTopY = baseY - CHECKPOINT_FLAG_TOP_OFFSET;

      const glow = this.add
        .image(cp.x + 6, flagTopY - 4, 'checkpoint_glow')
        .setOrigin(0.5, 0.5)
        .setScale(0.25)
        .setAlpha(0)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(6.2);
      levelGroup.add(glow);

      const pole = this.add
        .image(cp.x, baseY, 'checkpoint_pole_v3')
        .setOrigin(0.5, 1)
        .setScale(CHECKPOINT_POLE_SCALE)
        .setDepth(6.4);
      levelGroup.add(pole);

      const flagStrips: Phaser.GameObjects.Image[] = [];
      const texW = 256;
      const texH = 256;
      for (let i = 0; i < CHECKPOINT_FLAG_STRIPS; i++) {
        const sx = Math.floor((i * texW) / CHECKPOINT_FLAG_STRIPS);
        const nextSx = Math.floor(((i + 1) * texW) / CHECKPOINT_FLAG_STRIPS);
        const cropW = i < CHECKPOINT_FLAG_STRIPS - 1 ? nextSx - sx + 1.5 : texW - sx;
        const strip = this.add
          .image(cp.x + CHECKPOINT_FLAG_ATTACH_X, flagLowY, 'checkpoint_flag_v3')
          .setOrigin(0, 0.5)
          .setScale(CHECKPOINT_FLAG_SCALE)
          .setCrop(sx, 0, cropW, texH)
          .setDepth(6.7);
        levelGroup.add(strip);
        flagStrips.push(strip);
      }

      const zone = this.add.zone(cp.x, cp.y - 46, 52, 96);
      this.physics.add.existing(zone, true);
      levelGroup.add(zone);

      const cpRuntime: CheckpointRuntime = {
        x: cp.x,
        y: cp.y,
        baseY,
        flagLowY,
        flagTopY,
        pole,
        glow,
        flagStrips,
        zone,
        activated: false,
        raiseProgress: 0,
        unfurlProgress: 0,
        wavePhase: cpIdx * 1.7,
        gustBoost: 0,
        hoistSparkleTimer: 0,
      };
      this.renderCheckpointFlag(cpRuntime);
      this.checkpoints.push(cpRuntime);
    }

    // 5. Layered Exit Door (portal glow + aura + double hinged wooden wings + mossy stone arch + golden lock)
    const doorVisualY = level.doorPos.y + DOOR_GROUND_SINK;
    this.doorGlow = this.add
      .image(level.doorPos.x, doorVisualY, 'door_portal_glow')
      .setOrigin(0.5, 1)
      .setScale(DOOR_SCALE)
      .setDepth(5.5)
      .setVisible(false);
    this.doorAura = this.add
      .image(level.doorPos.x, doorVisualY, 'door_threshold_aura')
      .setOrigin(0.5, 1)
      .setScale(DOOR_SCALE * 1.18)
      .setDepth(5.6)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this.doorLeafLeft = this.add
      .image(level.doorPos.x + DOOR_LEFT_HINGE_OFFSET, doorVisualY, 'door_leaf_left')
      .setOrigin(58 / 256, 1)
      .setScale(DOOR_SCALE)
      .setDepth(6.0);
    this.doorLeafRight = this.add
      .image(level.doorPos.x + DOOR_RIGHT_HINGE_OFFSET, doorVisualY, 'door_leaf_right')
      .setOrigin(198 / 256, 1)
      .setScale(DOOR_SCALE)
      .setDepth(6.0);
    this.doorSprite = this.physics.add
      .sprite(level.doorPos.x, doorVisualY, 'door_arch')
      .setOrigin(0.5, 1)
      .setScale(DOOR_SCALE)
      .setDepth(6.2);
    const doorBody = this.doorSprite.body as Phaser.Physics.Arcade.Body;
    doorBody.setAllowGravity(false);
    doorBody.setImmovable(true);
    doorBody.setSize(140, 190);
    doorBody.setOffset(58, 56);
    doorBody.updateFromGameObject();
    this.doorLock = this.add
      .image(level.doorPos.x, doorVisualY - DOOR_LOCK_Y_OFFSET, 'door_lock')
      .setOrigin(0.5, 0.5)
      .setScale(DOOR_SCALE)
      .setDepth(6.3);
    levelGroup.add(this.doorGlow);
    levelGroup.add(this.doorAura);
    levelGroup.add(this.doorLeafLeft);
    levelGroup.add(this.doorLeafRight);
    levelGroup.add(this.doorSprite);
    levelGroup.add(this.doorLock);

    // 6. Golden Key (spawned after player exists, or dropped by boss on defeat)

    // 7. Star Collectibles (persistent per-star tracking)
    level.stars.forEach((s, starIdx) => {
      const alreadyCollected = Boolean(savedStarMask & (1 << starIdx));
      if (alreadyCollected) {
        const ghost = this.add
          .image(s.x, s.y, 'hud_star')
          .setOrigin(0.5, 0.5)
          .setScale(0.62)
          .setAlpha(0.32)
          .setTint(0xb8c8b8)
          .setDepth(7.5);
        levelGroup.add(ghost);
        return;
      }
      const star = this.physics.add
        .image(s.x, s.y, 'hud_star')
        .setOrigin(0.5, 0.5)
        .setScale(0.66)
        .setDepth(8);
      starGroup.add(star);
      star.setData('starIndex', starIdx);
      const sBody = star.body as Phaser.Physics.Arcade.Body;
      sBody.setAllowGravity(false);
      sBody.setImmovable(true);
      sBody.setSize(52, 52);
      sBody.setOffset(5, 4);
      sBody.updateFromGameObject();
      this.tweens.add({
        targets: star,
        y: s.y - 6,
        duration: 850 + Math.random() * 250,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.tweens.add({
        targets: star,
        scaleX: 0.72,
        scaleY: 0.72,
        duration: 1050 + Math.random() * 200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // 7b. Placed Coins in Jump Arcs (using existing hud_coin sprite & pickup flow)
    (level.coins ?? []).forEach((c, coinIdx) => {
      const coin = this.physics.add
        .image(c.x, c.y, 'hud_coin')
        .setOrigin(0.5, 0.5)
        .setScale(0.46)
        .setDepth(8);
      staticCoinGroup.add(coin);
      coin.setData('coinValue', 1);
      const cBody = coin.body as Phaser.Physics.Arcade.Body;
      cBody.setAllowGravity(false);
      cBody.setImmovable(true);
      cBody.setSize(52, 52);
      cBody.setOffset(5, 5);
      cBody.updateFromGameObject();
      this.tweens.add({
        targets: coin,
        y: c.y - 5,
        duration: 820 + (coinIdx % 5) * 90,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // 8. Spiky Hedgehogs
    for (const h of level.hedgehogs) {
      const hog = this.physics.add
        .sprite(h.x, h.y, 'hedgehog_walk', 6)
        .setOrigin(0.5, 1)
        .setScale(0.21)
        .setDepth(9);
      const hBody = hog.body as Phaser.Physics.Arcade.Body;
      hBody.setAllowGravity(false);
      hBody.setImmovable(true);
      hBody.moves = false;
      hBody.setSize(165, 125);
      hBody.setOffset(45, 122);
      hBody.updateFromGameObject();
      hBody.prev.copy(hBody.position);
      hBody.prevFrame.copy(hBody.position);
      hog.play('hedgehog_patrol');
      levelGroup.add(hog);

      const barY = h.y - 46;
      const hpBarBg = this.add
        .rectangle(h.x, barY, ENEMY_HP_BAR_W + 2, ENEMY_HP_BAR_H + 2, 0x1c0f0f, 0.85)
        .setOrigin(0.5, 0.5)
        .setDepth(14);
      const hpBarFill = this.add
        .rectangle(h.x - ENEMY_HP_BAR_W * 0.5, barY, ENEMY_HP_BAR_W, ENEMY_HP_BAR_H, 0xe63939, 1)
        .setOrigin(0, 0.5)
        .setDepth(14.1);
      levelGroup.add(hpBarBg);
      levelGroup.add(hpBarFill);

      this.hedgehogs.push({
        sprite: hog,
        minX: h.minX,
        maxX: h.maxX,
        speed: h.speed,
        dir: 1,
        hp: HEDGEHOG_MAX_HP,
        maxHp: HEDGEHOG_MAX_HP,
        hitFlashTimer: 0,
        hpBarBg,
        hpBarFill,
      });
    }

    // 9. Flying Bats
    for (const b of level.bats) {
      const initPhase = Math.random() * Math.PI * 2;
      const ampY = b.ampY ?? 22;
      const startY = b.y + Math.sin(initPhase) * ampY;
      const batSprite = this.physics.add
        .sprite(b.x, startY, 'bat_fly_anim', 16)
        .setOrigin(0.5, 0.5)
        .setScale(BAT_ANIM_SCALE)
        .setDepth(10);
      const bBody = batSprite.body as Phaser.Physics.Arcade.Body;
      bBody.setAllowGravity(false);
      bBody.setImmovable(true);
      bBody.moves = false;
      bBody.setSize(192, 154);
      bBody.setOffset(160, 179);
      bBody.updateFromGameObject();
      bBody.prev.copy(bBody.position);
      bBody.prevFrame.copy(bBody.position);
      batSprite.play({ key: 'bat_fly', startFrame: Phaser.Math.Between(0, 9) });
      levelGroup.add(batSprite);

      const barY = startY - 34;
      const hpBarBg = this.add
        .rectangle(b.x, barY, ENEMY_HP_BAR_W + 2, ENEMY_HP_BAR_H + 2, 0x1c0f0f, 0.85)
        .setOrigin(0.5, 0.5)
        .setDepth(14);
      const hpBarFill = this.add
        .rectangle(b.x - ENEMY_HP_BAR_W * 0.5, barY, ENEMY_HP_BAR_W, ENEMY_HP_BAR_H, 0xe63939, 1)
        .setOrigin(0, 0.5)
        .setDepth(14.1);
      levelGroup.add(hpBarBg);
      levelGroup.add(hpBarFill);

      const midX = (b.minX + b.maxX) * 0.5;
      const halfSpan = Math.max(1, (b.maxX - b.minX) * 0.5);
      const initNorm = Phaser.Math.Clamp((b.x - midX) / halfSpan, -1, 1);

      this.bats.push({
        sprite: batSprite,
        minX: b.minX,
        maxX: b.maxX,
        baseY: b.y,
        speed: b.speed,
        ampY,
        freqY: b.freqY ?? 3.2,
        phase: initPhase,
        patrolPhase: Math.asin(initNorm),
        prevX: b.x,
        prevY: startY,
        dir: 1,
        hp: BAT_MAX_HP,
        maxHp: BAT_MAX_HP,
        hitFlashTimer: 0,
        hpBarBg,
        hpBarFill,
      });
    }

    // 10. Boss Guardian (Level 9)
    if (level.boss) {
      const bd = level.boss;
      const bossSprite = this.physics.add
        .sprite(bd.x, bd.y, 'boss_bull')
        .setOrigin(0.5, 1)
        .setScale(BOSS_SCALE)
        .setDepth(10);
      const bossBody = bossSprite.body as Phaser.Physics.Arcade.Body;
      bossBody.setAllowGravity(false);
      bossBody.setImmovable(true);
      bossBody.moves = false;
      levelGroup.add(bossSprite);

      this.boss = {
        name: bd.name,
        sprite: bossSprite,
        minX: bd.minX,
        maxX: bd.maxX,
        groundY: bd.y,
        hp: bd.maxHp,
        maxHp: bd.maxHp,
        chargeSpeed: bd.chargeSpeed,
        triggerX: bd.triggerX,
        state: 'idle',
        stateTimer: 0.9,
        hitFlashTimer: 0,
        dustTimer: 0,
        snortTimer: 0,
        dir: -1,
        vx: 0,
        vy: 0,
        targetX: bd.x,
        targetY: bd.y,
        jumpRamCooldown: 0,
        engaged: false,
      };
      this.syncBossBody();
      bossSprite.on('animationstart', () => {
        this.applyBossScale();
        this.syncBossBody();
      });
      bossSprite.on('animationupdate', () => this.syncBossBody());
    }

    // 11. Falling Rock Droppers
    for (const rd of level.rockDroppers) {
      const warnLine = this.add
        .rectangle(rd.x, rd.warnY + 140, 6, 280, 0xff7058, 0.0)
        .setDepth(4);
      const warnIcon = this.add
        .image(rd.x, rd.warnY, 'warn_px')
        .setScale(0.275)
        .setAlpha(0)
        .setDepth(15);
      levelGroup.add(warnLine);
      levelGroup.add(warnIcon);

      this.rockDroppers.push({
        x: rd.x,
        spawnY: rd.spawnY,
        warnY: rd.warnY,
        intervalSec: rd.intervalSec,
        timerSec: rd.initialDelaySec,
        fallSpeed: rd.fallSpeed ?? 320,
        warningActive: false,
        warnIcon,
        warnLine,
      });
    }

    // 11b. Armadillos (Броненосец — 2 HP, curls into invulnerable ball periodically)
    for (const a of level.armadillos ?? []) {
      const sprite = this.physics.add
        .sprite(a.x, a.y + 2, 'armadillo_walk')
        .setOrigin(0.5, 1)
        .setScale(ARMADILLO_WALK_SCALE)
        .setDepth(9);
      const aBody = sprite.body as Phaser.Physics.Arcade.Body;
      aBody.setAllowGravity(false);
      aBody.setImmovable(true);
      aBody.moves = false;
      aBody.setSize(165, 118);
      aBody.setOffset(46, 130);
      aBody.updateFromGameObject();
      aBody.prev.copy(aBody.position);
      aBody.prevFrame.copy(aBody.position);
      levelGroup.add(sprite);

      const barY = a.y - 46;
      const hpBarBg = this.add
        .rectangle(a.x, barY, ENEMY_HP_BAR_W + 2, ENEMY_HP_BAR_H + 2, 0x1c0f0f, 0.85)
        .setOrigin(0.5, 0.5)
        .setDepth(14);
      const hpBarFill = this.add
        .rectangle(a.x - ENEMY_HP_BAR_W * 0.5, barY, ENEMY_HP_BAR_W, ENEMY_HP_BAR_H, 0xe63939, 1)
        .setOrigin(0, 0.5)
        .setDepth(14.1);
      levelGroup.add(hpBarBg);
      levelGroup.add(hpBarFill);

      const walkDuration = a.walkDuration ?? 3.1;
      const curlDuration = a.curlDuration ?? 2.2;
      this.armadillos.push({
        sprite,
        minX: a.minX,
        maxX: a.maxX,
        groundY: a.y,
        speed: a.speed,
        dir: 1,
        state: 'walking',
        stateTimer: walkDuration * (0.65 + Math.random() * 0.35),
        walkDuration,
        curlDuration,
        wobblePhase: Math.random() * Math.PI * 2,
        hp: ARMADILLO_MAX_HP,
        maxHp: ARMADILLO_MAX_HP,
        hitFlashTimer: 0,
        hpBarBg,
        hpBarFill,
      });
    }

    // 11c. Echidnas (Ехидна — 3 HP, bursts into radial needles on death)
    for (const e of level.echidnas ?? []) {
      const sprite = this.physics.add
        .sprite(e.x, e.y + 2, 'echidna_walk')
        .setOrigin(0.5, 1)
        .setScale(ECHIDNA_SCALE)
        .setDepth(9);
      const eBody = sprite.body as Phaser.Physics.Arcade.Body;
      eBody.setAllowGravity(false);
      eBody.setImmovable(true);
      eBody.moves = false;
      eBody.setSize(172, 138);
      eBody.setOffset(38, 110);
      eBody.updateFromGameObject();
      eBody.prev.copy(eBody.position);
      eBody.prevFrame.copy(eBody.position);
      levelGroup.add(sprite);

      const barY = e.y - 54;
      const hpBarBg = this.add
        .rectangle(e.x, barY, ENEMY_HP_BAR_W + 2, ENEMY_HP_BAR_H + 2, 0x1c0f0f, 0.85)
        .setOrigin(0.5, 0.5)
        .setDepth(14);
      const hpBarFill = this.add
        .rectangle(e.x - ENEMY_HP_BAR_W * 0.5, barY, ENEMY_HP_BAR_W, ENEMY_HP_BAR_H, 0xe63939, 1)
        .setOrigin(0, 0.5)
        .setDepth(14.1);
      levelGroup.add(hpBarBg);
      levelGroup.add(hpBarFill);

      this.echidnas.push({
        sprite,
        minX: e.minX,
        maxX: e.maxX,
        groundY: e.y,
        speed: e.speed,
        dir: 1,
        wobblePhase: Math.random() * Math.PI * 2,
        hp: ECHIDNA_MAX_HP,
        maxHp: ECHIDNA_MAX_HP,
        hitFlashTimer: 0,
        hpBarBg,
        hpBarFill,
      });
    }

    // 11d. Retractable Ground Spikes
    for (const sp of level.retractableSpikes ?? []) {
      const upDuration = sp.upDuration ?? 1.6;
      const downDuration = sp.downDuration ?? 1.8;
      const cycleLen = downDuration + SPIKE_WARN_SEC + upDuration + SPIKE_RETRACT_SEC;
      const offset = ((sp.initialOffsetSec ?? 0) % cycleLen + cycleLen) % cycleLen;

      const socket = this.add
        .image(sp.x, sp.y + 5, 'spike_socket')
        .setOrigin(0.5, 1)
        .setScale(SPIKE_SCALE * 1.04)
        .setDepth(7.7);
      levelGroup.add(socket);

      const sprite = this.add
        .image(sp.x, sp.y + 4, 'ground_spikes')
        .setOrigin(0.5, 1)
        .setScale(SPIKE_SCALE)
        .setDepth(7.5);
      levelGroup.add(sprite);

      const spikeRuntime: RetractableSpikeRuntime = {
        sprite,
        socket,
        x: sp.x,
        y: sp.y,
        upDuration,
        downDuration,
        timer: offset,
        phase: 'down',
        activeHurt: false,
      };
      this.syncRetractableSpikeVisual(spikeRuntime);
      this.retractableSpikes.push(spikeRuntime);
    }

    // 12. Controls hint on Episode 1 Level 1 safe starting platform, or Boss hint on Level 15
    if (this.episodeIndex === 0 && idx === 0) {
      this.startHintText = this.add
        .text(level.spawn.x + 50, level.spawn.y + 62, this.t.hintLevel1, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: '15px',
          color: '#fff9e6',
          backgroundColor: '#3a271c',
          padding: { x: 10, y: 6 },
          align: 'center',
          lineSpacing: 4,
        })
        .setOrigin(0.5, 0)
        .setScale(0.62)
        .setVisible(this.screen === 'playing')
        .setDepth(12);
      levelGroup.add(this.startHintText);
    } else if (level.boss) {
      this.startHintText = this.add
        .text(level.spawn.x + 25, level.spawn.y + 62, this.t.hintBoss, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: '15px',
          color: '#fff9e6',
          backgroundColor: '#3a271c',
          padding: { x: 10, y: 6 },
          align: 'center',
          lineSpacing: 4,
        })
        .setOrigin(0.5, 0)
        .setScale(0.62)
        .setVisible(this.screen === 'playing')
        .setDepth(12);
      levelGroup.add(this.startHintText);
    }

    // 13. Dragon Boy Player
    const spawnFacing: 1 | -1 = level.spawnFacing ?? 1;
    this.player = this.physics.add
      .sprite(level.spawn.x, level.spawn.y, 'dragon_boy_idle')
      .setOrigin(0.5, 1)
      .setScale(DRAGON_SCALE)
      .setFlipX(spawnFacing > 0)
      .setDepth(10);
    this.facingDir = spawnFacing;
    this.wasOnGround = true;
    this.coyoteTimer = COYOTE_TIME;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    pBody.setMaxVelocity(420, 960);
    pBody.setCollideWorldBounds(false);
    this.syncDragonBody(true);
    this.recordPlayerPrevBounds();

    this.player.on('animationstart', () => {
      this.applyDragonScale();
      this.syncDragonBody();
    });
    this.player.on('animationupdate', () => this.syncDragonBody());
    this.player.on('animationcomplete', (anim: Phaser.Animations.Animation) => {
      if (!this.player?.active) return;
      if (anim.key === 'dragon_boy_run_start') {
        if (!this.celebrating && !this.runStopping) {
          this.player.play('dragon_boy_run_loop', true);
        }
      } else if (anim.key === 'dragon_boy_run_stop') {
        this.runStopping = false;
        if (!this.celebrating && this.flameAnimTimer <= 0) {
          this.player.setTexture('dragon_boy_idle');
          this.applyDragonScale();
          this.syncDragonBody();
        }
      } else if (anim.key === 'dragon_boy_jump_land') {
        this.landAnimTimer = 0;
        if (!this.celebrating && this.flameAnimTimer <= 0) {
          this.player.setTexture('dragon_boy_idle');
          this.applyDragonScale();
          this.syncDragonBody();
        }
      } else if (anim.key === 'dragon_boy_breath') {
        this.flameAnimTimer = 0;
      }
    });
    levelGroup.add(this.player);

    if (!level.keyFromBoss) {
      this.spawnGoldenKey(level.keyPos.x, level.keyPos.y, false);
    }

    // Colliders & Overlaps (moving platforms use swept AABB one-way landing + carry in updateMovingPlatforms)
    this.physics.add.collider(this.player, platformGroup);
    this.physics.add.collider(this.player, solidWallGroup);
    this.physics.add.collider(heartDropGroup, platformGroup);
    this.physics.add.collider(heartDropGroup, solidWallGroup);
    this.physics.add.collider(coinDropGroup, platformGroup);
    this.physics.add.collider(coinDropGroup, solidWallGroup);
    for (const mp of this.movingPlatforms) {
      this.physics.add.collider(heartDropGroup, mp.sprite);
      this.physics.add.collider(coinDropGroup, mp.sprite);
    }
    this.physics.add.overlap(this.player, heartDropGroup, (_p, heartObj) => {
      this.handleHeartDropPickup(heartObj as Phaser.Physics.Arcade.Image);
    });
    this.physics.add.overlap(this.player, coinDropGroup, (_p, coinObj) => {
      this.handleCoinDropPickup(coinObj as Phaser.Physics.Arcade.Image);
    });
    this.physics.add.overlap(this.player, staticCoinGroup, (_p, coinObj) => {
      this.handleCoinDropPickup(coinObj as Phaser.Physics.Arcade.Image);
    });

    for (const m of this.mushrooms) {
      this.physics.add.overlap(this.player, m.sprite, () => this.handleMushroomBounce(m));
    }

    for (const cp of this.checkpoints) {
      this.physics.add.overlap(this.player, cp.zone, () => this.activateCheckpoint(cp));
    }

    if (this.doorSprite) {
      this.physics.add.overlap(this.player, this.doorSprite, () => this.handleDoorTouch());
    }

    this.physics.add.overlap(this.player, starGroup, (_p, starObj) => {
      this.handleStarPickup(starObj as Phaser.Physics.Arcade.Sprite);
    });

    for (const h of this.hedgehogs) {
      this.physics.add.overlap(this.player, h.sprite, () => {
        if (h.sprite.active) this.handlePlayerHurt(false);
      });
      this.physics.add.overlap(flameGroup, h.sprite, (objA, objB) => {
        const flameObj = (objA === h.sprite ? objB : objA) as Phaser.Physics.Arcade.Sprite;
        this.handleFlameHitHedgehog(flameObj, h);
      });
    }

    for (const b of this.bats) {
      this.physics.add.overlap(this.player, b.sprite, () => {
        if (b.sprite.active) this.handlePlayerHurt(false);
      });
      this.physics.add.overlap(flameGroup, b.sprite, (objA, objB) => {
        const flameObj = (objA === b.sprite ? objB : objA) as Phaser.Physics.Arcade.Sprite;
        this.handleFlameHitBat(flameObj, b);
      });
    }

    for (const a of this.armadillos) {
      this.physics.add.overlap(this.player, a.sprite, () => {
        if (a.sprite.active) this.handlePlayerHurt(false);
      });
      this.physics.add.overlap(flameGroup, a.sprite, (objA, objB) => {
        const flameObj = (objA === a.sprite ? objB : objA) as Phaser.Physics.Arcade.Sprite;
        this.handleFlameHitArmadillo(flameObj, a);
      });
    }

    for (const e of this.echidnas) {
      this.physics.add.overlap(this.player, e.sprite, () => {
        if (e.sprite.active) this.handlePlayerHurt(false);
      });
      this.physics.add.overlap(flameGroup, e.sprite, (objA, objB) => {
        const flameObj = (objA === e.sprite ? objB : objA) as Phaser.Physics.Arcade.Sprite;
        this.handleFlameHitEchidna(flameObj, e);
      });
    }

    // Flames and Echidna needles stop on solid stone walls (but pass through secret walls)
    this.physics.add.overlap(flameGroup, solidWallGroup, (objA, objB) => {
      const flameObj = (flameGroup.contains(objA as Phaser.GameObjects.GameObject)
        ? objA
        : objB) as Phaser.Physics.Arcade.Sprite;
      if (!flameObj?.active) return;
      const af = this.findActiveFlame(flameObj);
      if (af?.dissipating) return;
      this.spawnFlameBurst(flameObj.x, flameObj.y, 7);
      if (af) this.destroyActiveFlame(af);
      else flameObj.destroy();
    });

    this.physics.add.overlap(this.player, needleGroup, (_p, needleObj) => {
      const needle = needleObj as Phaser.Physics.Arcade.Image;
      if (!needle?.active) return;
      this.destroyEchidnaNeedle(needle);
      this.handlePlayerHurt(false);
    });

    this.physics.add.overlap(needleGroup, solidWallGroup, (objA, objB) => {
      const needle = (needleGroup.contains(objA as Phaser.GameObjects.GameObject)
        ? objA
        : objB) as Phaser.Physics.Arcade.Image;
      if (!needle?.active) return;
      this.spawnDustBurst(needle.x, needle.y, 3);
      this.destroyEchidnaNeedle(needle);
    });

    if (this.boss) {
      const bossSprite = this.boss.sprite;
      this.physics.add.overlap(this.player, bossSprite, () => {
        if (bossSprite.active && this.boss && this.boss.hp > 0) {
          this.handlePlayerHurt(false);
        }
      });
      this.physics.add.overlap(flameGroup, bossSprite, (objA, objB) => {
        const flameObj = (objA === bossSprite ? objB : objA) as Phaser.Physics.Arcade.Sprite;
        this.handleFlameHitBoss(flameObj);
      });
    }

    this.physics.add.overlap(this.player, rockGroup, () => this.handlePlayerHurt(false));
    this.physics.add.collider(rockGroup, platformGroup, (rockObj) => {
      this.shatterRock(rockObj as Phaser.Physics.Arcade.Image);
    });
    this.physics.add.collider(rockGroup, solidWallGroup, (rockObj) => {
      this.shatterRock(rockObj as Phaser.Physics.Arcade.Image);
    });

    // Camera follow (2x zoom smooth framing)
    this.cameras.main.startFollow(this.player, true, 0.16, 0.14);
    this.cameras.main.setFollowOffset(0, 18);
    this.cameras.main.centerOn(level.spawn.x + spawnFacing * 60, level.spawn.y - 40);

    if (this.screen !== 'playing') {
      this.physics.world.pause();
    }
    this.emitHudState();
  }

  private spawnGoldenKey(x: number, y: number, stationary = false): void {
    const levelGroup = this.levelGroup ?? (this.levelGroup = this.add.group());
    this.keySprite = this.physics.add
      .sprite(x, y, 'hud_key_gold')
      .setOrigin(0.5, 0.5)
      .setScale(0.76)
      .setDepth(8);
    const keyBody = this.keySprite.body as Phaser.Physics.Arcade.Body;
    keyBody.setAllowGravity(false);
    keyBody.setImmovable(true);
    keyBody.moves = false;
    keyBody.setSize(52, 56);
    keyBody.setOffset(4, 4);
    keyBody.updateFromGameObject();
    keyBody.prev.copy(keyBody.position);
    keyBody.prevFrame.copy(keyBody.position);
    if (!stationary) {
      this.tweens.add({
        targets: this.keySprite,
        y: y - 8,
        duration: 950,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.tweens.add({
        targets: this.keySprite,
        scaleX: 0.82,
        scaleY: 0.82,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    levelGroup.add(this.keySprite);

    this.physics.add.overlap(this.player, this.keySprite, () => this.handleKeyPickup());
  }

  private activateCheckpoint(cp: CheckpointRuntime): void {
    if (cp.activated || this.celebrating) return;
    cp.activated = true;
    cp.gustBoost = 1.0;
    cp.hoistSparkleTimer = 0.04;
    this.activeCheckpoint = { x: cp.x, y: cp.y };

    // 1. Juicy squash-and-stretch spring bounce on the pole
    this.tweens.killTweensOf(cp.pole);
    cp.pole.setScale(CHECKPOINT_POLE_SCALE);
    this.tweens.add({
      targets: cp.pole,
      scaleX: CHECKPOINT_POLE_SCALE * 1.13,
      scaleY: CHECKPOINT_POLE_SCALE * 0.93,
      duration: 95,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (!cp.pole.active) return;
        this.tweens.add({
          targets: cp.pole,
          scaleX: CHECKPOINT_POLE_SCALE,
          scaleY: CHECKPOINT_POLE_SCALE,
          duration: 340,
          ease: 'Back.easeOut',
        });
      },
    });

    // 2. Smooth springy hoist from base to top + unfurl from furled to full width
    this.tweens.killTweensOf(cp);
    this.tweens.add({
      targets: cp,
      raiseProgress: 1,
      duration: 560,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: cp,
      unfurlProgress: 1,
      duration: 460,
      ease: 'Cubic.easeOut',
    });

    // 3. Warm golden glow flare settling into a gentle breathing halo
    if (cp.glow.active) {
      this.tweens.killTweensOf(cp.glow);
      cp.glow.setPosition(cp.x + 12, cp.flagTopY - 2);
      cp.glow.setScale(0.28).setAlpha(0);
      this.tweens.add({
        targets: cp.glow,
        scale: 1.18,
        alpha: 0.9,
        duration: 240,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (!cp.glow.active) return;
          this.tweens.add({
            targets: cp.glow,
            scale: 0.72,
            alpha: 0.36,
            duration: 420,
            ease: 'Sine.easeInOut',
            onComplete: () => {
              if (!cp.glow.active) return;
              this.tweens.add({
                targets: cp.glow,
                scale: { from: 0.68, to: 0.8 },
                alpha: { from: 0.28, to: 0.46 },
                duration: 1350,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
              });
            },
          });
        },
      });
    }

    // 4. Crisp expanding golden halo ring around the finial
    const ring = this.add
      .image(cp.x, cp.flagTopY - 12, 'unlock_ring_px')
      .setOrigin(0.5)
      .setScale(0.14)
      .setAlpha(0.95)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(19);
    this.tweens.add({
      targets: ring,
      scale: 0.86,
      alpha: 0,
      duration: 460,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    // 5. Golden sparkles & festive confetti burst
    this.audio.playSfx('sfx_checkpoint', 0.78);
    this.spawnSparkleBurst(cp.x + 10, cp.flagTopY - 4, 24, [0xffd740, 0xfff8c4, 0xffb347, 0xffffff]);
    this.spawnConfettiBurst(cp.x + 10, cp.flagTopY - 6, 22);
    gameBus.emit('hud:toast', this.t.toastCheckpoint, '#a8ffbe');
    this.emitHudState();
  }

  private updateCheckpoints(dt: number): void {
    for (const cp of this.checkpoints) {
      if (!cp.pole.active) continue;

      if (cp.gustBoost > 0) {
        cp.gustBoost = Math.max(0, cp.gustBoost - dt * 0.85);
      }

      // Emit a short sparkle trail while the flag is actively hoisting up the pole
      if (cp.activated && cp.raiseProgress < 0.96) {
        cp.hoistSparkleTimer -= dt;
        if (cp.hoistSparkleTimer <= 0) {
          cp.hoistSparkleTimer = 0.065;
          const curY = Phaser.Math.Linear(cp.flagLowY, cp.flagTopY, cp.raiseProgress);
          this.spawnSparkleBurst(cp.x + 8, curY, 4, [0xffd740, 0xfff8c4, 0xffffff]);
        }
      }

      const waveSpeed = cp.activated ? 5.6 + cp.gustBoost * 4.4 : 2.1;
      cp.wavePhase += dt * waveSpeed;
      this.renderCheckpointFlag(cp);
    }
  }

  private renderCheckpointFlag(cp: CheckpointRuntime): void {
    const strips = cp.flagStrips;
    const count = strips.length;
    if (count === 0) return;

    const uProgress = Phaser.Math.Clamp(cp.unfurlProgress, 0, 1);
    const flagY = Phaser.Math.Linear(cp.flagLowY, cp.flagTopY, cp.raiseProgress);
    const attachX = cp.x + CHECKPOINT_FLAG_ATTACH_X;

    // Furled width/height when lowered -> full vibrant size with a slight celebratory billow when raised
    const gustStretch = cp.gustBoost * 0.09;
    const scaleX = CHECKPOINT_FLAG_SCALE * (0.58 + 0.42 * uProgress + gustStretch);
    const scaleY = CHECKPOINT_FLAG_SCALE * (0.86 + 0.14 * uProgress);
    const alpha = 0.92 + 0.08 * uProgress;

    // Wave amplitude: subtle idle rustle when lowered, rich wind flutter when raised
    const ampY = cp.activated ? 3.2 + cp.gustBoost * 2.9 : 0.85;
    const horizAmp = cp.activated ? 1.35 + cp.gustBoost * 1.15 : 0.35;
    const droopAmp = (1 - uProgress) * 6.5;

    for (let i = 0; i < count; i++) {
      const strip = strips[i];
      if (!strip.active) continue;

      const u = count > 1 ? i / (count - 1) : 0;
      // Pin left edge (u = 0) strictly to the pole while letting the right tip flutter freely
      const pin = Math.pow(u, 1.35);
      const primaryWave = Math.sin(cp.wavePhase - u * 4.4);
      const secondaryFlutter = Math.sin(cp.wavePhase * 1.9 - u * 7.6 + 1.1) * 0.28;
      const wave = primaryWave + secondaryFlutter;

      const dy = pin * wave * ampY + Math.pow(u, 1.45) * droopAmp;
      const dx = -Math.pow(u, 1.55) * (0.65 + 0.55 * Math.cos(cp.wavePhase * 1.1 - u * 3.8)) * horizAmp;

      // Subtle cloth ripple shading (brighter on crests, slightly shaded in troughs)
      const crestShade = Math.cos(cp.wavePhase - u * 4.4) * pin;
      if (uProgress > 0.02) {
        const shade = Phaser.Math.Clamp(0.93 + crestShade * 0.07, 0.85, 1.0);
        const r = Math.round(Phaser.Math.Linear(0xc6, 0xff, uProgress) * shade);
        const g = Math.round(Phaser.Math.Linear(0xcc, 0xfb, uProgress) * shade);
        const b = Math.round(Phaser.Math.Linear(0xd2, 0xf6, uProgress) * shade);
        strip.setTint((r << 16) | (g << 8) | b);
      } else {
        strip.setTint(0xc6ccd2);
      }

      strip.setPosition(attachX + dx, flagY + dy);
      strip.setScale(scaleX, scaleY);
      strip.setAlpha(alpha);
    }
  }

  private getDragonScaleMult(textureKey?: string): number {
    if (textureKey === 'dragon_boy_run_sheet') return DRAGON_RUN_SCALE_MULT;
    if (textureKey === 'dragon_boy_jump_sheet') return DRAGON_JUMP_SCALE_MULT;
    return 1;
  }

  private applyDragonScale(): void {
    if (!this.player?.active) return;
    const mult = this.getDragonScaleMult(this.player.texture?.key);
    this.player.setScale(DRAGON_SCALE * mult, DRAGON_SCALE * mult);
  }

  private syncDragonBody(syncPosition = false): void {
    if (!this.player?.body) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const fw = this.player.frame?.width ?? 512;
    const fh = this.player.frame?.height ?? 512;
    const effMultX = Math.max(0.5, Math.abs(this.player.scaleX || DRAGON_SCALE) / DRAGON_SCALE);
    const effMultY = Math.max(0.5, Math.abs(this.player.scaleY || DRAGON_SCALE) / DRAGON_SCALE);
    const bodyW = DRAGON_BODY_W / effMultX;
    const bodyH = DRAGON_BODY_H / effMultY;
    const footPad = 4 / effMultY;
    body.updateBounds();
    body.setSize(bodyW, bodyH, false);
    body.setOffset((fw - bodyW) * 0.5, fh - footPad - bodyH);
    if (syncPosition) {
      body.updateFromGameObject();
    }
  }

  private recordPlayerPrevBounds(): void {
    const pBody = this.player?.body as Phaser.Physics.Arcade.Body | undefined;
    if (!pBody) return;
    this.playerPrevLeft = pBody.left;
    this.playerPrevRight = pBody.right;
    this.playerPrevBottom = pBody.bottom;
  }

  private shiftPlayer(dx: number, dy: number): void {
    if (!this.player?.active) return;
    this.player.x += dx;
    this.player.y += dy;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body | undefined;
    if (pBody) {
      pBody.position.x += dx;
      pBody.position.y += dy;
      pBody.prev.x += dx;
      pBody.prev.y += dy;
      pBody.prevFrame.x += dx;
      pBody.prevFrame.y += dy;
      pBody.updateCenter();
    }
  }

  private updateCameraLayout(): void {
    const { width: vw, height: vh, dpr } = getLogicalSize(this);
    const level = this.getCurrentLevel();
    const isBossLevel = Boolean(level.boss);

    // Zoomed out by an additional 15% on all levels (including Level 5 boss arena)
    const refW = isBossLevel ? 871 : 765;
    const refH = isBossLevel ? 571 : 500;
    const minZoom = isBossLevel ? 0.81 : 0.92;
    const maxZoom = isBossLevel ? 1.49 : 1.68;
    const fitWorldZoom = Math.max(vw / level.worldWidth, vh / level.worldHeight);
    const targetZoom = Phaser.Math.Clamp(Math.min(vw / refW, vh / refH), minZoom, maxZoom);
    this.baseZoom = Math.max(targetZoom, fitWorldZoom);

    if (!this.zoomPulseActive) {
      this.cameras.main.setZoom(this.baseZoom * dpr);
    }
    this.layoutParallax();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    if (
      this.screen === 'title' ||
      this.screen === 'selector' ||
      this.screen === 'settings' ||
      this.screen === 'stories'
    ) {
      this.animTime += dt;
      if (this.player?.active) {
        this.updateIdlePose(dt);
      }
      this.updateParallaxScroll();
      return;
    }
    if (this.screen !== 'playing') {
      return;
    }
    this.stepSimulation(dt);
  }

  private pollInputs(): {
    moveX: number;
    moveY: number;
    jumpDown: boolean;
    jumpJustPressed: boolean;
    flameJustPressed: boolean;
    pauseJustPressed: boolean;
  } {
    let moveX = 0;
    let moveY = 0;
    let jumpDown = false;
    let flameDown = false;

    if (this.cursors?.left.isDown || this.keys?.a.isDown) moveX -= 1;
    if (this.cursors?.right.isDown || this.keys?.d.isDown) moveX += 1;
    if (this.cursors?.up.isDown || this.keys?.w.isDown) moveY -= 1;
    if (this.cursors?.down.isDown || this.keys?.s.isDown) moveY += 1;
    if (this.cursors?.up.isDown || this.keys?.w.isDown || this.keys?.space.isDown) {
      jumpDown = true;
    }
    if (this.keys?.f.isDown || this.keys?.x.isDown || this.keys?.shift.isDown) {
      flameDown = true;
    }

    if (Math.abs(touchInputState.moveX) > 0.01) {
      moveX = Phaser.Math.Clamp(moveX + touchInputState.moveX, -1, 1);
    }
    if (touchInputState.jumpDown) {
      jumpDown = true;
    }
    if (touchInputState.flameDown) {
      flameDown = true;
    }

    let pauseDown = false;
    if (typeof navigator !== 'undefined' && navigator.getGamepads) {
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad) continue;
        const axisX = pad.axes[0] ?? 0;
        const axisY = pad.axes[1] ?? 0;
        if (Math.abs(axisX) > 0.25) {
          moveX = Phaser.Math.Clamp(moveX + (axisX > 0 ? 1 : -1), -1, 1);
        }
        if (Math.abs(axisY) > 0.35) {
          moveY = Phaser.Math.Clamp(moveY + (axisY > 0 ? 1 : -1), -1, 1);
        }
        if (pad.buttons[14]?.pressed) moveX = -1;
        if (pad.buttons[15]?.pressed) moveX = 1;
        if (pad.buttons[12]?.pressed) moveY = -1;
        if (pad.buttons[13]?.pressed) moveY = 1;
        if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed || pad.buttons[12]?.pressed) {
          jumpDown = true;
        }
        if (pad.buttons[2]?.pressed || pad.buttons[3]?.pressed) {
          flameDown = true;
        }
        if (pad.buttons[9]?.pressed) pauseDown = true;
      }
    }

    const jumpJustPressed = jumpDown && !this.lastJumpPressed;
    this.lastJumpPressed = jumpDown;

    const flameJustPressed = flameDown && !this.lastFlamePressed;
    this.lastFlamePressed = flameDown;

    const pauseJustPressed = pauseDown && !this.lastPausePressed;
    this.lastPausePressed = pauseDown;

    return { moveX, moveY, jumpDown, jumpJustPressed, flameJustPressed, pauseJustPressed };
  }

  private stepSimulation(dt: number): void {
    const level = this.getCurrentLevel();
    const input = this.pollInputs();

    if (input.pauseJustPressed) {
      this.togglePause();
      return;
    }

    this.animTime += dt;
    this.updateBossArenaEffects(dt);
    if (this.flameInputSuppressTimer > 0) {
      this.flameInputSuppressTimer = Math.max(0, this.flameInputSuppressTimer - dt);
    }
    if (this.flameCooldown > 0) {
      this.flameCooldown = Math.max(0, this.flameCooldown - dt);
      gameBus.emit('hud:cooldown', this.flameCooldown, this.flameStats.cooldown);
    }

    // 1. Update Moving Platforms & carry player if standing on one
    this.updateMovingPlatforms(dt);

    // 2. Update Mushroom cooldowns
    for (const m of this.mushrooms) {
      if (m.cooldown > 0) m.cooldown = Math.max(0, m.cooldown - dt);
    }

    // 3. Update Hedgehogs patrol & HP bars
    for (const h of this.hedgehogs) {
      if (!h.sprite.active) continue;
      if (h.hitFlashTimer > 0) {
        h.hitFlashTimer = Math.max(0, h.hitFlashTimer - dt);
        if (h.hitFlashTimer === 0) {
          h.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }
      h.sprite.x += h.dir * h.speed * dt;
      if (h.sprite.x >= h.maxX) {
        h.sprite.x = h.maxX;
        h.dir = -1;
      } else if (h.sprite.x <= h.minX) {
        h.sprite.x = h.minX;
        h.dir = 1;
      }
      h.sprite.setFlipX(h.dir < 0);
      const hBody = h.sprite.body as Phaser.Physics.Arcade.Body;
      hBody.updateFromGameObject();
      hBody.prev.copy(hBody.position);
      hBody.prevFrame.copy(hBody.position);

      const barY = h.sprite.y - 46;
      h.hpBarBg.setPosition(h.sprite.x, barY);
      h.hpBarFill.setPosition(h.sprite.x - ENEMY_HP_BAR_W * 0.5, barY);
    }

    // 4. Update Flying Bats patrol & HP bars (smooth harmonic glide + steady wingbeat)
    for (const b of this.bats) {
      if (!b.sprite.active) continue;
      if (b.hitFlashTimer > 0) {
        b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);
        if (b.hitFlashTimer === 0) {
          b.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }
      b.prevX = b.sprite.x;
      b.prevY = b.sprite.y;

      const midX = (b.minX + b.maxX) * 0.5;
      const halfSpan = Math.max(1, (b.maxX - b.minX) * 0.5);
      const omegaX = b.speed / halfSpan;
      b.patrolPhase += dt * omegaX;
      b.phase += dt * b.freqY;

      const nx = midX + Math.sin(b.patrolPhase) * halfSpan;
      const ny = b.baseY + Math.sin(b.phase) * b.ampY;
      const vx = Math.cos(b.patrolPhase) * b.speed;

      b.sprite.x = nx;
      b.sprite.y = ny;

      if (Math.abs(vx) > 6) {
        b.dir = vx >= 0 ? 1 : -1;
      }
      b.sprite.setFlipX(b.dir < 0);

      b.sprite.setAngle(0);
      b.sprite.setScale(BAT_ANIM_SCALE);

      if (!b.sprite.anims.isPlaying || b.sprite.anims.currentAnim?.key !== 'bat_fly') {
        b.sprite.play('bat_fly', true);
      }
      b.sprite.anims.timeScale = 1;
      const bBody = b.sprite.body as Phaser.Physics.Arcade.Body;
      bBody.updateFromGameObject();
      bBody.prev.copy(bBody.position);
      bBody.prevFrame.copy(bBody.position);

      const barY = b.sprite.y - 34;
      b.hpBarBg.setPosition(b.sprite.x, barY);
      b.hpBarFill.setPosition(b.sprite.x - ENEMY_HP_BAR_W * 0.5, barY);
    }

    // 4b. Update Armadillos, Echidnas, Echidna Needles, Retractable Spikes & Secret Walls
    this.updateArmadillos(dt);
    this.updateEchidnas(dt);
    this.updateEchidnaNeedles(dt, level.worldWidth, level.worldHeight);
    this.updateRetractableSpikes(dt);
    this.updateSecretWalls(dt);

    // 5. Update Boss Guardian
    this.updateBoss(dt);

    // 6. Update Falling Rock Droppers, Active Flames, and Heart Drops
    this.updateRockDroppers(dt);
    this.updateFlames(dt, level.worldWidth);
    this.updateHeartDrops(dt, level.worldHeight);
    this.updateCoinDrops(dt, level.worldHeight);
    this.updateCheckpoints(dt);

    // Clean up off-world rocks
    for (const obj of this.rockGroup?.getChildren() ?? []) {
      const rock = obj as Phaser.Physics.Arcade.Image;
      if (rock.active && rock.y > level.worldHeight + 120) {
        rock.destroy();
      }
    }

    // 7. Invulnerability blink & respawn timer
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.player.setAlpha(Math.sin(this.invulnTimer * 28) > 0 ? 0.45 : 1);
      if (this.invulnTimer === 0) {
        this.player.setAlpha(1);
      }
    }

    if (this.respawnTimer > 0) {
      this.respawnTimer = Math.max(0, this.respawnTimer - dt);
      this.recordPlayerPrevBounds();
      return;
    }

    if (this.celebrating) {
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      pBody.setVelocityX(0);
      this.recordPlayerPrevBounds();
      this.updateParallaxScroll();
      return;
    }

    // 8. Player Platformer Movement with Climbable Ropes, Coyote Time & Jump Buffer
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (this.ropeReleaseCooldown > 0) {
      this.ropeReleaseCooldown = Math.max(0, this.ropeReleaseCooldown - dt);
    }

    // Check if player can grab or is currently climbing a rope/vine
    let overlappingRope: ClimbRopeRuntime | null = null;
    if (this.climbRopes.length > 0) {
      for (const rope of this.climbRopes) {
        if (
          Math.abs(this.player.x - rope.x) <= 28 &&
          this.player.y >= rope.topY - 8 &&
          this.player.y <= rope.bottomY + 26
        ) {
          overlappingRope = rope;
          break;
        }
      }
    }

    const touchClimbUp = touchInputState.jumpDown && !this.wasOnGround;
    const wantsGrabRope =
      !this.isClimbingRope &&
      this.ropeReleaseCooldown <= 0 &&
      overlappingRope !== null &&
      (input.moveY < 0 ||
        (input.moveY > 0 && this.player.y < overlappingRope.bottomY - 6) ||
        touchClimbUp);

    if (wantsGrabRope && overlappingRope) {
      this.isClimbingRope = true;
      this.activeRope = overlappingRope;
      this.activeMovingPlatform = null;
      this.jumpHeld = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      body.setAllowGravity(false);
      body.setVelocity(0, 0);
    }

    if (this.isClimbingRope && this.activeRope) {
      const rope = this.activeRope;
      const climbInputY = input.moveY !== 0 ? input.moveY : touchInputState.jumpDown ? -1 : 0;
      const climbSpeed = 205;
      const spaceJumpOff = this.keys?.space.isDown && input.moveY === 0;

      // Gently pull toward rope center while allowing slight horizontal steer-off
      if (Math.abs(input.moveX) > 0.1) {
        body.setVelocityX(input.moveX * 155);
        this.facingDir = input.moveX > 0 ? 1 : -1;
        this.player.setFlipX(this.facingDir > 0);
      } else {
        const pullDx = rope.x - this.player.x;
        body.setVelocityX(Phaser.Math.Clamp(pullDx * 10, -140, 140));
      }

      body.setVelocityY(climbInputY * climbSpeed);

      if (this.player.y < rope.topY) {
        this.shiftPlayer(0, rope.topY - this.player.y);
        if (body.velocity.y < 0) body.setVelocityY(0);
      } else if (this.player.y > rope.bottomY + 18) {
        this.isClimbingRope = false;
        this.activeRope = null;
        this.ropeReleaseCooldown = 0.2;
        body.setAllowGravity(true);
      }

      const steppedOffX = Math.abs(this.player.x - rope.x) > 32;
      if (spaceJumpOff || steppedOffX) {
        this.isClimbingRope = false;
        this.activeRope = null;
        this.ropeReleaseCooldown = 0.22;
        body.setAllowGravity(true);
        if (spaceJumpOff) {
          body.setVelocityY(JUMP_VY * 0.92);
          this.jumpHeld = true;
          this.audio.playSfx('sfx_jump', 0.55);
          this.spawnDustBurst(this.player.x, this.player.y, 5);
        }
      }

      if (input.flameJustPressed && this.flameCooldown <= 0 && this.flameInputSuppressTimer <= 0) {
        this.fireFlame();
      }
      this.updateDragonAnimation(dt, false, body.velocity.x, body.velocity.y, input.moveX);
      this.recordPlayerPrevBounds();
      this.updateParallaxScroll();
      return;
    }

    let ridingMovingPlatform = false;
    if (this.activeMovingPlatform && this.activeMovingPlatform.sprite.active) {
      const mpBody = this.activeMovingPlatform.sprite.body as Phaser.Physics.Arcade.Body;
      const stillOverX = body.right > mpBody.left - 4 && body.left < mpBody.right + 4;
      const nearTopY = Math.abs(body.bottom - mpBody.top) <= 10;
      if (stillOverX && nearTopY && body.velocity.y >= -5) {
        ridingMovingPlatform = true;
      } else {
        this.activeMovingPlatform = null;
      }
    }
    const onGround = body.blocked.down || body.touching.down || ridingMovingPlatform;

    if (onGround) {
      const fallDuration = this.airborneAnimGrace;
      const landedFromFall = !this.wasOnGround && (fallDuration > 0.08 || body.velocity.y > 140);
      this.airborneAnimGrace = 0;
      if (landedFromFall) {
        this.spawnDustBurst(this.player.x, this.player.y, 5);
        const landVol = Phaser.Math.Clamp(0.4 + fallDuration * 0.25, 0.4, 0.62);
        const landRate = 0.94 + Math.random() * 0.12;
        this.audio.playSfx('sfx_land', landVol, landRate);
        this.runStepSoundTimer = 0.14;
        this.landAnimTimer = 0.24;
        const isLandingAnim =
          this.player.anims.isPlaying &&
          this.player.anims.currentAnim?.key === 'dragon_boy_jump_land';
        if (!isLandingAnim && this.flameAnimTimer <= 0 && input.moveX === 0) {
          this.runStopping = false;
          this.player.play('dragon_boy_jump_land', true);
        }
      }
      this.coyoteTimer = COYOTE_TIME;

      // Track which static platform segment the player is standing on
      const currentPlatId = this.findPlayerPlatformId(level);
      if (currentPlatId !== null) {
        if (currentPlatId === this.playerPlatformId) {
          this.playerSamePlatformTimer += dt;
        } else {
          this.playerPlatformId = currentPlatId;
          this.playerSamePlatformTimer = 0;
        }
      }
    } else {
      this.airborneAnimGrace += dt;
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      this.activeMovingPlatform = null;
    }
    this.wasOnGround = onGround;

    if (input.jumpJustPressed) {
      this.jumpBufferTimer = JUMP_BUFFER_TIME;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    const targetVx = input.moveX * MOVE_SPEED;
    const accel = onGround ? GROUND_ACCEL : AIR_ACCEL;
    if (Math.abs(targetVx - body.velocity.x) <= accel * dt) {
      body.setVelocityX(targetVx);
    } else {
      body.setVelocityX(body.velocity.x + Math.sign(targetVx - body.velocity.x) * accel * dt);
    }

    if (input.moveX !== 0) {
      this.facingDir = input.moveX > 0 ? 1 : -1;
      this.player.setFlipX(this.facingDir > 0);
    }

    if (this.player.x < 28) {
      const dxClamp = 28 - this.player.x;
      this.shiftPlayer(dxClamp, 0);
      if (body.velocity.x < 0) body.setVelocityX(0);
    } else if (this.player.x > level.worldWidth - 28) {
      const dxClamp = level.worldWidth - 28 - this.player.x;
      this.shiftPlayer(dxClamp, 0);
      if (body.velocity.x > 0) body.setVelocityX(0);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      body.setVelocityY(JUMP_VY);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.jumpHeld = true;
      this.landAnimTimer = 0;
      this.runStopping = false;
      this.activeMovingPlatform = null;
      this.audio.playSfx('sfx_jump', 0.55);
      this.spawnDustBurst(this.player.x, this.player.y, 6);
      if (this.flameAnimTimer <= 0) {
        this.player.play('dragon_boy_jump_rise', true);
      }
    }

    if (this.jumpHeld && !input.jumpDown && body.velocity.y < -180) {
      body.setVelocityY(body.velocity.y * 0.56);
      this.jumpHeld = false;
    }
    if (onGround) {
      this.jumpHeld = false;
    }

    if (input.flameJustPressed && this.flameCooldown <= 0 && this.flameInputSuppressTimer <= 0) {
      this.fireFlame();
    }

    if (this.pendingFlameShot) {
      this.pendingFlameDelay -= dt;
      if (this.pendingFlameDelay <= 0) {
        this.pendingFlameShot = false;
        this.spawnFlameProjectile();
      }
    }

    if (this.flameAnimTimer > 0) {
      this.flameAnimTimer = Math.max(0, this.flameAnimTimer - dt);
      if (!this.pendingFlameShot) {
        this.flameMouthEmberTimer -= dt;
        if (this.flameMouthEmberTimer <= 0) {
          this.flameMouthEmberTimer = 0.052;
          const dir = this.facingDir;
          this.spawnDirectionalEmbers(
            this.player.x + dir * 26,
            this.player.y - 34,
            dir,
            2,
            0.55
          );
        }
      }
      if (this.flameAnimTimer <= 0 && this.flameMouthGlow?.active) {
        this.flameMouthGlow.destroy();
        this.flameMouthGlow = undefined;
      }
    } else if (this.flameMouthGlow?.active) {
      this.flameMouthGlow.destroy();
      this.flameMouthGlow = undefined;
    }

    // 9. Player Animations
    this.updateDragonAnimation(dt, onGround, body.velocity.x, body.velocity.y, input.moveX);

    // 10. Lower chasm thorny brambles & fall off bottom -> respawn at last activated checkpoint
    let hitThornPit = false;
    for (const pit of this.thornPits) {
      if (
        body.right > pit.left &&
        body.left < pit.right &&
        body.bottom > pit.top &&
        body.top < pit.bottom
      ) {
        hitThornPit = true;
        break;
      }
    }
    if (hitThornPit || this.player.y > level.worldHeight + 90) {
      this.handlePlayerHurt(true);
    }

    this.recordPlayerPrevBounds();

    // 11. Parallax scroll
    this.updateParallaxScroll();
  }

  private findPlayerPlatformId(level: LevelDef): number | null {
    if (!this.player?.active) return null;
    const px = this.player.x;
    const py = this.player.y;
    const blockSpan = 118;
    for (let i = 0; i < level.platforms.length; i++) {
      const plat = level.platforms[i];
      const halfW = (plat.blocks * blockSpan + 6) * 0.5;
      if (Math.abs(py - plat.y) <= 22 && px >= plat.x - halfW - 18 && px <= plat.x + halfW + 18) {
        return i;
      }
    }
    return null;
  }

  private getBossScaleMult(textureKey?: string): number {
    if (textureKey === 'boss_bull_charge_anim' || textureKey === 'boss_bull_angry_anim') {
      return BOSS_ANIM_SCALE_MULT;
    }
    if (textureKey === 'boss_bull_jump_ram_anim') {
      return BOSS_JUMP_ANIM_SCALE_MULT;
    }
    return 1;
  }

  private applyBossScale(modX = 1, modY = 1): void {
    const boss = this.boss;
    if (!boss?.sprite.active) return;
    const mult = this.getBossScaleMult(boss.sprite.texture?.key);
    boss.sprite.setScale(BOSS_SCALE * mult * modX, BOSS_SCALE * mult * modY);
  }

  private syncBossBody(): void {
    const boss = this.boss;
    if (!boss?.sprite.body) return;
    const body = boss.sprite.body as Phaser.Physics.Arcade.Body;
    const fw = boss.sprite.frame?.width ?? 512;
    const fh = boss.sprite.frame?.height ?? 512;
    const effMultX = Math.max(0.5, Math.abs(boss.sprite.scaleX || BOSS_SCALE) / BOSS_SCALE);
    const effMultY = Math.max(0.5, Math.abs(boss.sprite.scaleY || BOSS_SCALE) / BOSS_SCALE);
    const bodyW = BOSS_BODY_W / effMultX;
    const bodyH = BOSS_BODY_H / effMultY;
    const footPad = 4 / effMultY;
    body.setSize(bodyW, bodyH, false);
    body.setOffset((fw - bodyW) * 0.5, fh - footPad - bodyH);
    body.updateFromGameObject();
  }

  private spawnBullSnortSteam(x: number, y: number, dir: 1 | -1): void {
    const baseAngle = dir > 0 ? -25 : 205;
    const emitter = this.add.particles(x, y, 'dust_px', {
      speed: { min: 45, max: 120 },
      angle: { min: baseAngle - 22, max: baseAngle + 22 },
      gravityY: -55,
      scale: { start: 1.05, end: 0.2 },
      alpha: { start: 0.88, end: 0 },
      tint: [0xffffff, 0xffd2b8, 0xff9a80],
      lifespan: 380,
      emitting: false,
    });
    emitter.setDepth(16);
    emitter.explode(5);
    this.time.delayedCall(440, () => emitter.destroy());
  }

  private startBossJumpRam(boss: BossRuntime): void {
    this.playerSamePlatformTimer = 0;
    boss.jumpRamCooldown = 4.2;
    boss.state = 'jump_windup';
    boss.stateTimer = 0.46;
    boss.vx = 0;
    boss.vy = 0;
    boss.sprite.y = boss.groundY;
    boss.targetX = Phaser.Math.Clamp(this.player.x, boss.minX, boss.maxX);
    boss.targetY = this.player.y;
    boss.dir = boss.targetX >= boss.sprite.x ? 1 : -1;
    boss.dustTimer = 0;
    boss.snortTimer = 0;
    boss.sprite.setFlipX(boss.dir > 0);
    boss.sprite.setAngle(0);
    boss.sprite.play('boss_bull_jump_windup', true);
    this.applyBossScale(1, 1);
    this.spawnBullSnortSteam(boss.sprite.x + boss.dir * 46, boss.sprite.y - 44, boss.dir);
    this.spawnDustBurst(boss.sprite.x - boss.dir * 24, boss.groundY, 6);
  }

  private vanishStartPlatform(): void {
    if (this.startPlatformDisappeared) return;
    this.startPlatformDisappeared = true;

    if (this.startPlatformCollider) {
      if (this.platformGroup?.contains(this.startPlatformCollider)) {
        this.platformGroup.remove(this.startPlatformCollider, true, true);
      } else {
        this.startPlatformCollider.destroy();
      }
      this.startPlatformCollider = undefined;
    }

    for (const img of this.startPlatformImgs) {
      if (!img?.active) continue;
      this.spawnDustBurst(img.x, img.y + 18, 7);
      this.tweens.add({
        targets: img,
        alpha: 0,
        y: img.y + 22,
        duration: 240,
        ease: 'Quad.easeIn',
        onComplete: () => {
          if (img.active) img.destroy();
        },
      });
    }
    this.startPlatformImgs = [];

    if (this.startHintText?.active) {
      this.tweens.add({
        targets: this.startHintText,
        alpha: 0,
        duration: 200,
        onComplete: () => {
          if (this.startHintText?.active) {
            this.startHintText.destroy();
            this.startHintText = undefined;
          }
        },
      });
    }
  }

  private updateBoss(dt: number): void {
    const boss = this.boss;
    if (!boss || !boss.sprite.active || boss.hp <= 0) return;

    if (boss.hitFlashTimer > 0) {
      boss.hitFlashTimer = Math.max(0, boss.hitFlashTimer - dt);
      if (boss.hitFlashTimer === 0) {
        boss.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    if (boss.jumpRamCooldown > 0) {
      boss.jumpRamCooldown = Math.max(0, boss.jumpRamCooldown - dt);
    }

    if (!boss.engaged) {
      if (boss.sprite.anims.isPlaying) boss.sprite.stop();
      if (boss.sprite.texture.key !== 'boss_bull') {
        boss.sprite.setTexture('boss_bull');
      }
      boss.sprite.setFlipX(boss.dir > 0);
      boss.sprite.setAngle(0);
      this.applyBossScale(1, 1);
      this.syncBossBody();
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      const playerOnGround = pBody.blocked.down || pBody.touching.down;
      const onStartPlat =
        this.startPlatformBounds !== undefined &&
        this.player.x >= this.startPlatformBounds.minX - 18 &&
        this.player.x <= this.startPlatformBounds.maxX + 18 &&
        Math.abs(this.player.y - this.startPlatformBounds.y) <= 24;
      const landedOnArena =
        playerOnGround &&
        !onStartPlat &&
        this.player.x >= boss.triggerX;
      if (landedOnArena) {
        this.vanishStartPlatform();
        this.activeCheckpoint = { x: boss.minX, y: boss.groundY };
        boss.engaged = true;
        boss.state = 'idle';
        boss.stateTimer = 0.65;
        this.playerSamePlatformTimer = 0;
        this.audio.setBgmTrack('bgm_boss', 0.42);
        this.cameras.main.shake(120, 0.005);
        gameBus.emit('hud:toast', this.t.toastBossEngaged, '#ffe885');
        this.emitHudState();
      }
      return;
    }

    // Anti-camping jump-ram: if player stays on the same platform > 3 seconds, Boss leaps up to ram them
    const canTriggerJumpRam =
      boss.jumpRamCooldown <= 0 &&
      this.playerSamePlatformTimer >= BOSS_ANTI_CAMP_SEC &&
      (boss.state === 'idle' || boss.state === 'recover' || boss.state === 'telegraph');
    if (canTriggerJumpRam) {
      this.startBossJumpRam(boss);
    }

    boss.stateTimer -= dt;

    if (boss.state === 'idle') {
      boss.vx = 0;
      boss.vy = 0;
      boss.sprite.y = boss.groundY;
      boss.dir = this.player.x >= boss.sprite.x ? 1 : -1;
      if (boss.sprite.anims.isPlaying) boss.sprite.stop();
      if (boss.sprite.texture.key !== 'boss_bull') {
        boss.sprite.setTexture('boss_bull');
      }
      boss.sprite.setFlipX(boss.dir > 0);
      boss.sprite.setAngle(0);
      this.applyBossScale(1, 1);

      if (boss.stateTimer <= 0) {
        boss.state = 'telegraph';
        boss.stateTimer = 0.88;
        boss.dir = this.player.x >= boss.sprite.x ? 1 : -1;
        boss.sprite.setFlipX(boss.dir > 0);
        boss.dustTimer = 0;
        boss.snortTimer = 0;
        boss.sprite.play('boss_bull_angry', true);
        this.applyBossScale(1, 1);
        this.spawnBullSnortSteam(boss.sprite.x + boss.dir * 46, boss.sprite.y - 46, boss.dir);
      }
    } else if (boss.state === 'telegraph') {
      boss.vx = 0;
      boss.sprite.setFlipX(boss.dir > 0);
      if (!boss.sprite.anims.isPlaying || boss.sprite.anims.currentAnim?.key !== 'boss_bull_angry') {
        boss.sprite.play('boss_bull_angry', true);
      }
      boss.sprite.setAngle(0);
      this.applyBossScale(1, 1);
      if (boss.hitFlashTimer <= 0) {
        const ragePulse = 0.5 + 0.5 * Math.sin(this.animTime * 10);
        boss.sprite.setTint(ragePulse > 0.5 ? 0xff8a72 : 0xffb296).setTintMode(Phaser.TintModes.MULTIPLY);
      }

      boss.dustTimer -= dt;
      if (boss.dustTimer <= 0) {
        boss.dustTimer = 0.14;
        this.spawnDustBurst(boss.sprite.x - boss.dir * 26, boss.sprite.y, 4);
      }

      boss.snortTimer -= dt;
      if (boss.snortTimer <= 0) {
        boss.snortTimer = 0.18;
        this.spawnBullSnortSteam(boss.sprite.x + boss.dir * 46, boss.sprite.y - 44, boss.dir);
      }

      if (boss.stateTimer <= 0) {
        boss.state = 'charge';
        boss.stateTimer = 1.4;
        boss.dustTimer = 0;
        boss.snortTimer = 0;
        if (boss.hitFlashTimer <= 0) {
          boss.sprite.setTint(0xffbaa0).setTintMode(Phaser.TintModes.MULTIPLY);
        }
        boss.sprite.play('boss_bull_charge', true);
        this.applyBossScale(1, 1);
        this.audio.playSfx('sfx_boss_charge', 0.7);
        this.spawnDustBurst(boss.sprite.x - boss.dir * 34, boss.sprite.y, 10);
      }
    } else if (boss.state === 'charge') {
      const targetVx = boss.dir * boss.chargeSpeed;
      const accel = 2200 * dt;
      if (Math.abs(targetVx - boss.vx) <= accel) {
        boss.vx = targetVx;
      } else {
        boss.vx += Math.sign(targetVx - boss.vx) * accel;
      }
      boss.sprite.x += boss.vx * dt;
      boss.sprite.setFlipX(boss.dir > 0);
      if (!boss.sprite.anims.isPlaying || boss.sprite.anims.currentAnim?.key !== 'boss_bull_charge') {
        boss.sprite.play('boss_bull_charge', true);
      }
      boss.sprite.setAngle(0);
      this.applyBossScale(1, 1);

      boss.dustTimer -= dt;
      if (boss.dustTimer <= 0) {
        boss.dustTimer = 0.08;
        this.spawnDustBurst(boss.sprite.x - boss.dir * 38, boss.sprite.y, 4);
      }

      const hitWall =
        (boss.dir === -1 && boss.sprite.x <= boss.minX) ||
        (boss.dir === 1 && boss.sprite.x >= boss.maxX);
      if (hitWall || boss.stateTimer <= 0) {
        boss.sprite.x = Phaser.Math.Clamp(boss.sprite.x, boss.minX, boss.maxX);
        boss.vx = 0;
        boss.state = 'recover';
        boss.stateTimer = 0.85;
        boss.sprite.setAngle(0);
        if (boss.hitFlashTimer <= 0) {
          boss.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
        boss.sprite.play('boss_bull_recover', true);
        this.applyBossScale(1, 1);
        if (hitWall) {
          this.cameras.main.shake(90, 0.004);
        }
        this.spawnDustBurst(boss.sprite.x + boss.dir * 30, boss.sprite.y, 8);
      }
    } else if (boss.state === 'jump_windup') {
      boss.vx = 0;
      boss.vy = 0;
      boss.sprite.y = boss.groundY;
      boss.targetX = Phaser.Math.Clamp(this.player.x, boss.minX, boss.maxX);
      boss.targetY = this.player.y;
      boss.dir = boss.targetX >= boss.sprite.x ? 1 : -1;
      boss.sprite.setFlipX(boss.dir > 0);
      boss.sprite.setAngle(0);
      this.applyBossScale(1, 1);
      if (boss.hitFlashTimer <= 0) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 10);
        boss.sprite.setTint(pulse > 0.5 ? 0xff7860 : 0xffaa8c).setTintMode(Phaser.TintModes.MULTIPLY);
      }

      boss.dustTimer -= dt;
      if (boss.dustTimer <= 0) {
        boss.dustTimer = 0.12;
        this.spawnDustBurst(boss.sprite.x - boss.dir * 26, boss.groundY, 4);
      }
      boss.snortTimer -= dt;
      if (boss.snortTimer <= 0) {
        boss.snortTimer = 0.16;
        this.spawnBullSnortSteam(boss.sprite.x + boss.dir * 46, boss.groundY - 40, boss.dir);
      }

      if (boss.stateTimer <= 0) {
        boss.state = 'jump_run';
        boss.stateTimer = 0.65;
        boss.dustTimer = 0;
        boss.sprite.play('boss_bull_charge', true);
        this.audio.playSfx('sfx_boss_charge', 0.72);
        this.spawnDustBurst(boss.sprite.x - boss.dir * 30, boss.groundY, 8);
      }
    } else if (boss.state === 'jump_run') {
      boss.targetX = Phaser.Math.Clamp(this.player.x, boss.minX, boss.maxX);
      boss.targetY = this.player.y;
      const dxToTarget = boss.targetX - boss.sprite.x;
      if (Math.abs(dxToTarget) > 30) {
        boss.dir = dxToTarget >= 0 ? 1 : -1;
      }
      const runSpeed = boss.chargeSpeed * 1.04;
      const targetVx = boss.dir * runSpeed;
      const accel = 2600 * dt;
      if (Math.abs(targetVx - boss.vx) <= accel) {
        boss.vx = targetVx;
      } else {
        boss.vx += Math.sign(targetVx - boss.vx) * accel;
      }
      boss.sprite.x = Phaser.Math.Clamp(boss.sprite.x + boss.vx * dt, boss.minX, boss.maxX);
      boss.sprite.y = boss.groundY;
      boss.sprite.setFlipX(boss.dir > 0);
      boss.sprite.setAngle(0);
      if (!boss.sprite.anims.isPlaying || boss.sprite.anims.currentAnim?.key !== 'boss_bull_charge') {
        boss.sprite.play('boss_bull_charge', true);
      }
      this.applyBossScale(1, 1);

      boss.dustTimer -= dt;
      if (boss.dustTimer <= 0) {
        boss.dustTimer = 0.07;
        this.spawnDustBurst(boss.sprite.x - boss.dir * 34, boss.groundY, 4);
      }

      // Leap once within jump range of the player's platform or when run-up timer finishes
      if (Math.abs(boss.targetX - boss.sprite.x) <= 255 || boss.stateTimer <= 0) {
        boss.state = 'jump_air';
        boss.stateTimer = 1.6;
        // Aim ballistic arc so Boss's body & horns sweep directly through the player's platform
        const isElevated = boss.targetY < boss.groundY - 30;
        const apexY = isElevated
          ? Phaser.Math.Clamp(boss.targetY + 8, boss.groundY - 260, boss.groundY - 105)
          : boss.groundY - 115;
        const rise = Math.max(105, boss.groundY - apexY);
        boss.vy = -Math.sqrt(2 * BOSS_GRAVITY * rise);
        const tApex = -boss.vy / BOSS_GRAVITY;
        const tHit = isElevated ? tApex : tApex * 1.45;
        boss.vx = Phaser.Math.Clamp((boss.targetX - boss.sprite.x) / Math.max(0.24, tHit), -560, 560);
        if (Math.abs(boss.vx) > 25) {
          boss.dir = boss.vx >= 0 ? 1 : -1;
        }
        boss.sprite.setFlipX(boss.dir > 0);
        boss.sprite.play('boss_bull_jump_leap', true);
        this.applyBossScale(1, 1);
        this.audio.playSfx('sfx_jump', 0.72, 0.7);
        this.spawnDustBurst(boss.sprite.x, boss.groundY, 12);
      }
    } else if (boss.state === 'jump_air') {
      boss.vy += BOSS_GRAVITY * dt;
      boss.sprite.x = Phaser.Math.Clamp(boss.sprite.x + boss.vx * dt, boss.minX, boss.maxX);
      boss.sprite.y += boss.vy * dt;
      boss.sprite.setFlipX(boss.dir > 0);
      boss.sprite.setAngle(0);
      this.applyBossScale(1, 1);

      if (boss.sprite.y >= boss.groundY && boss.vy > 0) {
        boss.sprite.y = boss.groundY;
        boss.vx = 0;
        boss.vy = 0;
        boss.state = 'jump_land';
        boss.stateTimer = 0.52;
        boss.sprite.setAngle(0);
        if (boss.hitFlashTimer <= 0) {
          boss.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
        boss.sprite.play('boss_bull_jump_land', true);
        this.applyBossScale(1, 1);
        this.cameras.main.shake(110, 0.005);
        this.spawnDustBurst(boss.sprite.x - 28, boss.groundY, 7);
        this.spawnDustBurst(boss.sprite.x + 28, boss.groundY, 7);
      }
    } else if (boss.state === 'jump_land') {
      boss.vx = 0;
      boss.vy = 0;
      boss.sprite.y = boss.groundY;
      boss.sprite.setAngle(0);
      this.applyBossScale(1, 1);
      if (boss.stateTimer <= 0) {
        boss.state = 'idle';
        boss.stateTimer = 0.72;
        boss.sprite.stop();
        boss.sprite.setTexture('boss_bull');
        this.applyBossScale(1, 1);
      }
    } else if (boss.state === 'recover') {
      boss.vx = 0;
      boss.vy = 0;
      boss.sprite.y = boss.groundY;
      boss.sprite.setAngle(0);
      if (boss.sprite.anims.currentAnim?.key !== 'boss_bull_recover') {
        boss.sprite.play('boss_bull_recover', true);
      }
      this.applyBossScale(1, 1);
      if (boss.stateTimer <= 0) {
        boss.state = 'idle';
        boss.stateTimer = 0.72;
      }
    }

    this.syncBossBody();
  }

  private handleFlameHitBoss(flame: Phaser.Physics.Arcade.Sprite): void {
    const boss = this.boss;
    if (!flame.active || !boss || !boss.sprite.active || boss.hp <= 0 || this.celebrating) return;
    const af = this.findActiveFlame(flame);
    if (af?.dissipating) return;
    if (!boss.engaged) {
      if (af) this.destroyActiveFlame(af);
      else flame.destroy();
      return;
    }

    const fx = flame.x;
    const fy = flame.y;
    const dmg = af?.damage ?? this.flameStats.damage;
    const powerScale = af?.powerScale ?? this.getFlamePowerScale(dmg);
    const dir = af?.dir ?? this.facingDir;
    if (af) this.destroyActiveFlame(af);
    else flame.destroy();

    boss.hp = Math.max(0, boss.hp - dmg);
    boss.hitFlashTimer = 0.14;
    boss.sprite.setTint(0xffd080).setTintMode(Phaser.TintModes.FILL);

    this.audio.playSfx('sfx_boss_hit', 0.72);
    this.spawnFlameImpact(fx, fy, powerScale, boss.hp <= 0, dir);
    this.spawnFloatingPopup(boss.sprite.x, boss.sprite.y - 108, `-${dmg}`, '#ffdf78');
    this.emitHudState();

    if (boss.hp <= 0) {
      this.defeatBoss();
    }
  }

  private defeatBoss(): void {
    const boss = this.boss;
    if (!boss) return;
    const bx = Phaser.Math.Clamp(boss.sprite.x, boss.minX + 20, boss.maxX - 45);
    const by = boss.sprite.y - 54;
    const keyY = boss.groundY - 40;

    boss.sprite.destroy();
    this.boss = undefined;
    this.syncBgmForScreen();

    this.enemiesDefeated += 1;
    this.audio.playSfx('sfx_enemy_poof', 0.85);
    this.cameras.main.shake(220, 0.01);

    this.spawnFlameBurst(bx, by, 28);
    this.spawnSparkleBurst(bx, by, 30, [0xffd740, 0xfff9c4, 0xff9a3c, 0xffffff]);

    // Spawn the final Golden Key cleanly above the arena platform surface at collectible height
    this.spawnGoldenKey(bx, keyY, true);
    this.spawnSparkleBurst(bx, keyY, 24, [0xffd740, 0xfff9c4, 0xffffff]);
    gameBus.emit('hud:toast', this.t.toastBossDefeated, '#ffe875');
    this.emitHudState();
  }

  private updateIdlePose(dt: number): void {
    if (this.player.anims.isPlaying) {
      this.player.stop();
    }
    this.player.setAngle(0);
    if (this.idleBlinkActive > 0) {
      this.idleBlinkActive = Math.max(0, this.idleBlinkActive - dt);
      if (this.player.texture.key !== 'dragon_boy_happy') {
        this.player.setTexture('dragon_boy_happy');
        this.applyDragonScale();
        this.syncDragonBody();
      }
    } else {
      this.idleBlinkTimer -= dt;
      if (this.idleBlinkTimer <= 0) {
        this.idleBlinkActive = 0.34;
        this.idleBlinkTimer = 2.4 + Math.random() * 1.8;
      }
      if (this.player.texture.key !== 'dragon_boy_idle') {
        this.player.setTexture('dragon_boy_idle');
        this.applyDragonScale();
        this.syncDragonBody();
      }
    }
    this.applyDragonScale();
  }

  private updateDragonAnimation(dt: number, onGround: boolean, vx: number, vy: number, moveX: number): void {
    const absVx = Math.abs(vx);

    if (this.flameAnimTimer > 0) {
      this.idleBlinkActive = 0;
      this.landAnimTimer = 0;
      this.runStopping = false;
      const animDur = Math.max(0.14, this.flameAnimDuration);
      const progress = Phaser.Math.Clamp(1 - this.flameAnimTimer / animDur, 0, 1);
      this.player.anims.timeScale = Phaser.Math.Clamp(0.33 / animDur, 0.9, 2.2);
      if (this.player.texture.key !== 'dragon_boy_flame_sheet') {
        this.player.play('dragon_boy_breath', true);
      }

      // Smooth anticipation lean + exhale recoil nudge (zero scale change, zero rotation clipping)
      const dir = this.facingDir;
      let recoilOffset = 0;
      if (progress < 0.18) {
        const u = progress / 0.18;
        recoilOffset = -dir * 0.025 * Math.sin(u * Math.PI * 0.5);
      } else if (progress < 0.42) {
        const u = (progress - 0.18) / 0.24;
        const ease = 1 - Math.pow(1 - u, 2);
        recoilOffset = dir * (-0.025 + 0.07 * ease);
      } else {
        const u = (progress - 0.42) / 0.58;
        const ease = 1 - Math.pow(1 - u, 2);
        recoilOffset = dir * (0.045 * (1 - ease));
      }
      this.player.setAngle(0);
      this.player.setOrigin(0.5 + recoilOffset, 1);
      this.applyDragonScale();

      // Keep warm mouth glow synced to character mouth during inhale & exhale
      if (this.flameMouthGlow?.active) {
        const mouthX = this.player.x + dir * 25;
        const mouthY = this.player.y - 34;
        this.flameMouthGlow.setPosition(mouthX, mouthY);
        const powerScale = this.getFlamePowerScale(this.flameStats.damage);
        if (this.pendingFlameShot) {
          const chargeU = Phaser.Math.Clamp(progress / 0.18, 0, 1);
          this.flameMouthGlow.setScale((0.18 + chargeU * 0.28) * powerScale);
          this.flameMouthGlow.setAlpha(0.35 + chargeU * 0.5);
        } else {
          const fadeU = Phaser.Math.Clamp((progress - 0.18) / 0.82, 0, 1);
          const flicker = 0.88 + 0.12 * Math.sin(this.animTime * 55);
          this.flameMouthGlow.setScale((0.52 * (1 - fadeU * 0.65)) * powerScale * flicker);
          this.flameMouthGlow.setAlpha((1 - fadeU) * 0.72 * flicker);
        }
      }
      return;
    }

    if (this.player.originX !== 0.5 || this.player.originY !== 1) {
      this.player.setOrigin(0.5, 1);
    }

    const showAirborne = !onGround && (vy < -25 || vy > 70 || this.airborneAnimGrace > 0.045);
    if (showAirborne) {
      this.idleBlinkActive = 0;
      this.landAnimTimer = 0;
      this.runStopping = false;
      this.player.anims.timeScale = 1;
      const isIdleTex =
        this.player.texture.key === 'dragon_boy_idle' ||
        this.player.texture.key === 'dragon_boy_happy' ||
        this.player.texture.key === 'dragon_boy_flame_sheet';
      const curKey = isIdleTex ? undefined : this.player.anims.currentAnim?.key;

      if (vy < -120) {
        if (curKey !== 'dragon_boy_jump_rise' && curKey !== 'dragon_boy_jump_apex') {
          this.player.play('dragon_boy_jump_rise', true);
        }
      } else if (vy <= 130) {
        const riseDone = curKey !== 'dragon_boy_jump_rise' || !this.player.anims.isPlaying || vy > 40;
        if ((curKey !== 'dragon_boy_jump_apex' || !this.player.anims.isPlaying) && riseDone) {
          this.player.play('dragon_boy_jump_apex', true);
        }
      } else {
        if (curKey !== 'dragon_boy_jump_fall') {
          this.player.play('dragon_boy_jump_fall', true);
        }
      }

      this.player.setAngle(0);
      this.applyDragonScale();
      return;
    }

    this.player.setAngle(0);
    if (absVx > 12 || moveX !== 0) {
      this.idleBlinkActive = 0;
      this.landAnimTimer = 0;
      this.runStopping = false;
      const effectiveSpeed = Math.max(absVx, Math.abs(moveX) * 140);
      const rate = Phaser.Math.Clamp(effectiveSpeed / MOVE_SPEED, 0.8, 1.35);
      const curAnim = this.player.anims.isPlaying ? this.player.anims.currentAnim?.key : undefined;
      if (curAnim !== 'dragon_boy_run_start' && curAnim !== 'dragon_boy_run_loop') {
        const fromIdle =
          this.player.texture.key === 'dragon_boy_idle' ||
          this.player.texture.key === 'dragon_boy_happy' ||
          curAnim === 'dragon_boy_run_stop';
        this.player.play(fromIdle ? 'dragon_boy_run_start' : 'dragon_boy_run_loop', true);
      }
      this.player.anims.timeScale = rate;
      this.applyDragonScale();

      this.runStepDustTimer -= dt * rate;
      if (this.runStepDustTimer <= 0) {
        this.runStepDustTimer = 0.24;
        this.spawnDustBurst(this.player.x - (this.facingDir > 0 ? 8 : -8), this.player.y, 2);
      }

      if (absVx > 28) {
        this.runStepSoundTimer -= dt * rate;
        if (this.runStepSoundTimer <= 0) {
          this.runStepSoundTimer = 0.23;
          this.runStepAlt = !this.runStepAlt;
          const basePitch = this.runStepAlt ? 0.94 : 1.08;
          const jitter = (Math.random() - 0.5) * 0.06;
          this.audio.playSfx('sfx_step', 0.34, basePitch + jitter);
        }
      }
    } else if (this.landAnimTimer > 0) {
      this.runStepSoundTimer = 0.09;
      this.landAnimTimer = Math.max(0, this.landAnimTimer - dt);
      this.player.anims.timeScale = 1;
      this.applyDragonScale();
    } else {
      this.runStepSoundTimer = 0.07;
      const curAnim = this.player.anims.isPlaying ? this.player.anims.currentAnim?.key : undefined;
      if (curAnim === 'dragon_boy_run_loop' || curAnim === 'dragon_boy_run_start') {
        this.runStopping = true;
        this.player.anims.timeScale = 1;
        this.player.play('dragon_boy_run_stop', true);
        this.applyDragonScale();
      } else if (this.runStopping && curAnim === 'dragon_boy_run_stop') {
        this.player.anims.timeScale = 1;
        this.applyDragonScale();
      } else {
        this.runStopping = false;
        this.player.anims.timeScale = 1;
        this.updateIdlePose(dt);
      }
    }
  }

  private getFlamePowerScale(_damage: number): number {
    return 1;
  }

  private findActiveFlame(sprite: Phaser.Physics.Arcade.Sprite): ActiveFlame | undefined {
    return this.activeFlames.find((af) => af.sprite === sprite);
  }

  private destroyActiveFlame(af: ActiveFlame): void {
    if (af.aura?.active) af.aura.destroy();
    if (af.core?.active) af.core.destroy();
    for (const node of af.trail) {
      if (node.sprite?.active) node.sprite.destroy();
    }
    if (af.sprite?.active) af.sprite.destroy();
    this.activeFlames = this.activeFlames.filter((item) => item !== af);
  }

  private clearAllActiveFlames(): void {
    for (const af of [...this.activeFlames]) {
      this.destroyActiveFlame(af);
    }
    this.activeFlames = [];
  }

  private fireFlame(): void {
    if (!this.flameGroup || !this.player?.active) return;
    const cooldown = Math.max(0.12, this.flameStats.cooldown);
    this.flameCooldown = cooldown;
    gameBus.emit('hud:cooldown', this.flameCooldown, cooldown);

    const animDur = Phaser.Math.Clamp(cooldown * 0.65, 0.16, 0.34);
    this.flameAnimDuration = animDur;
    this.flameAnimTimer = animDur;
    this.pendingFlameShot = true;
    this.pendingFlameDelay = Math.min(0.06, animDur * 0.2);
    this.flameMouthEmberTimer = 0;
    this.idleBlinkActive = 0;
    this.landAnimTimer = 0;
    this.runStopping = false;

    this.player.anims.timeScale = Phaser.Math.Clamp(0.33 / animDur, 0.9, 2.2);
    this.player.play('dragon_boy_breath', true);
    this.applyDragonScale();
    this.syncDragonBody();

    // Warm golden-orange charge glow gathering at the character's mouth during inhale
    if (this.flameMouthGlow?.active) {
      this.flameMouthGlow.destroy();
    }
    const dir = this.facingDir;
    const powerScale = this.getFlamePowerScale(this.flameStats.damage);
    this.flameMouthGlow = this.add
      .image(this.player.x + dir * 25, this.player.y - 34, 'flame_aura_glow')
      .setDepth(14)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.2 * powerScale)
      .setAlpha(0.42);
  }

  private spawnFlameProjectile(): void {
    if (!this.flameGroup || !this.player?.active || this.celebrating) return;
    const stats = this.flameStats;
    const powerScale = this.getFlamePowerScale(stats.damage);
    const speed = Math.max(40, stats.speed);
    const maxRange = Math.max(36, stats.range);
    const speedFactor = Phaser.Math.Clamp(speed / DEFAULT_FLAME_STATS.speed, 0.72, 2.1);

    this.audio.playSfx('sfx_flame', 0.74, Phaser.Math.FloatBetween(0.95, 1.05));

    const dir: 1 | -1 = this.facingDir >= 0 ? 1 : -1;
    const mouthX = this.player.x + dir * 27;
    const mouthY = this.player.y - 34;
    const spawnX = mouthX + dir * 8;
    const spawnY = mouthY;

    // 1. Crisp multi-layered muzzle burst right at the character's mouth
    this.spawnMuzzleBurst(mouthX, mouthY, dir, powerScale, speedFactor);

    // 2. Main animated fireball/flame stream physics sprite (constant visual size)
    const baseScaleX = 0.255;
    const baseScaleY = 0.26;
    const flame = this.physics.add
      .sprite(spawnX, spawnY, 'flame_stream_sheet', 0)
      .setOrigin(0.5, 0.5)
      .setScale(baseScaleX * 0.72, baseScaleY * 0.72)
      .setFlipX(dir < 0)
      .setDepth(12);
    flame.play('flame_stream_loop');
    flame.anims.timeScale = Phaser.Math.Clamp(0.85 + speedFactor * 0.25, 0.85, 1.55);
    this.flameGroup.add(flame);

    const fBody = flame.body as Phaser.Physics.Arcade.Body;
    fBody.setSize(148, 76, false);
    fBody.setOffset(dir > 0 ? 84 : 24, 26);
    fBody.updateFromGameObject();
    fBody.prev.copy(fBody.position);
    fBody.prevFrame.copy(fBody.position);
    fBody.setAllowGravity(false);
    fBody.setVelocityX(dir * speed);

    // 3. Deep red-orange additive outer aura behind the flame
    const aura = this.add
      .image(spawnX, spawnY, 'flame_aura_glow')
      .setDepth(11)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.62 * powerScale, 0.44 * powerScale)
      .setAlpha(0.74);

    // 4. Intense hot white-gold core flare anchored at the fireball nose
    const core = this.add
      .image(spawnX + dir * 10 * powerScale, spawnY, 'flame_core_tex')
      .setDepth(13)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.42 * powerScale, 0.34 * powerScale)
      .setAlpha(0.95);

    // 5. Dynamic trailing flame-wisp ribbon behind the fireball
    const trailTints = [0xffd86b, 0xff9424, 0xff5514, 0xd62b0c, 0x9e1808];
    const trail: FlameTrailNode[] = trailTints.map((tint, i) => {
      const wisp = this.add
        .image(spawnX - dir * (i + 1) * 5, spawnY, 'flame_wisp_tex')
        .setOrigin(0.65, 0.5)
        .setFlipX(dir < 0)
        .setDepth(11.5 - i * 0.05)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(tint)
        .setScale((0.5 - i * 0.072) * powerScale, (0.36 - i * 0.05) * powerScale)
        .setAlpha(0.58 - i * 0.09);
      return {
        sprite: wisp,
        x: spawnX - dir * (i + 1) * 5,
        y: spawnY,
        phase: i * 1.15,
      };
    });

    this.activeFlames.push({
      sprite: flame,
      aura,
      core,
      trail,
      dir,
      spawnX,
      spawnY,
      maxRange,
      speed,
      damage: stats.damage,
      powerScale,
      speedFactor,
      baseScaleX,
      baseScaleY,
      age: 0,
      seed: Math.random() * Math.PI * 2,
      emberTimer: 0.01,
      smokeTimer: 0.04,
      dissipating: false,
      dissipateTimer: 0,
      dissipateDuration: 0.24,
      vx: dir * speed,
    });
  }

  private spawnMuzzleBurst(
    x: number,
    y: number,
    dir: 1 | -1,
    powerScale: number,
    speedFactor: number
  ): void {
    // 1. Bright white-gold muzzle flash core
    const flash = this.add
      .image(x + dir * 4, y, 'flame_core_tex')
      .setDepth(16)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.32 * powerScale)
      .setAlpha(0.98);
    this.tweens.add({
      targets: flash,
      x: x + dir * 14,
      scaleX: 0.82 * powerScale,
      scaleY: 0.62 * powerScale,
      alpha: 0,
      duration: 135,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (flash.active) flash.destroy();
      },
    });

    // 2. Crisp directional heat-wave / glow ring expanding from the mouth
    const ring = this.add
      .image(x + dir * 6, y, 'flame_ring_tex')
      .setDepth(15)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.14 * powerScale, 0.28 * powerScale)
      .setAlpha(0.92);
    this.tweens.add({
      targets: ring,
      x: x + dir * (22 + speedFactor * 8),
      scaleX: 0.42 * powerScale,
      scaleY: 0.78 * powerScale,
      alpha: 0,
      duration: 195,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (ring.active) ring.destroy();
      },
    });

    // 3. Multi-layered directional flame tongues fanning outward from the mouth
    const tongues: Array<{ deg: number; dist: number; sx: number; sy: number; tint: number; dur: number }> = [
      { deg: -24, dist: 32, sx: 0.54, sy: 0.26, tint: 0xff6e1a, dur: 175 },
      { deg: -7, dist: 44, sx: 0.68, sy: 0.34, tint: 0xffc845, dur: 195 },
      { deg: 7, dist: 42, sx: 0.64, sy: 0.32, tint: 0xffa024, dur: 185 },
      { deg: 24, dist: 30, sx: 0.5, sy: 0.25, tint: 0xe83b12, dur: 170 },
    ];
    for (const t of tongues) {
      const rad = Phaser.Math.DegToRad(t.deg);
      const tongue = this.add
        .image(x + dir * 3, y, 'flame_wisp_tex')
        .setOrigin(0.15, 0.5)
        .setFlipX(dir < 0)
        .setAngle(dir > 0 ? t.deg : -t.deg)
        .setDepth(15)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(t.tint)
        .setScale(t.sx * 0.35 * powerScale, t.sy * 0.55 * powerScale)
        .setAlpha(0.95);
      const travel = t.dist * powerScale * (0.85 + speedFactor * 0.2);
      this.tweens.add({
        targets: tongue,
        x: x + dir * (6 + Math.cos(rad) * travel),
        y: y + Math.sin(rad) * travel,
        scaleX: t.sx * 1.18 * powerScale,
        scaleY: t.sy * 0.28 * powerScale,
        alpha: 0,
        duration: t.dur,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          if (tongue.active) tongue.destroy();
        },
      });
    }

    // 4. Directional burst of streaked glowing sparks & embers
    const sparkCount = Math.round(7 * powerScale);
    this.spawnDirectionalSparks(x + dir * 6, y, dir, sparkCount, powerScale, speedFactor);
    this.spawnDirectionalEmbers(x + dir * 5, y, dir, Math.round(8 * powerScale), powerScale);
  }

  private spawnDirectionalSparks(
    x: number,
    y: number,
    dir: 1 | -1,
    count: number,
    powerScale: number,
    speedFactor: number
  ): void {
    const baseAngle = dir > 0 ? 0 : 180;
    const minSpeed = (95 + speedFactor * 55) * powerScale;
    const maxSpeed = (210 + speedFactor * 95) * powerScale;
    const emitter = this.add.particles(x, y, 'flame_spark_tex', {
      speed: { min: minSpeed, max: maxSpeed },
      angle: { min: baseAngle - 28, max: baseAngle + 28 },
      gravityY: -35,
      scaleX: { start: 0.65 * powerScale, end: 0.1 },
      scaleY: { start: 0.45 * powerScale, end: 0.08 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 150, max: 310 },
      blendMode: Phaser.BlendModes.ADD,
      rotate: {
        onEmit: (p) => {
          const vx = p?.velocityX ?? dir;
          const vy = p?.velocityY ?? 0;
          return Phaser.Math.RadToDeg(Math.atan2(vy, vx));
        },
      },
      emitting: false,
    });
    emitter.setDepth(17);
    emitter.explode(count);
    this.time.delayedCall(360, () => emitter.destroy());
  }

  private spawnDirectionalEmbers(
    x: number,
    y: number,
    dir: 1 | -1,
    count: number,
    scaleMult = 1
  ): void {
    const baseAngle = dir > 0 ? 0 : 180;
    const emitter = this.add.particles(x, y, 'ember_px', {
      speed: { min: 45, max: 160 },
      angle: { min: baseAngle - 36, max: baseAngle + 36 },
      gravityY: -75,
      scale: { start: 0.95 * scaleMult, end: 0 },
      alpha: { start: 0.96, end: 0 },
      lifespan: { min: 200, max: 420 },
      tint: [0xfff6b0, 0xffaa2b, 0xff521b],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    });
    emitter.setDepth(17);
    emitter.explode(count);
    this.time.delayedCall(470, () => emitter.destroy());
  }

  private spawnFlameSmoke(x: number, y: number, dir: 1 | -1, count: number, scaleMult = 1): void {
    const backAngle = dir > 0 ? 180 : 0;
    const emitter = this.add.particles(x, y, 'flame_smoke_tex', {
      speed: { min: 14, max: 42 },
      angle: { min: backAngle - 45, max: backAngle + 45 },
      gravityY: -48,
      scale: { start: 0.24 * scaleMult, end: 0.62 * scaleMult },
      alpha: { start: 0.24, end: 0 },
      lifespan: { min: 280, max: 480 },
      tint: [0x6e4a3a, 0x8a6452, 0x523b32],
      rotate: { min: 0, max: 360 },
      emitting: false,
    });
    emitter.setDepth(10.5);
    emitter.explode(count);
    this.time.delayedCall(540, () => emitter.destroy());
  }

  private beginFlameDissipation(af: ActiveFlame): void {
    if (af.dissipating) return;
    af.dissipating = true;
    af.dissipateTimer = 0;

    // Immediately disable physics so the fizzling visual never hits enemies past maxRange
    const fBody = af.sprite.body as Phaser.Physics.Arcade.Body | undefined;
    if (fBody) {
      fBody.enable = false;
      fBody.setVelocity(0, 0);
    }

    // Release a soft cluster of drifting embers and a faint curling smoke wisp
    const emberCount = Math.round(5 * af.powerScale);
    const emitter = this.add.particles(af.sprite.x, af.sprite.y, 'ember_px', {
      speed: { min: 18, max: 68 },
      angle: { min: 0, max: 360 },
      gravityY: -85,
      scale: { start: 0.85 * af.powerScale, end: 0 },
      alpha: { start: 0.9, end: 0 },
      lifespan: { min: 260, max: 520 },
      tint: [0xfff2a6, 0xff9b26, 0xe84214],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    });
    emitter.setDepth(16);
    emitter.explode(emberCount);
    this.time.delayedCall(560, () => emitter.destroy());

    this.spawnFlameSmoke(af.sprite.x, af.sprite.y, af.dir, 2, af.powerScale * 0.95);
  }

  private spawnFlameImpact(
    x: number,
    y: number,
    powerScale: number,
    isKill: boolean,
    dir: 1 | -1
  ): void {
    const burstScale = powerScale * (isKill ? 1.24 : 1.0);

    // 1. Bright white-gold impact flash core
    const core = this.add
      .image(x, y, 'flame_core_tex')
      .setDepth(19)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.42 * burstScale)
      .setAlpha(1);
    this.tweens.add({
      targets: core,
      scale: 1.35 * burstScale,
      alpha: 0,
      duration: 145,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (core.active) core.destroy();
      },
    });

    // 2. Fiery expanding shockwave glow ring
    const ring = this.add
      .image(x, y, 'flame_ring_tex')
      .setDepth(18)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.18 * burstScale)
      .setAlpha(0.95);
    this.tweens.add({
      targets: ring,
      scale: 0.96 * burstScale,
      alpha: 0,
      duration: 215,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (ring.active) ring.destroy();
      },
    });

    // 3. Radial curling flame petals bursting outward
    const petalCount = isKill ? 6 : 4;
    for (let i = 0; i < petalCount; i++) {
      const angleDeg = (360 / petalCount) * i + Phaser.Math.Between(-14, 14);
      const rad = Phaser.Math.DegToRad(angleDeg);
      const petal = this.add
        .image(x, y, 'flame_wisp_tex')
        .setDepth(17)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAngle(angleDeg)
        .setTint(i % 2 === 0 ? 0xffb336 : 0xff5a18)
        .setScale(0.32 * burstScale, 0.24 * burstScale)
        .setAlpha(0.92);
      const dist = Phaser.Math.FloatBetween(20, 38) * burstScale;
      this.tweens.add({
        targets: petal,
        x: x + Math.cos(rad) * dist,
        y: y + Math.sin(rad) * dist,
        scaleX: 0.56 * burstScale,
        scaleY: 0.1 * burstScale,
        alpha: 0,
        duration: 210,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          if (petal.active) petal.destroy();
        },
      });
    }

    // 4. Radial streaked sparks
    const sparkCount = Math.round((isKill ? 14 : 9) * powerScale);
    const sparkEmitter = this.add.particles(x, y, 'flame_spark_tex', {
      speed: { min: 90 * burstScale, max: 260 * burstScale },
      angle: { min: 0, max: 360 },
      gravityY: 120,
      scaleX: { start: 0.72 * burstScale, end: 0.08 },
      scaleY: { start: 0.5 * burstScale, end: 0.08 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 170, max: 340 },
      blendMode: Phaser.BlendModes.ADD,
      rotate: {
        onEmit: (p) => {
          const vx = p?.velocityX ?? 1;
          const vy = p?.velocityY ?? 0;
          return Phaser.Math.RadToDeg(Math.atan2(vy, vx));
        },
      },
      emitting: false,
    });
    sparkEmitter.setDepth(19);
    sparkEmitter.explode(sparkCount);
    this.time.delayedCall(390, () => sparkEmitter.destroy());

    // 5. Glowing radial embers & warm smoke wisps
    this.spawnFlameBurst(x, y, Math.round((isKill ? 18 : 11) * powerScale));
    this.spawnFlameSmoke(x, y, dir, isKill ? 4 : 2, burstScale);

    if (isKill || powerScale >= 1.2) {
      this.cameras.main.shake(95, 0.0035 * Math.min(1.5, powerScale));
    }
  }

  private updateFlames(dt: number, worldWidth: number): void {
    if (this.activeFlames.length === 0) return;

    for (const af of [...this.activeFlames]) {
      if (!af.sprite.active) {
        this.destroyActiveFlame(af);
        continue;
      }

      af.age += dt;
      const dir = af.dir;

      if (af.dissipating) {
        af.dissipateTimer += dt;
        const u = Phaser.Math.Clamp(af.dissipateTimer / af.dissipateDuration, 0, 1);
        const fade = 1 - u;

        // Smooth deceleration as the flame fizzles out
        af.vx *= Math.pow(0.05, dt);
        af.sprite.x += af.vx * dt;
        af.sprite.y -= 18 * dt;

        // Core shrinks first, then flame body and aura fade gracefully
        const bodyScale = Math.max(0.02, 1 - u * 0.88);
        af.sprite.setScale(af.baseScaleX * bodyScale, af.baseScaleY * (1 - u * 0.78));
        af.sprite.setAlpha(Math.pow(fade, 1.2));

        const coreFade = Math.max(0, 1 - u * 1.85);
        af.core.setPosition(af.sprite.x + dir * 6 * af.powerScale * fade, af.sprite.y);
        af.core.setScale(0.4 * af.powerScale * coreFade);
        af.core.setAlpha(coreFade * 0.9);

        af.aura.setPosition(af.sprite.x, af.sprite.y);
        af.aura.setScale(0.62 * af.powerScale * (1 - u * 0.55), 0.44 * af.powerScale * (1 - u * 0.55));
        af.aura.setAlpha(0.65 * Math.pow(fade, 1.3));

        for (let i = 0; i < af.trail.length; i++) {
          const node = af.trail[i];
          node.x += af.vx * 0.45 * dt;
          node.y -= (24 + i * 6) * dt;
          node.sprite.setPosition(node.x, node.y);
          const tFade = Math.max(0, fade * (0.68 - i * 0.1));
          node.sprite.setAlpha(tFade);
          node.sprite.setScale(
            (0.45 - i * 0.06) * af.powerScale * (0.4 + fade * 0.6),
            (0.32 - i * 0.04) * af.powerScale * (0.4 + fade * 0.6)
          );
        }

        if (u >= 1) {
          this.destroyActiveFlame(af);
        }
        continue;
      }

      // Active flying flame
      const traveled = Math.abs(af.sprite.x - af.spawnX);
      const rangeRatio = Phaser.Math.Clamp(traveled / af.maxRange, 0, 1);

      // Smooth spawn bloom-in over the first 75ms
      const launchEase = Phaser.Math.Clamp(af.age / 0.075, 0, 1);
      const spawnGrow = 0.72 + 0.28 * (1 - Math.pow(1 - launchEase, 2));

      // Gentle pre-dissipation taper in the final 16% of flight distance
      const tailTaper = rangeRatio > 0.84 ? 1 - ((rangeRatio - 0.84) / 0.16) * 0.2 : 1;

      // Dynamic organic flame pulse & flickering tendrils
      const wave1 = Math.sin(af.age * 34 + af.seed);
      const wave2 = Math.cos(af.age * 48 + af.seed * 1.7);
      const sx = af.baseScaleX * spawnGrow * tailTaper * (1 + 0.075 * wave1);
      const sy = af.baseScaleY * spawnGrow * tailTaper * (1 + 0.095 * wave2);
      af.sprite.setScale(sx, sy);

      // Update deep red-orange outer aura (constant visual size)
      const auraStretch = 0.64 * af.powerScale * spawnGrow * tailTaper;
      af.aura.setPosition(af.sprite.x - dir * 4 * af.powerScale, af.sprite.y);
      af.aura.setScale(
        auraStretch * (1 + 0.08 * wave1),
        0.46 * af.powerScale * spawnGrow * tailTaper * (1 + 0.08 * wave2)
      );
      af.aura.setAlpha((0.68 + 0.14 * wave1) * tailTaper);

      // Update intense hot white-gold nose core
      const coreX = af.sprite.x + dir * (13 * af.powerScale * spawnGrow);
      const coreY = af.sprite.y + Math.sin(af.age * 52 + af.seed) * 1.2;
      af.core.setPosition(coreX, coreY);
      af.core.setScale(
        0.46 * af.powerScale * spawnGrow * tailTaper * (0.92 + 0.14 * wave2),
        0.35 * af.powerScale * spawnGrow * tailTaper * (0.92 + 0.14 * wave1)
      );
      af.core.setAlpha((0.88 + 0.12 * wave2) * tailTaper);

      // Update trailing flame-wisp ribbon nodes with velocity-adapted spacing & heat wave flutter
      const trailSpacing = (7.5 + Math.min(9, af.speedFactor * 4.2)) * af.powerScale;
      const followRate = Math.min(1, dt * (18 + af.speedFactor * 7));
      for (let i = 0; i < af.trail.length; i++) {
        const node = af.trail[i];
        const targetX = af.sprite.x - dir * (6 + (i + 1) * trailSpacing);
        const flutterY = Math.sin(af.age * 26 - node.phase + af.seed) * (2.6 + i * 1.15) * af.powerScale;
        const targetY = af.sprite.y + flutterY;
        node.x = Phaser.Math.Linear(node.x, targetX, followRate);
        node.y = Phaser.Math.Linear(node.y, targetY, followRate);
        node.sprite.setPosition(node.x, node.y);
        const nodePulse = 0.9 + 0.14 * Math.sin(af.age * 38 - i * 1.3 + af.seed);
        node.sprite.setScale(
          (0.5 - i * 0.072) * af.powerScale * spawnGrow * tailTaper * nodePulse,
          (0.35 - i * 0.048) * af.powerScale * spawnGrow * tailTaper * nodePulse
        );
        node.sprite.setAlpha((0.58 - i * 0.09) * tailTaper);
      }

      // Emit trailing glowing embers & streaked sparks (rate scales cleanly with flight speed)
      af.emberTimer -= dt;
      if (af.emberTimer <= 0) {
        af.emberTimer = Phaser.Math.Clamp(0.042 / Math.sqrt(af.speedFactor), 0.022, 0.05);
        const emitX = af.sprite.x - dir * (10 * af.powerScale);
        const emitY = af.sprite.y + Phaser.Math.FloatBetween(-6, 6) * af.powerScale;
        this.spawnDirectionalEmbers(emitX, emitY, (dir > 0 ? -1 : 1), af.powerScale > 1.2 ? 3 : 2, 0.72 * af.powerScale);
      }

      // Emit subtle rising fading smoke wisps from the flame tail
      af.smokeTimer -= dt;
      if (af.smokeTimer <= 0) {
        af.smokeTimer = Phaser.Math.Clamp(0.085 / Math.sqrt(af.speedFactor), 0.045, 0.1);
        const smokeX = af.sprite.x - dir * (18 * af.powerScale);
        const smokeY = af.sprite.y + Phaser.Math.FloatBetween(-4, 4);
        this.spawnFlameSmoke(smokeX, smokeY, dir, 1, 0.75 * af.powerScale);
      }

      if (af.sprite.x < -80 || af.sprite.x > worldWidth + 80) {
        this.destroyActiveFlame(af);
      } else if (traveled >= af.maxRange) {
        this.beginFlameDissipation(af);
      }
    }
  }

  private handleFlameHitHedgehog(flame: Phaser.Physics.Arcade.Sprite, h: HedgehogRuntime): void {
    if (!flame.active || !h.sprite.active || this.celebrating) return;
    const af = this.findActiveFlame(flame);
    if (af?.dissipating) return;

    const hx = h.sprite.x;
    const hy = h.sprite.y - 18;
    const dmg = af?.damage ?? this.flameStats.damage;
    const powerScale = af?.powerScale ?? this.getFlamePowerScale(dmg);
    const dir = af?.dir ?? this.facingDir;

    if (af) this.destroyActiveFlame(af);
    else flame.destroy();

    h.hp = Math.max(0, h.hp - dmg);
    h.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (h.hp / h.maxHp));

    if (h.hp > 0) {
      h.hitFlashTimer = 0.12;
      h.sprite.setTint(0xffd080).setTintMode(Phaser.TintModes.FILL);
      this.audio.playSfx('sfx_boss_hit', 0.52, 1.25);
      this.spawnFlameImpact(hx, hy, powerScale, false, dir);
      this.spawnFloatingPopup(hx, hy - 18, `-${dmg}`, '#ffdf78');
      return;
    }

    h.sprite.destroy();
    h.hpBarBg.destroy();
    h.hpBarFill.destroy();
    this.hedgehogs = this.hedgehogs.filter((item) => item !== h);

    this.enemiesDefeated += 1;
    this.audio.playSfx('sfx_enemy_poof', 0.72);

    this.spawnFlameImpact(hx, hy, powerScale, true, dir);
    this.spawnSparkleBurst(hx, hy, 10, [0xffe066, 0xff9a3c, 0xffffff]);
    this.maybeSpawnEnemyDrop(hx, hy, HEDGEHOG_COIN_VALUE);
    this.emitHudState();
  }

  private handleFlameHitBat(flame: Phaser.Physics.Arcade.Sprite, b: BatRuntime): void {
    if (!flame.active || !b.sprite.active || this.celebrating) return;
    const af = this.findActiveFlame(flame);
    if (af?.dissipating) return;

    const bx = b.sprite.x;
    const by = b.sprite.y;
    const dmg = af?.damage ?? this.flameStats.damage;
    const powerScale = af?.powerScale ?? this.getFlamePowerScale(dmg);
    const dir = af?.dir ?? this.facingDir;

    if (af) this.destroyActiveFlame(af);
    else flame.destroy();

    b.hp = Math.max(0, b.hp - dmg);
    b.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (b.hp / b.maxHp));

    if (b.hp > 0) {
      b.hitFlashTimer = 0.12;
      b.sprite.setTint(0xffd080).setTintMode(Phaser.TintModes.FILL);
      this.audio.playSfx('sfx_boss_hit', 0.52, 1.25);
      this.spawnFlameImpact(bx, by, powerScale, false, dir);
      this.spawnFloatingPopup(bx, by - 18, `-${dmg}`, '#ffdf78');
      return;
    }

    b.sprite.destroy();
    b.hpBarBg.destroy();
    b.hpBarFill.destroy();
    this.bats = this.bats.filter((item) => item !== b);

    this.enemiesDefeated += 1;
    this.audio.playSfx('sfx_enemy_poof', 0.72);

    this.spawnFlameImpact(bx, by, powerScale, true, dir);
    this.spawnSparkleBurst(bx, by, 12, [0xffe066, 0xff9a3c, 0xffffff]);
    this.maybeSpawnEnemyDrop(bx, by, BAT_COIN_VALUE);
    this.emitHudState();
  }

  private setArmadilloCurled(a: ArmadilloRuntime, curled: boolean, duration: number): void {
    a.state = curled ? 'curled' : 'walking';
    a.stateTimer = duration;
    const body = a.sprite.body as Phaser.Physics.Arcade.Body;
    if (curled) {
      a.sprite.setTexture('armadillo_ball');
      a.sprite.setOrigin(0.5, 0.5);
      a.sprite.setScale(ARMADILLO_BALL_SCALE);
      a.sprite.setY(a.groundY - 20);
      body.setSize(184, 184, false);
      body.setOffset(36, 64);
    } else {
      a.sprite.setTexture('armadillo_walk');
      a.sprite.setOrigin(0.5, 1);
      a.sprite.setScale(ARMADILLO_WALK_SCALE);
      a.sprite.setAngle(0);
      a.sprite.setY(a.groundY + 2);
      body.setSize(165, 118, false);
      body.setOffset(46, 130);
    }
    body.updateFromGameObject();
    body.prev.copy(body.position);
    body.prevFrame.copy(body.position);
  }

  private updateArmadillos(dt: number): void {
    for (const a of this.armadillos) {
      if (!a.sprite.active) continue;
      if (a.hitFlashTimer > 0) {
        a.hitFlashTimer = Math.max(0, a.hitFlashTimer - dt);
        if (a.hitFlashTimer === 0) {
          a.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }

      a.stateTimer -= dt;
      if (a.stateTimer <= 0) {
        if (a.state === 'walking') {
          this.setArmadilloCurled(a, true, a.curlDuration);
        } else {
          this.setArmadilloCurled(a, false, a.walkDuration);
        }
      }

      a.wobblePhase += dt * (a.state === 'walking' ? 9.5 : 4.2);

      if (a.state === 'walking') {
        a.sprite.x += a.dir * a.speed * dt;
        if (a.sprite.x >= a.maxX) {
          a.sprite.x = a.maxX;
          a.dir = -1;
        } else if (a.sprite.x <= a.minX) {
          a.sprite.x = a.minX;
          a.dir = 1;
        }
        a.sprite.setFlipX(a.dir < 0);
        const bob = Math.sin(a.wobblePhase);
        a.sprite.setScale(ARMADILLO_WALK_SCALE, ARMADILLO_WALK_SCALE * (1 + bob * 0.035));
        a.sprite.setAngle(bob * 2.2);
      } else {
        a.sprite.setAngle(Math.sin(a.wobblePhase) * 6);
        a.sprite.setScale(ARMADILLO_BALL_SCALE);
      }

      const aBody = a.sprite.body as Phaser.Physics.Arcade.Body;
      aBody.updateFromGameObject();
      aBody.prev.copy(aBody.position);
      aBody.prevFrame.copy(aBody.position);

      const barY = a.groundY - 48;
      a.hpBarBg.setPosition(a.sprite.x, barY);
      a.hpBarFill.setPosition(a.sprite.x - ENEMY_HP_BAR_W * 0.5, barY);
    }
  }

  private handleFlameHitArmadillo(flame: Phaser.Physics.Arcade.Sprite, a: ArmadilloRuntime): void {
    if (!flame.active || !a.sprite.active || this.celebrating) return;
    const af = this.findActiveFlame(flame);
    if (af?.dissipating) return;

    const ax = a.sprite.x;
    const ay = a.groundY - 22;
    const dmg = af?.damage ?? this.flameStats.damage;
    const powerScale = af?.powerScale ?? this.getFlamePowerScale(dmg);
    const dir = af?.dir ?? this.facingDir;

    if (af) this.destroyActiveFlame(af);
    else flame.destroy();

    // Invulnerable while curled into an armored ball
    if (a.state === 'curled') {
      this.audio.playSfx('sfx_click', 0.65, 1.65);
      this.spawnSparkleBurst(ax, ay, 8, [0xdce6f2, 0xfff5c0, 0xffffff]);
      this.spawnFloatingPopup(ax, ay - 22, this.t.popupArmor, '#d9e8ff');
      a.hitFlashTimer = 0.09;
      a.sprite.setTint(0xd8e8ff).setTintMode(Phaser.TintModes.FILL);
      return;
    }

    a.hp = Math.max(0, a.hp - dmg);
    a.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (a.hp / a.maxHp));

    if (a.hp > 0) {
      a.hitFlashTimer = 0.12;
      a.sprite.setTint(0xffd080).setTintMode(Phaser.TintModes.FILL);
      this.audio.playSfx('sfx_boss_hit', 0.54, 1.2);
      this.spawnFlameImpact(ax, ay, powerScale, false, dir);
      this.spawnFloatingPopup(ax, ay - 20, `-${dmg}`, '#ffdf78');
      // Defensively curls into a ball after taking a hit
      this.setArmadilloCurled(a, true, Math.max(1.8, a.curlDuration * 0.85));
      return;
    }

    a.sprite.destroy();
    a.hpBarBg.destroy();
    a.hpBarFill.destroy();
    this.armadillos = this.armadillos.filter((item) => item !== a);

    this.enemiesDefeated += 1;
    this.audio.playSfx('sfx_enemy_poof', 0.74);

    this.spawnFlameImpact(ax, ay, powerScale, true, dir);
    this.spawnSparkleBurst(ax, ay, 12, [0xffe066, 0xff9a3c, 0xffffff]);
    this.maybeSpawnEnemyDrop(ax, ay, ARMADILLO_COIN_VALUE);
    this.emitHudState();
  }

  private updateEchidnas(dt: number): void {
    for (const e of this.echidnas) {
      if (!e.sprite.active) continue;
      if (e.hitFlashTimer > 0) {
        e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
        if (e.hitFlashTimer === 0) {
          e.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }

      e.sprite.x += e.dir * e.speed * dt;
      if (e.sprite.x >= e.maxX) {
        e.sprite.x = e.maxX;
        e.dir = -1;
      } else if (e.sprite.x <= e.minX) {
        e.sprite.x = e.minX;
        e.dir = 1;
      }
      e.sprite.setFlipX(e.dir < 0);

      e.wobblePhase += dt * 8.5;
      const bob = Math.sin(e.wobblePhase);
      e.sprite.setScale(ECHIDNA_SCALE, ECHIDNA_SCALE * (1 + bob * 0.04));
      e.sprite.setAngle(bob * 2.5);

      const eBody = e.sprite.body as Phaser.Physics.Arcade.Body;
      eBody.updateFromGameObject();
      eBody.prev.copy(eBody.position);
      eBody.prevFrame.copy(eBody.position);

      const barY = e.groundY - 54;
      e.hpBarBg.setPosition(e.sprite.x, barY);
      e.hpBarFill.setPosition(e.sprite.x - ENEMY_HP_BAR_W * 0.5, barY);
    }
  }

  private handleFlameHitEchidna(flame: Phaser.Physics.Arcade.Sprite, e: EchidnaRuntime): void {
    if (!flame.active || !e.sprite.active || this.celebrating) return;
    const af = this.findActiveFlame(flame);
    if (af?.dissipating) return;

    const ex = e.sprite.x;
    const ey = e.groundY - 26;
    const dmg = af?.damage ?? this.flameStats.damage;
    const powerScale = af?.powerScale ?? this.getFlamePowerScale(dmg);
    const dir = af?.dir ?? this.facingDir;

    if (af) this.destroyActiveFlame(af);
    else flame.destroy();

    e.hp = Math.max(0, e.hp - dmg);
    e.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (e.hp / e.maxHp));

    if (e.hp > 0) {
      e.hitFlashTimer = 0.12;
      e.sprite.setTint(0xffd080).setTintMode(Phaser.TintModes.FILL);
      this.audio.playSfx('sfx_boss_hit', 0.54, 1.18);
      this.spawnFlameImpact(ex, ey, powerScale, false, dir);
      this.spawnFloatingPopup(ex, ey - 22, `-${dmg}`, '#ffdf78');
      return;
    }

    e.sprite.destroy();
    e.hpBarBg.destroy();
    e.hpBarFill.destroy();
    this.echidnas = this.echidnas.filter((item) => item !== e);

    this.enemiesDefeated += 1;
    this.audio.playSfx('sfx_enemy_poof', 0.78);
    this.audio.playSfx('sfx_bounce', 0.5, 1.45);

    this.spawnFlameImpact(ex, ey, powerScale, true, dir);
    this.spawnSparkleBurst(ex, ey, 16, [0xffe066, 0xff9a3c, 0xfff5dc]);
    this.spawnEchidnaNeedleBurst(ex, ey);
    this.maybeSpawnEnemyDrop(ex, ey, ECHIDNA_COIN_VALUE);
    this.emitHudState();
  }

  private spawnEchidnaNeedleBurst(x: number, y: number): void {
    if (!this.needleGroup) return;
    const levelGroup = this.levelGroup;
    for (let i = 0; i < ECHIDNA_NEEDLE_COUNT; i++) {
      const angleRad = (i * Math.PI * 2) / ECHIDNA_NEEDLE_COUNT;
      const vx = Math.cos(angleRad) * ECHIDNA_NEEDLE_SPEED;
      const vy = Math.sin(angleRad) * ECHIDNA_NEEDLE_SPEED;
      const needle = this.physics.add
        .image(x + Math.cos(angleRad) * 14, y + Math.sin(angleRad) * 14, 'echidna_needle')
        .setOrigin(0.5, 0.5)
        .setScale(0.13)
        .setRotation(angleRad)
        .setDepth(11.5);
      this.needleGroup.add(needle);
      levelGroup?.add(needle);

      const nBody = needle.body as Phaser.Physics.Arcade.Body;
      nBody.setAllowGravity(false);
      nBody.setVelocity(vx, vy);
      nBody.setCircle(48, 80, -16);
      nBody.updateFromGameObject();
      nBody.prev.copy(nBody.position);
      nBody.prevFrame.copy(nBody.position);

      this.echidnaNeedles.push({
        sprite: needle,
        age: 0,
        maxAge: ECHIDNA_NEEDLE_LIFETIME,
      });
    }
  }

  private destroyEchidnaNeedle(needle: Phaser.Physics.Arcade.Image): void {
    if (needle.active) needle.destroy();
    this.echidnaNeedles = this.echidnaNeedles.filter((item) => item.sprite !== needle);
  }

  private updateEchidnaNeedles(dt: number, worldWidth: number, worldHeight: number): void {
    for (let i = this.echidnaNeedles.length - 1; i >= 0; i--) {
      const n = this.echidnaNeedles[i];
      if (!n.sprite.active) {
        this.echidnaNeedles.splice(i, 1);
        continue;
      }
      n.age += dt;
      if (
        n.age >= n.maxAge ||
        n.sprite.x < -60 ||
        n.sprite.x > worldWidth + 60 ||
        n.sprite.y < -120 ||
        n.sprite.y > worldHeight + 120
      ) {
        n.sprite.destroy();
        this.echidnaNeedles.splice(i, 1);
      }
    }
  }

  private syncRetractableSpikeVisual(sp: RetractableSpikeRuntime): void {
    const tDown = sp.downDuration;
    const tWarn = tDown + SPIKE_WARN_SEC;
    const tUp = tWarn + sp.upDuration;
    const cycleLen = tUp + SPIKE_RETRACT_SEC;
    const t = ((sp.timer % cycleLen) + cycleLen) % cycleLen;

    let ext = 0;
    let shakeX = 0;
    if (t < tDown) {
      sp.phase = 'down';
      ext = 0;
    } else if (t < tWarn) {
      sp.phase = 'warning';
      const u = (t - tDown) / SPIKE_WARN_SEC;
      ext = 0.24 * Math.sin(u * Math.PI * 0.5);
      shakeX = Math.sin(u * Math.PI * 10) * 1.6;
    } else if (t < tUp) {
      sp.phase = 'up';
      const u = Math.min(1, (t - tWarn) / 0.12);
      ext = 0.24 + 0.76 * u;
    } else {
      sp.phase = 'retracting';
      const u = (t - tUp) / SPIKE_RETRACT_SEC;
      ext = Math.max(0, 1 - u);
    }

    sp.activeHurt = ext >= 0.48;
    const visibleH = Math.max(12, Math.round(128 * (0.12 + 0.88 * ext)));
    sp.sprite.setCrop(0, 0, 256, visibleH);
    sp.sprite.setPosition(sp.x + shakeX, sp.y + 4 + (128 - visibleH) * SPIKE_SCALE);
    if (sp.socket?.active) {
      if (sp.phase === 'warning') {
        sp.socket.setTint(0xffb49a);
      } else {
        sp.socket.clearTint();
      }
    }
  }

  private updateRetractableSpikes(dt: number): void {
    const pBody = this.player?.active
      ? (this.player.body as Phaser.Physics.Arcade.Body)
      : null;

    for (const sp of this.retractableSpikes) {
      if (!sp.sprite.active) continue;
      sp.timer += dt;
      this.syncRetractableSpikeVisual(sp);

      if (sp.activeHurt && pBody && !this.celebrating && this.respawnTimer <= 0) {
        const spikeLeft = sp.x - 32;
        const spikeRight = sp.x + 32;
        const spikeTop = sp.y - 30;
        const spikeBottom = sp.y + 2;
        if (
          pBody.right > spikeLeft &&
          pBody.left < spikeRight &&
          pBody.bottom > spikeTop &&
          pBody.top < spikeBottom
        ) {
          this.handlePlayerHurt(false);
        }
      }
    }
  }

  private updateSecretWalls(dt: number): void {
    if (this.secretWalls.length === 0 || !this.player?.active) return;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;

    for (const sw of this.secretWalls) {
      const overlaps =
        pBody.right > sw.x - 10 &&
        pBody.left < sw.x + sw.width + 10 &&
        pBody.bottom > sw.y - 6 &&
        pBody.top < sw.y + sw.height + 6;

      if (overlaps && !sw.revealed) {
        sw.revealed = true;
        this.audio.playSfx('sfx_gem', 0.56, 1.35);
        this.spawnSparkleBurst(
          sw.x + sw.width * 0.5,
          sw.y + sw.height * 0.5,
          14,
          [0xffe885, 0xa8f0c6, 0xffffff]
        );
        this.spawnFloatingPopup(
          sw.x + sw.width * 0.5,
          sw.y - 10,
          this.t.popupSecret,
          '#ffe885'
        );
      }

      const targetAlpha = overlaps ? 0.16 : sw.revealed ? 0.26 : 1.0;
      const lerpRate = Math.min(1, dt * 8.5);
      sw.currentAlpha = Phaser.Math.Linear(sw.currentAlpha, targetAlpha, lerpRate);
      for (const tile of sw.tiles) {
        if (tile.active) {
          tile.setAlpha(sw.currentAlpha);
        }
      }
    }
  }

  private maybeSpawnEnemyDrop(x: number, y: number, coinValue: number): void {
    const roll = Math.random();
    if (roll < HEART_DROP_CHANCE) {
      this.spawnHeartDrop(x, y);
    } else if (roll < HEART_DROP_CHANCE + COIN_DROP_CHANCE) {
      this.spawnCoinDrop(x, y, coinValue);
    }
  }

  private spawnHeartDrop(x: number, y: number): void {
    if (!this.heartDropGroup) return;
    const heart = this.physics.add
      .image(x, y - 6, 'hud_heart')
      .setOrigin(0.5, 0.5)
      .setScale(0.46)
      .setDepth(11);
    this.heartDropGroup.add(heart);

    const body = heart.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    body.setBounce(0.25, 0.35);
    body.setDragX(160);
    body.setVelocity(Phaser.Math.Between(-55, 55), -230);
    body.setCollideWorldBounds(false);
    body.setSize(52, 46);
    body.setOffset(6, 5);
    body.updateFromGameObject();
    body.prev.copy(body.position);
    body.prevFrame.copy(body.position);

    this.heartDrops.push({
      sprite: heart,
      age: 0,
      maxAge: DROP_LIFETIME,
    });
  }

  private spawnCoinDrop(x: number, y: number, value: number): void {
    if (!this.coinDropGroup) return;
    const coin = this.physics.add
      .image(x, y - 6, 'hud_coin')
      .setOrigin(0.5, 0.5)
      .setScale(0.46)
      .setDepth(11);
    coin.setData('coinValue', value);
    this.coinDropGroup.add(coin);

    const body = coin.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    body.setBounce(0.25, 0.35);
    body.setDragX(160);
    body.setVelocity(Phaser.Math.Between(-55, 55), -230);
    body.setCollideWorldBounds(false);
    body.setSize(52, 52);
    body.setOffset(5, 5);
    body.updateFromGameObject();
    body.prev.copy(body.position);
    body.prevFrame.copy(body.position);

    this.coinDrops.push({
      sprite: coin,
      value,
      age: 0,
      maxAge: DROP_LIFETIME,
    });
  }

  private updateHeartDrops(dt: number, worldHeight: number): void {
    for (let i = this.heartDrops.length - 1; i >= 0; i--) {
      const hd = this.heartDrops[i];
      if (!hd.sprite.active) {
        this.heartDrops.splice(i, 1);
        continue;
      }
      hd.age += dt;
      if (hd.sprite.y > worldHeight + 120 || hd.age >= hd.maxAge) {
        hd.sprite.destroy();
        this.heartDrops.splice(i, 1);
        continue;
      }
      if (hd.age >= DROP_BLINK_START) {
        hd.sprite.setAlpha(Math.sin(hd.age * 26) > 0 ? 1 : 0.22);
      } else {
        hd.sprite.setAlpha(1);
      }
    }
  }

  private updateCoinDrops(dt: number, worldHeight: number): void {
    for (let i = this.coinDrops.length - 1; i >= 0; i--) {
      const cd = this.coinDrops[i];
      if (!cd.sprite.active) {
        this.coinDrops.splice(i, 1);
        continue;
      }
      cd.age += dt;
      if (cd.sprite.y > worldHeight + 120 || cd.age >= cd.maxAge) {
        cd.sprite.destroy();
        this.coinDrops.splice(i, 1);
        continue;
      }
      if (cd.age >= DROP_BLINK_START) {
        cd.sprite.setAlpha(Math.sin(cd.age * 26) > 0 ? 1 : 0.22);
      } else {
        cd.sprite.setAlpha(1);
      }
    }
  }

  private handleHeartDropPickup(heart: Phaser.Physics.Arcade.Image): void {
    if (!heart.active || this.celebrating || this.respawnTimer > 0) return;
    if (this.lives >= this.maxLives) return;

    const hx = heart.x;
    const hy = heart.y;
    heart.destroy();
    this.heartDrops = this.heartDrops.filter((item) => item.sprite !== heart);

    this.lives = Math.min(this.maxLives, this.lives + 1);
    this.audio.playSfx('sfx_gem', 0.68, 1.15);
    this.spawnSparkleBurst(hx, hy, 14, [0xff4f70, 0xffd1dc, 0xffffff]);
    this.spawnFloatingPopup(hx, hy - 16, '+1 ♥', '#ff8fa3');
    this.emitHudState();
  }

  private handleCoinDropPickup(coin: Phaser.Physics.Arcade.Image): void {
    if (!coin.active || this.celebrating || this.respawnTimer > 0) return;

    const cx = coin.x;
    const cy = coin.y;
    const value = Math.max(1, Number(coin.getData('coinValue')) || 1);
    coin.destroy();
    this.coinDrops = this.coinDrops.filter((item) => item.sprite !== coin);

    const cam = this.cameras.main;
    const { width: vw, height: vh, dpr } = getLogicalSize(this);
    const screenX = Phaser.Math.Clamp(((cx - cam.worldView.x) * cam.zoom + cam.x) / dpr, 20, vw - 20);
    const screenY = Phaser.Math.Clamp(((cy - cam.worldView.y) * cam.zoom + cam.y) / dpr, 20, vh - 20);

    this.saveData.coins += value;
    persistSaveData(this.saveData);
    this.audio.playSfx('sfx_gem', 0.68, 1.28);
    this.spawnSparkleBurst(cx, cy, 14, [0xffe066, 0xfff8dc, 0xffb347]);
    this.spawnFloatingPopup(cx, cy - 16, `+${value}`, '#ffe675');
    gameBus.emit('hud:coin-fly', screenX, screenY, value);
    this.emitHudState();
  }

  private spawnFlameBurst(x: number, y: number, count: number): void {
    const emitter = this.add.particles(x, y, 'ember_px', {
      speed: { min: 35, max: 175 },
      angle: { min: 0, max: 360 },
      gravityY: -60,
      scale: { start: 1.05, end: 0 },
      alpha: { start: 0.95, end: 0 },
      lifespan: { min: 220, max: 440 },
      tint: [0xfff49c, 0xff9224, 0xff3d1f],
      emitting: false,
    });
    emitter.setDepth(18);
    emitter.explode(count);
    this.time.delayedCall(500, () => emitter.destroy());
  }

  private updateMovingPlatforms(dt: number): void {
    const prevActiveMp = this.activeMovingPlatform;
    const canCollidePlayer = Boolean(
      this.player?.active && this.respawnTimer <= 0 && !this.celebrating
    );
    const pBody = canCollidePlayer
      ? (this.player.body as Phaser.Physics.Arcade.Body)
      : null;

    for (const mp of this.movingPlatforms) {
      const mpBody = mp.sprite.body as Phaser.Physics.Arcade.Body;
      const prevMpLeft = mpBody.left;
      const prevMpRight = mpBody.right;
      const prevMpTop = mpBody.top;

      const dx = mp.endX - mp.startX;
      const dy = mp.endY - mp.startY;
      const dist = Math.hypot(dx, dy) || 1;
      mp.prevX = mp.sprite.x;
      mp.prevY = mp.sprite.y;

      mp.progress += (mp.dir * mp.speed * dt) / dist;
      if (mp.progress >= 1) {
        mp.progress = 1;
        mp.dir = -1;
      } else if (mp.progress <= 0) {
        mp.progress = 0;
        mp.dir = 1;
      }

      const easeT = 0.5 - 0.5 * Math.cos(mp.progress * Math.PI);
      const nx = mp.startX + dx * easeT;
      const ny = mp.startY + dy * easeT;
      mp.sprite.setPosition(nx, ny);
      mpBody.updateFromGameObject();
      mpBody.prev.copy(mpBody.position);
      mpBody.prevFrame.copy(mpBody.position);

      mp.deltaX = nx - mp.prevX;
      mp.deltaY = ny - mp.prevY;

      if (!pBody) continue;

      if (prevActiveMp === mp) {
        const wasOverX = pBody.right > prevMpLeft - 4 && pBody.left < prevMpRight + 4;
        const nearTop =
          pBody.bottom >= prevMpTop - 8 &&
          pBody.bottom <= Math.max(prevMpTop, mpBody.top) + 18;
        if (pBody.velocity.y >= -5 && wasOverX && nearTop) {
          this.shiftPlayer(mp.deltaX, mpBody.top - pBody.bottom);
          pBody.setVelocityY(0);
          pBody.blocked.down = true;
          pBody.blocked.none = false;
          pBody.touching.down = true;
          pBody.touching.none = false;
          this.activeMovingPlatform = mp;
        } else {
          this.activeMovingPlatform = null;
        }
      } else if (this.activeMovingPlatform === null) {
        // Swept one-way AABB check from player's previous bottom to current bottom
        const mpVy = dt > 0 ? mp.deltaY / dt : 0;
        const minLandVy = mp.deltaY < 0 ? mpVy - 25 : -10;
        const pVert = pBody.bottom - this.playerPrevBottom;
        const mpVert = mpBody.top - prevMpTop;
        const relVert = pVert - mpVert;
        const movingDownRelative = pBody.velocity.y >= minLandVy && relVert >= -0.5;
        const wasAbove = this.playerPrevBottom <= prevMpTop + 8;
        const nowAtOrBelow = pBody.bottom >= mpBody.top - 1.5;

        if (movingDownRelative && wasAbove && nowAtOrBelow) {
          const t =
            relVert > 1e-4
              ? Phaser.Math.Clamp((prevMpTop - this.playerPrevBottom) / relVert, 0, 1)
              : 1;
          const pLeftAtT = Phaser.Math.Linear(this.playerPrevLeft, pBody.left, t);
          const pRightAtT = Phaser.Math.Linear(this.playerPrevRight, pBody.right, t);
          const mpLeftAtT = Phaser.Math.Linear(prevMpLeft, mpBody.left, t);
          const mpRightAtT = Phaser.Math.Linear(prevMpRight, mpBody.right, t);

          if (pRightAtT > mpLeftAtT - 4 && pLeftAtT < mpRightAtT + 4) {
            const carryDx = (1 - t) * mp.deltaX;
            this.shiftPlayer(carryDx, mpBody.top - pBody.bottom);
            pBody.setVelocityY(0);
            pBody.blocked.down = true;
            pBody.blocked.none = false;
            pBody.touching.down = true;
            pBody.touching.none = false;
            this.activeMovingPlatform = mp;
          }
        }
      }
    }
  }

  private updateRockDroppers(dt: number): void {
    const cam = this.cameras.main;
    const viewW = cam.worldView.width > 0 ? cam.worldView.width : cam.width;
    const viewH = cam.worldView.height > 0 ? cam.worldView.height : cam.height;
    for (const rd of this.rockDroppers) {
      const inActiveRange =
        Math.abs(rd.x - this.player.x) < 900 &&
        Math.abs(rd.warnY - this.player.y) < 750;
      if (!inActiveRange) {
        rd.warningActive = false;
        rd.warnIcon.setAlpha(0);
        rd.warnLine.setAlpha(0);
        rd.timerSec = Math.max(1.15, Math.min(rd.timerSec, 1.45));
        continue;
      }

      rd.timerSec -= dt;

      if (rd.timerSec <= 1.05 && rd.timerSec > 0) {
        if (!rd.warningActive) {
          rd.warningActive = true;
          const nearPlayer =
            Math.abs(rd.x - this.player.x) < viewW * 0.75 &&
            Math.abs(rd.warnY - this.player.y) < viewH * 0.75;
          if (nearPlayer) {
            this.audio.playSfx('sfx_rock_warn', 0.42);
          }
        }
        const blink = 0.5 + 0.5 * Math.sin(rd.timerSec * 24);
        rd.warnIcon.setAlpha(0.55 + 0.45 * blink);
        rd.warnIcon.setScale((1.0 + 0.16 * blink) * 0.25);
        rd.warnLine.setAlpha(0.18 + 0.18 * blink);
      } else if (rd.timerSec <= 0) {
        rd.timerSec = rd.intervalSec;
        rd.warningActive = false;
        rd.warnIcon.setAlpha(0);
        rd.warnLine.setAlpha(0);
        this.spawnFallingRock(rd.x, rd.spawnY, rd.fallSpeed);
      } else {
        rd.warnIcon.setAlpha(0);
        rd.warnLine.setAlpha(0);
      }
    }
  }

  private spawnFallingRock(x: number, y: number, fallSpeed: number): void {
    const rock = this.physics.add.image(x, y, 'falling_rock').setScale(0.19).setDepth(11);
    this.rockGroup?.add(rock);
    const body = rock.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setVelocityY(fallSpeed);
    body.setAngularVelocity(Phaser.Math.Between(-90, 90));
    body.setCircle(95, 33, 33);
    body.updateFromGameObject();
    body.prev.copy(body.position);
    body.prevFrame.copy(body.position);
  }

  private shatterRock(rock: Phaser.Physics.Arcade.Image): void {
    if (!rock.active) return;
    const rx = rock.x;
    const ry = rock.y;
    rock.destroy();
    this.spawnDustBurst(rx, ry, 7);
  }

  private handleMushroomBounce(m: MushroomRuntime): void {
    if (m.cooldown > 0 || this.celebrating) return;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    if (pBody.velocity.y < -120) return;

    m.cooldown = 0.22;
    pBody.setVelocityY(m.bounceVy);
    this.coyoteTimer = 0;
    this.jumpHeld = false;
    this.activeMovingPlatform = null;

    this.audio.playSfx('sfx_bounce', 0.72);
    this.spawnSparkleBurst(m.sprite.x, m.sprite.y - 26, 12, [0xffa3b1, 0xfff3b0, 0xffffff]);

    this.tweens.add({
      targets: m.sprite,
      scaleX: 0.34,
      scaleY: 0.17,
      duration: 85,
      yoyo: true,
      ease: 'Back.easeOut',
    });

    this.landAnimTimer = 0;
    this.runStopping = false;
    this.player.anims.timeScale = 1;
    this.player.play('dragon_boy_jump_rise', true);
    this.applyDragonScale();
    this.syncDragonBody();
  }

  private handleStarPickup(star: Phaser.Physics.Arcade.Sprite): void {
    if (!star.active || this.celebrating) return;
    const sx = star.x;
    const sy = star.y;
    const starIdx = (star.getData('starIndex') as number) ?? 0;
    star.destroy();

    const levelNum = this.levelIndex + 1;
    const epProg = this.getEpisodeProgress();
    const prevMask = epProg.levelStarMasks[String(levelNum)] ?? 0;
    const mergedMask = (prevMask | this.runStarMask | (1 << starIdx)) & 0b111;
    this.runStarMask = mergedMask;
    this.starsCollected = countStarMaskBits(mergedMask);

    this.audio.playSfx('sfx_gem', 0.65);
    this.spawnSparkleBurst(sx, sy, 14, [0xffe066, 0xfff8dc, 0xa8f0c6]);
    this.emitHudState();
  }

  private handleKeyPickup(): void {
    if (this.hasKey || !this.keySprite?.active || this.celebrating) return;
    const kx = this.keySprite.x;
    const ky = this.keySprite.y;
    this.keySprite.destroy();
    this.keySprite = undefined;

    const cam = this.cameras.main;
    const { width: vw, height: vh, dpr } = getLogicalSize(this);
    const screenX = Phaser.Math.Clamp(((kx - cam.worldView.x) * cam.zoom + cam.x) / dpr, 20, vw - 20);
    const screenY = Phaser.Math.Clamp(((ky - cam.worldView.y) * cam.zoom + cam.y) / dpr, 20, vh - 20);

    this.hasKey = true;
    this.audio.playSfx('sfx_gem', 0.7);

    this.spawnSparkleBurst(kx, ky, 16, [0xffd740, 0xfff8dc, 0xffffff]);
    gameBus.emit('hud:toast', this.t.toastKeyFound, '#ffe875');
    gameBus.emit('hud:key-fly', screenX, screenY);
    this.emitHudState();
  }

  private handleDoorTouch(): void {
    if (this.celebrating) return;
    if (!this.hasKey) {
      if (this.doorSprite && !this.doorSprite.getData('lockedHintCooldown')) {
        this.doorSprite.setData('lockedHintCooldown', true);
        const msg = this.boss && this.boss.hp > 0 ? this.t.popupDefeatBoss : this.t.popupNeedKey;
        const toastMsg =
          this.boss && this.boss.hp > 0 ? this.t.toastDefeatBoss : this.t.toastNeedKey;
        this.spawnFloatingPopup(this.doorSprite.x, this.doorSprite.y - 95, msg, '#ffd1b3');
        gameBus.emit('hud:toast', toastMsg, '#ffd1b3');
        this.time.delayedCall(1400, () => {
          if (this.doorSprite?.active) {
            this.doorSprite.setData('lockedHintCooldown', false);
          }
        });
      }
      return;
    }

    // Polished Door Opening & Exit Sequence (NO camera zoom, NO camera shake, proportional character scale)
    this.celebrating = true;
    this.hasKey = false;
    this.emitHudState();
    const buildId = this.levelBuildId;
    const stillValid = () => this.scene.isActive('GameScene') && this.levelBuildId === buildId;
    const level = this.getCurrentLevel();
    const doorX = level.doorPos.x;
    const doorY = level.doorPos.y;
    const lockY = doorY + DOOR_GROUND_SINK - DOOR_LOCK_Y_OFFSET;

    this.invulnTimer = 0;
    this.flameAnimTimer = 0;
    this.pendingFlameShot = false;
    this.landAnimTimer = 0;
    this.runStopping = false;

    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    pBody.setVelocity(0, 0);
    pBody.setAllowGravity(false);

    const spawnUnlockRing = (rx: number, ry: number, startScale: number, endScale: number) => {
      const ring = this.add
        .image(rx, ry, 'unlock_ring_px')
        .setOrigin(0.5, 0.5)
        .setScale(startScale * 0.5)
        .setAlpha(0.95)
        .setDepth(13);
      this.tweens.add({
        targets: ring,
        scale: endScale * 0.5,
        alpha: 0,
        duration: 340,
        ease: 'Cubic.easeOut',
        onComplete: () => ring.destroy(),
      });
    };

    const setDoorLeafTint = (t: number) => {
      const r = Math.round(Phaser.Math.Linear(255, 156, t));
      const g = Math.round(Phaser.Math.Linear(255, 102, t));
      const b = Math.round(Phaser.Math.Linear(255, 61, t));
      const col = (r << 16) | (g << 8) | b;
      this.doorLeafLeft?.setTint(col);
      this.doorLeafRight?.setTint(col);
    };

    // Step 1: Walk smoothly up in front of the doorway (clearly in front of the arch)
    const fromRight = this.player.x > doorX + 8;
    const approachDir: 1 | -1 = fromRight ? -1 : 1;
    const approachX = doorX - approachDir * 30;

    this.facingDir = approachDir;
    this.player.setAlpha(1);
    this.player.clearTint();
    this.player.setFlipX(approachDir > 0);
    this.player.setAngle(0);
    this.player.setDepth(10.9);
    this.player.play('dragon_boy_run_loop', true);
    this.player.anims.timeScale = 0.88;
    this.applyDragonScale();
    this.syncDragonBody();

    this.tweens.add({
      targets: this.player,
      x: approachX,
      y: doorY,
      duration: 240,
      ease: 'Sine.easeOut',
      onComplete: () => {
        if (!stillValid()) return;

        // Step 2: Raise and insert the golden key into the lock with a soft halo
        this.player.stop();
        this.player.anims.timeScale = 1;
        this.player.setTexture('dragon_boy_idle');
        this.applyDragonScale();

        const keyStartX = approachX + approachDir * 12;
        const keyStartY = doorY - 26;
        this.doorExitHalo?.destroy();
        this.doorExitHalo = this.add
          .image(keyStartX, keyStartY, 'door_threshold_aura')
          .setOrigin(0.5, 0.5)
          .setScale(0.22)
          .setAlpha(0.75)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(11.8);
        this.doorExitProp?.destroy();
        this.doorExitProp = this.add
          .image(keyStartX, keyStartY, 'hud_key_gold')
          .setOrigin(0.5, 0.5)
          .setScale(0.56)
          .setAngle(approachDir * -32)
          .setDepth(12);

        this.tweens.add({
          targets: this.doorExitHalo,
          x: doorX,
          y: lockY,
          scale: 0.28,
          duration: 210,
          ease: 'Quad.easeOut',
        });
        this.tweens.add({
          targets: this.doorExitProp,
          x: doorX,
          y: lockY,
          angle: 0,
          duration: 210,
          ease: 'Quad.easeOut',
          onComplete: () => {
            if (!stillValid() || !this.doorExitProp?.active) return;

            // Turn the key in the keyhole
            this.audio.playSfx('sfx_key', 0.82, 1.15);
            this.tweens.add({
              targets: this.doorExitProp,
              angle: 90,
              duration: 180,
              ease: 'Sine.easeInOut',
              onComplete: () => {
                if (!stillValid()) return;
                spawnUnlockRing(doorX, lockY, 0.25, 1.35);
                this.spawnSparkleBurst(doorX, lockY, 26, [0xffd740, 0xfff9c4, 0xffffff]);

                if (this.doorLock?.active) {
                  this.tweens.add({
                    targets: this.doorLock,
                    y: lockY - 5,
                    duration: 80,
                    ease: 'Quad.easeOut',
                    onComplete: () => {
                      if (!stillValid() || !this.doorLock?.active) return;
                      this.tweens.add({
                        targets: this.doorLock,
                        y: lockY + 12,
                        alpha: 0,
                        duration: 160,
                        ease: 'Quad.easeIn',
                        onComplete: () => {
                          this.doorLock?.setVisible(false);
                        },
                      });
                    },
                  });
                }
                if (this.doorExitProp?.active) {
                  this.tweens.add({
                    targets: this.doorExitProp,
                    alpha: 0,
                    scale: 0.17,
                    duration: 160,
                    onComplete: () => {
                      this.doorExitProp?.destroy();
                      this.doorExitProp = undefined;
                    },
                  });
                }
                if (this.doorExitHalo?.active) {
                  this.tweens.add({
                    targets: this.doorExitHalo,
                    alpha: 0,
                    scale: 0.4,
                    duration: 180,
                    onComplete: () => {
                      this.doorExitHalo?.destroy();
                      this.doorExitHalo = undefined;
                    },
                  });
                }

                // Step 3: Swing both wooden door wings inward, revealing the warm glowing portal
                this.time.delayedCall(130, () => {
                  if (!stillValid()) return;
                  this.audio.playSfx('sfx_door', 0.82);
                  this.player.setTexture('dragon_boy_happy');
                  this.applyDragonScale();

                  if (this.doorGlow?.active) {
                    this.doorGlow.setVisible(true).setAlpha(0);
                    this.tweens.add({
                      targets: this.doorGlow,
                      alpha: 1,
                      duration: 340,
                      ease: 'Sine.easeOut',
                    });
                  }
                  if (this.doorAura?.active) {
                    this.doorAura.setVisible(true).setAlpha(0);
                    this.tweens.add({
                      targets: this.doorAura,
                      alpha: 0.85,
                      duration: 380,
                      ease: 'Sine.easeOut',
                    });
                  }

                  const beginWalkIn = () => {
                    if (!stillValid()) return;

                    // Rising golden portal motes inside the open doorway
                    const portalEmitter = this.add.particles(doorX, doorY - 12, 'sparkle_px', {
                      x: { min: -16, max: 16 },
                      y: { min: -44, max: 0 },
                      speedY: { min: -48, max: -22 },
                      speedX: { min: -8, max: 8 },
                      scale: { start: 0.38, end: 0.03 },
                      alpha: { start: 0.9, end: 0 },
                      tint: [0xfff9c4, 0xffd740, 0xffffff],
                      lifespan: 520,
                      emitting: false,
                    });
                    portalEmitter.setDepth(9.8);
                    portalEmitter.explode(14);
                    this.time.delayedCall(600, () => portalEmitter.destroy());

                    // Step 4a: Walk in front (depth 10.9) to the doorway center so the arch pillar never clips the face
                    this.player.setDepth(10.9);
                    this.player.play('dragon_boy_run_loop', true);
                    this.player.anims.timeScale = 0.88;
                    this.applyDragonScale();

                    this.tweens.add({
                      targets: this.player,
                      x: doorX - approachDir * 3,
                      y: doorY,
                      duration: 190,
                      ease: 'Sine.easeInOut',
                      onComplete: () => {
                        if (!stillValid()) return;

                        // Step 4b: Step smoothly into the glowing doorway (behind arch & closing doors)
                        this.player.stop();
                        this.player.anims.timeScale = 1;
                        this.player.setTexture('dragon_boy_happy');
                        this.applyDragonScale();
                        const baseScale = this.player.scaleX;

                        this.doorGlow?.setDepth(5.5);
                        this.doorAura?.setDepth(5.6);
                        this.player.setDepth(9.5);
                        this.doorLeafLeft?.setDepth(10.6);
                        this.doorLeafRight?.setDepth(10.6);
                        this.doorSprite?.setDepth(10.8);

                        const startX = this.player.x;
                        const entryState = { t: 0 };
                        this.tweens.add({
                          targets: entryState,
                          t: 1,
                          duration: 420,
                          ease: 'Sine.easeInOut',
                          onUpdate: () => {
                            if (!stillValid() || !this.player?.active) return;
                            const u = entryState.t;
                            const stepArc = Math.sin(u * Math.PI) * 3.5;
                            this.player.x = Phaser.Math.Linear(startX, doorX, u);
                            this.player.y = Phaser.Math.Linear(doorY, doorY - 6, u) - stepArc;
                            const propScale = baseScale * Phaser.Math.Linear(1, 0.72, u);
                            this.player.setScale(propScale, propScale);

                            const alphaU = Phaser.Math.Clamp((u - 0.18) / 0.82, 0, 1);
                            this.player.setAlpha(1 - alphaU * alphaU);

                            const warmG = Math.round(Phaser.Math.Linear(255, 240, u));
                            const warmB = Math.round(Phaser.Math.Linear(255, 168, u));
                            this.player.setTint((255 << 16) | (warmG << 8) | warmB);
                          },
                          onComplete: () => {
                            if (!stillValid()) return;
                            this.player.setVisible(false);
                            this.player.clearTint();

                            // Step 5: Swing both wooden doors smoothly shut behind Drakosha
                            const finishClosedDoor = () => {
                              if (!stillValid()) return;
                              this.audio.playSfx('sfx_click', 0.55, 0.92);
                              spawnUnlockRing(doorX, doorY - 40, 0.35, 1.55);
                              this.spawnSparkleBurst(doorX, doorY - 40, 26, [0xffd740, 0xfff9c4, 0xa8f0c6, 0xffffff]);

                              if (this.doorGlow?.active) {
                                this.tweens.add({
                                  targets: this.doorGlow,
                                  alpha: 0,
                                  duration: 200,
                                  onComplete: () => this.doorGlow?.setVisible(false),
                                });
                              }
                              if (this.doorAura?.active) {
                                this.tweens.add({
                                  targets: this.doorAura,
                                  alpha: 0,
                                  duration: 200,
                                  onComplete: () => this.doorAura?.setVisible(false),
                                });
                              }

                              // Step 6: Transition to level clear (including Boss Level Complete on Level 15)
                              this.time.delayedCall(250, () => {
                                if (!stillValid()) return;
                                this.completeCurrentLevel();
                                this.setScreen('level_clear');
                              });
                            };

                            if (this.doorLeafLeft?.active && this.doorLeafRight?.active) {
                              const closeState = { t: 1 };
                              this.tweens.add({
                                targets: closeState,
                                t: 0,
                                duration: 320,
                                ease: 'Cubic.easeOut',
                                onUpdate: () => {
                                  if (!stillValid()) return;
                                  const s = DOOR_SCALE * Phaser.Math.Linear(1, 0.13, closeState.t);
                                  this.doorLeafLeft?.setScale(s, DOOR_SCALE);
                                  this.doorLeafRight?.setScale(s, DOOR_SCALE);
                                  setDoorLeafTint(closeState.t);
                                },
                                onComplete: () => {
                                  this.doorLeafLeft?.clearTint();
                                  this.doorLeafRight?.clearTint();
                                  finishClosedDoor();
                                },
                              });
                            } else {
                              finishClosedDoor();
                            }
                          },
                        });
                      },
                    });
                  };

                  if (this.doorLeafLeft?.active && this.doorLeafRight?.active) {
                    const openState = { t: 0 };
                    this.tweens.add({
                      targets: openState,
                      t: 1,
                      duration: 360,
                      ease: 'Cubic.easeInOut',
                      onUpdate: () => {
                        if (!stillValid()) return;
                        const s = DOOR_SCALE * Phaser.Math.Linear(1, 0.13, openState.t);
                        this.doorLeafLeft?.setScale(s, DOOR_SCALE);
                        this.doorLeafRight?.setScale(s, DOOR_SCALE);
                        setDoorLeafTint(openState.t);
                      },
                      onComplete: beginWalkIn,
                    });
                  } else {
                    beginWalkIn();
                  }
                });
              },
            });
          },
        });
      },
    });
  }

  private handlePlayerHurt(fellOff = false): void {
    if (this.celebrating || this.respawnTimer > 0) return;
    if (!fellOff && this.invulnTimer > 0) return;

    this.lives -= 1;
    if (this.isClimbingRope) {
      this.isClimbingRope = false;
      this.activeRope = null;
      this.ropeReleaseCooldown = 0.25;
      const pBody = this.player?.body as Phaser.Physics.Arcade.Body | undefined;
      pBody?.setAllowGravity(true);
    }
    this.audio.playSfx('sfx_hurt', 0.72);
    this.cameras.main.shake(160, 0.008);

    // Phaser 4 fill tint flash
    this.player.setTint(0xff6b6b).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(150, () => {
      if (this.player?.active) {
        this.player.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    });

    this.emitHudState();

    if (this.lives <= 0) {
      this.lives = 0;
      this.lastLevelFailPose = drawNextLevelFailPose(this.saveData);
      this.levelFailRunId += 1;
      persistSaveData(this.saveData);
      this.setScreen('gameover');
      return;
    }

    if (fellOff) {
      // Fall off bottom -> respawn at last activated checkpoint, or level start
      const level = this.getCurrentLevel();
      const target = this.activeCheckpoint ?? level.spawn;
      this.respawnTimer = 0.25;
      this.invulnTimer = 1.6;
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      pBody.reset(target.x, target.y - 4);
      pBody.prevFrame.copy(pBody.position);
      this.activeMovingPlatform = null;
      this.recordPlayerPrevBounds();
      this.spawnSparkleBurst(target.x, target.y - 24, 14, [0xa8f0c6, 0xffffff]);
      gameBus.emit(
        'hud:toast',
        this.activeCheckpoint ? this.t.toastRespawnCheckpoint : this.t.toastRespawnStart,
        '#ffb4a2'
      );
    } else {
      // Hit by enemy/hazard -> lose 1 heart and keep playing right here with invuln frames
      this.invulnTimer = 1.6;
      const pBody = this.player.body as Phaser.Physics.Arcade.Body;
      if (pBody.velocity.y > -180) {
        pBody.setVelocityY(-240);
      }
      this.spawnFloatingPopup(this.player.x, this.player.y - 54, '-1 ♥', '#ff8080');
    }
  }

  private spawnSparkleBurst(x: number, y: number, count: number, tints: number[]): void {
    const emitter = this.add.particles(x, y, 'sparkle_px', {
      speed: { min: 55, max: 210 },
      angle: { min: 0, max: 360 },
      gravityY: 220,
      scale: { start: 0.58, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 450, max: 850 },
      tint: tints,
      emitting: false,
    });
    emitter.setDepth(20);
    emitter.explode(count);
    this.time.delayedCall(950, () => emitter.destroy());
  }

  private spawnConfettiBurst(x: number, y: number, count: number): void {
    const emitter = this.add.particles(x, y, 'confetti_px', {
      speed: { min: 65, max: 195 },
      angle: { min: 205, max: 335 },
      gravityY: 260,
      scale: { start: 0.52, end: 0.16 },
      rotate: { min: -260, max: 260 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 650, max: 1150 },
      tint: [0xffd740, 0xef5a47, 0xfff3c4, 0x8ef2b8, 0xffa73b],
      emitting: false,
    });
    emitter.setDepth(21);
    emitter.explode(count);
    this.time.delayedCall(1250, () => emitter.destroy());
  }

  private spawnDustBurst(x: number, y: number, count: number): void {
    const emitter = this.add.particles(x, y, 'dust_px', {
      speed: { min: 25, max: 95 },
      angle: { min: 195, max: 345 },
      gravityY: 90,
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.75, end: 0 },
      lifespan: 360,
      emitting: false,
    });
    emitter.setDepth(15);
    emitter.explode(count);
    this.time.delayedCall(420, () => emitter.destroy());
  }

  private spawnFloatingPopup(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '16px',
        color,
        stroke: '#2c1e14',
        strokeThickness: 3,
        padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(25);
    this.tweens.add({
      targets: label,
      y: y - 34,
      alpha: 0,
      duration: 950,
      ease: 'Quad.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private updateParallaxScroll(): void {
    const cam = this.cameras.main;
    if (this.bgImage && this.bgImage.visible) {
      const level = this.getCurrentLevel();
      const { width: vw, height: vh } = getLogicalSize(this);
      const zoom = Math.max(0.5, this.baseZoom);
      const visW = vw / zoom;
      const visH = vh / zoom;
      const maxScrollX = Math.max(1, level.worldWidth - visW);
      const maxScrollY = Math.max(1, level.worldHeight - visH);
      const progX = Phaser.Math.Clamp(cam.worldView.x / maxScrollX, 0, 1);
      const progY = Phaser.Math.Clamp(cam.worldView.y / maxScrollY, 0, 1);
      const offsetX = Phaser.Math.Clamp((0.5 - progX) * 2 * this.bgAvailX, -this.bgAvailX, this.bgAvailX);
      const offsetY = Phaser.Math.Clamp((0.5 - progY) * 2 * this.bgAvailY, -this.bgAvailY, this.bgAvailY);
      this.bgImage.setPosition(cam.width * 0.5 + offsetX, cam.height * 0.5 + offsetY);
    }
    if (this.bgSky && this.bgSky.visible) {
      this.bgSky.tilePositionX = cam.worldView.x * 0.14;
    }
    if (this.bgMid && this.bgMid.visible) {
      this.bgMid.tilePositionX = cam.worldView.x * 0.32;
    }
  }

  private emitHudState(): void {
    const level = this.getCurrentLevel();
    const lang = this.saveData.language;
    const epProg = this.getEpisodeProgress();
    const episodeStars = getEpisodeCollectedStars(epProg);
    const episodeStarsTotal = LEVELS.length * 3;
    const episodeChestOpened = Boolean(epProg.chestOpened);
    const shouldPlayChestOpen =
      this.screen === 'selector' &&
      this.pendingChestOpenEpisode === this.episodeIndex &&
      episodeStars >= episodeStarsTotal &&
      !episodeChestOpened;
    const payload: HudState = {
      screen: this.screen,
      language: lang,
      coins: this.saveData.coins,
      lives: this.lives,
      maxLives: this.maxLives,
      episodeIndex: this.episodeIndex,
      episodeCount: EPISODE_COUNT,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      levelName: getLevelName(level.id, lang, this.episodeIndex + 1),
      hasKey: this.hasKey,
      starsCollected: this.starsCollected,
      starsTotal: this.starsTotal,
      totalCollectedStars: this.getTotalCollectedStars(),
      episodeStars,
      episodeStarsTotal,
      episodeChestOpened,
      shouldPlayChestOpen,
      orbsUnlockedCheat: Boolean(this.saveData.orbsUnlockedCheat),
      dungeonPuzzles: Math.max(0, Math.floor(this.saveData.dungeonPuzzles ?? 0)),
      dungeonPuzzleCompleted: Boolean(this.saveData.dungeonPuzzleCompleted),
      dungeonDoorOpened: Boolean(this.saveData.dungeonDoorOpened),
      dungeonSwordClaimed: Boolean(this.saveData.dungeonSwordClaimed),
      muted: this.audio?.isMuted() ?? false,
      musicVolume: this.audio?.getMusicVolume() ?? this.saveData.musicVolume ?? 0.15,
      sfxVolume: this.audio?.getSfxVolume() ?? this.saveData.sfxVolume ?? 0.15,
      unlockedLevel: epProg.unlockedLevel,
      completedLevels: [...epProg.completedLevels],
      levelStars: { ...epProg.levelStars },
      levelStarMasks: { ...epProg.levelStarMasks },
      flameCooldown: this.flameCooldown,
      flameCooldownMax: this.flameStats.cooldown,
      flameUpgrades: { ...this.getFlameUpgrades() },
      bossName: level.boss ? getEpisodeDef(this.episodeIndex).bossName[lang] : undefined,
      bossHp: this.boss ? this.boss.hp : 0,
      bossMaxHp: level.boss?.maxHp ?? 0,
      checkpointsActivated: this.checkpoints.filter((c) => c.activated).length,
      checkpointsTotal: this.checkpoints.length,
      levelClearPrevStars: this.lastLevelClearPrevStars,
      levelClearTotalStars: this.lastLevelClearTotalStars,
      levelClearPose: this.lastLevelClearPose,
      bossDefeatPose: this.lastBossDefeatPose,
      levelClearRunId: this.levelClearRunId,
      levelFailPose: this.lastLevelFailPose,
      levelFailRunId: this.levelFailRunId,
      isCustomLevel: this.isCustomLevel,
    };
    gameBus.emit('hud:update', payload);
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state() {
        const body = scene.player?.body as Phaser.Physics.Arcade.Body | undefined;
        const bossRemaining = scene.boss && scene.boss.hp > 0 ? 1 : 0;
        const epProg = scene.getEpisodeProgress();
        return {
          screen: scene.screen === 'level_clear' ? 'playing' : scene.screen,
          rawScreen: scene.screen,
          language: scene.saveData.language,
          coins: scene.saveData.coins,
          lives: scene.lives,
          maxLives: scene.maxLives,
          episode: scene.episodeIndex + 1,
          episodeCount: EPISODE_COUNT,
          level: scene.levelIndex + 1,
          unlockedLevel: epProg.unlockedLevel,
          hasKey: scene.hasKey,
          starsCollected: scene.starsCollected,
          starsTotal: scene.starsTotal,
          totalCollectedStars: scene.getTotalCollectedStars(),
          episodeStars: getEpisodeCollectedStars(epProg),
          episodeStarsTotal: LEVELS.length * 3,
          episodeChestOpened: Boolean(epProg.chestOpened),
          orbsUnlockedCheat: Boolean(scene.saveData.orbsUnlockedCheat),
          dungeonPuzzles: Math.max(0, Math.floor(scene.saveData.dungeonPuzzles ?? 0)),
          dungeonPuzzleCompleted: Boolean(scene.saveData.dungeonPuzzleCompleted),
          dungeonDoorOpened: Boolean(scene.saveData.dungeonDoorOpened),
          dungeonSwordClaimed: Boolean(scene.saveData.dungeonSwordClaimed),
          musicVolume: scene.audio?.getMusicVolume() ?? scene.saveData.musicVolume ?? 0.15,
          sfxVolume: scene.audio?.getSfxVolume() ?? scene.saveData.sfxVolume ?? 0.15,
          levelStars: { ...epProg.levelStars },
          levelStarMasks: { ...epProg.levelStarMasks },
          levelClearPose: scene.lastLevelClearPose,
          levelCompletePoseBag: [...(scene.saveData.levelCompletePoseBag ?? [])],
          bossDefeatPose: scene.lastBossDefeatPose,
          bossDefeatPoseBag: [...(scene.saveData.bossDefeatPoseBag ?? [])],
          levelClearPrevStars: scene.lastLevelClearPrevStars,
          levelClearTotalStars: scene.lastLevelClearTotalStars,
          levelFailPose: scene.lastLevelFailPose,
          levelFailPoseBag: [...(scene.saveData.levelFailPoseBag ?? [])],
          flameStats: { ...scene.flameStats },
          flameUpgrades: { ...scene.getFlameUpgrades() },
          flameCooldown: Number(scene.flameCooldown.toFixed(2)),
          activeFlamesCount: scene.activeFlames.length,
          heartDropsActive: scene.heartDrops.filter((h) => h.sprite.active).length,
          coinDropsActive: scene.coinDrops.filter((c) => c.sprite.active).length,
          enemiesDefeated: scene.enemiesDefeated,
          enemiesRemaining:
            scene.hedgehogs.filter((h) => h.sprite.active).length +
            scene.bats.filter((b) => b.sprite.active).length +
            scene.armadillos.filter((a) => a.sprite.active).length +
            scene.echidnas.filter((e) => e.sprite.active).length +
            bossRemaining,
          armadillosCount: scene.armadillos.filter((a) => a.sprite.active).length,
          echidnasCount: scene.echidnas.filter((e) => e.sprite.active).length,
          activeNeedlesCount: scene.echidnaNeedles.filter((n) => n.sprite.active).length,
          retractableSpikesCount: scene.retractableSpikes.filter((s) => s.sprite.active).length,
          revealedSecretsCount: scene.secretWalls.filter((sw) => sw.revealed).length,
          bossHp: scene.boss?.hp ?? 0,
          bossMaxHp: scene.getCurrentLevel().boss?.maxHp ?? 0,
          bossEngaged: Boolean(scene.boss?.engaged),
          startPlatformDisappeared: scene.startPlatformDisappeared,
          bossState: scene.boss?.state ?? null,
          bossX: scene.boss ? Math.round(scene.boss.sprite.x) : null,
          bossY: scene.boss ? Math.round(scene.boss.sprite.y) : null,
          bgmTrack: scene.audio?.getCurrentBgmKey() ?? null,
          keyX: scene.keySprite?.active ? Math.round(scene.keySprite.x) : null,
          keyY: scene.keySprite?.active ? Math.round(scene.keySprite.y) : null,
          ridingMovingPlatform: Boolean(scene.activeMovingPlatform),
          renderDpr: getRenderDpr(),
          cameraZoom: Number((scene.cameras.main.zoom / getRenderDpr()).toFixed(3)),
          playerSamePlatformTimer: Number(scene.playerSamePlatformTimer.toFixed(2)),
          checkpointsActivated: scene.checkpoints.filter((c) => c.activated).length,
          player: {
            x: Math.round(scene.player?.x ?? 0),
            y: Math.round(scene.player?.y ?? 0),
            vx: Math.round(body?.velocity.x ?? 0),
            vy: Math.round(body?.velocity.y ?? 0),
            onGround: Boolean(body?.blocked.down || body?.touching.down || scene.activeMovingPlatform),
            facingRight: scene.facingDir > 0,
            anim: scene.player?.anims.isPlaying ? scene.player.anims.currentAnim?.key ?? null : null,
            texture: scene.player?.texture?.key ?? null,
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = 1 / 60;
        for (let i = 0; i < steps; i++) {
          if (scene.screen === 'playing') {
            scene.physics.world.bodies.forEach((b) => {
              if (b.enable) {
                b.resetFlags();
                if (b.gameObject) b.updateFromGameObject();
                if (b.moves) {
                  b.prev.copy(b.position);
                  b.prevFrame.copy(b.position);
                }
              }
            });
            scene.physics.world.step(dt);
            scene.stepSimulation(dt);
            scene.physics.world.postUpdate();
          }
        }
      },
      pause() {
        if (scene.screen === 'playing') scene.setScreen('paused');
      },
      resume() {
        if (scene.screen === 'paused' || scene.screen === 'level_settings') scene.setScreen('playing');
      },
      restart() {
        scene.startNewRun();
      },
      loadLevel(idx: number) {
        const clamped = Phaser.Math.Clamp(idx, 0, LEVELS.length - 1);
        scene.selectLevel(clamped);
      },
      selectEpisode(epIdx: number) {
        const next = Phaser.Math.Clamp(Math.floor(epIdx), 0, EPISODE_COUNT - 1);
        scene.episodeIndex = next;
        scene.saveData.currentEpisode = next;
        persistSaveData(scene.saveData);
        scene.emitHudState();
      },
      openSelector() {
        scene.openSelector();
      },
      openEditor() {
        scene.openEditor();
      },
      openSettings() {
        scene.openSettings();
      },
      openLevelSettings() {
        if (scene.screen === 'playing' || scene.screen === 'paused') {
          scene.setScreen('level_settings');
        }
      },
      openStories() {
        scene.openStories();
      },
      openDungeon() {
        scene.openDungeon();
      },
      openCharacter() {
        scene.openCharacter();
      },
      unlockAllOrbs() {
        scene.unlockAllOrbs();
      },
      setDungeonPuzzles(count: number) {
        scene.saveData.dungeonPuzzles = Math.max(0, Math.floor(count));
        persistSaveData(scene.saveData);
        scene.emitHudState();
      },
      openDungeonPuzzleBoard() {
        scene.openDungeon(true);
      },
      completeDungeonPuzzle() {
        scene.saveData.dungeonPuzzleCompleted = true;
        persistSaveData(scene.saveData);
        scene.emitHudState();
      },
      setDungeonStage(stage: string) {
        if (scene.screen !== 'dungeon') {
          scene.openDungeon();
        }
        if (stage === 'locked') {
          scene.saveData.dungeonPuzzles = 0;
          scene.saveData.dungeonPuzzleCompleted = false;
          scene.saveData.dungeonDoorOpened = false;
          scene.saveData.dungeonSwordClaimed = false;
        } else if (stage === 'ready') {
          scene.saveData.dungeonPuzzles = 40;
          scene.saveData.dungeonPuzzleCompleted = false;
          scene.saveData.dungeonDoorOpened = false;
          scene.saveData.dungeonSwordClaimed = false;
        } else if (stage === 'assembling') {
          scene.saveData.dungeonPuzzles = 40;
          scene.saveData.dungeonPuzzleCompleted = false;
          scene.saveData.dungeonDoorOpened = false;
          scene.saveData.dungeonSwordClaimed = false;
        } else if (stage === 'assembled') {
          scene.saveData.dungeonPuzzles = 40;
          scene.saveData.dungeonPuzzleCompleted = true;
          scene.saveData.dungeonDoorOpened = false;
          scene.saveData.dungeonSwordClaimed = false;
        } else if (
          stage === 'corridor' ||
          stage === 'chamber' ||
          stage === 'comic' ||
          stage === 'comic1' ||
          stage === 'comic2' ||
          stage === 'comic3' ||
          stage === 'comic4'
        ) {
          scene.saveData.dungeonPuzzles = 40;
          scene.saveData.dungeonPuzzleCompleted = true;
          scene.saveData.dungeonDoorOpened = true;
          scene.saveData.dungeonSwordClaimed = false;
        } else if (stage === 'claimed' || stage === 'closed') {
          scene.saveData.dungeonPuzzles = 40;
          scene.saveData.dungeonPuzzleCompleted = true;
          scene.saveData.dungeonDoorOpened = true;
          scene.saveData.dungeonSwordClaimed = true;
        }
        persistSaveData(scene.saveData);
        scene.emitHudState();
        gameBus.emit('hud:dungeon-set-stage', stage);
      },
      buyFlameUpgrade(id: FlameUpgradeId) {
        return scene.buyFlameUpgrade(id);
      },
      setFlameStats(partial: Partial<FlameStats>) {
        if (typeof partial.speed === 'number' && Number.isFinite(partial.speed)) {
          scene.flameStats.speed = Math.max(40, partial.speed);
        }
        if (typeof partial.range === 'number' && Number.isFinite(partial.range)) {
          scene.flameStats.range = Math.max(36, partial.range);
        }
        if (typeof partial.cooldown === 'number' && Number.isFinite(partial.cooldown)) {
          scene.flameStats.cooldown = Math.max(0.12, partial.cooldown);
        }
        if (typeof partial.damage === 'number' && Number.isFinite(partial.damage)) {
          scene.flameStats.damage = Math.max(1, partial.damage);
        }
        scene.emitHudState();
        return { ...scene.flameStats };
      },
      triggerLevelComplete(prevStars?: number, totalStars?: number) {
        if (typeof prevStars === 'number') {
          const p = Phaser.Math.Clamp(Math.floor(prevStars), 0, 3);
          scene.levelStartStarMask = (1 << p) - 1;
        }
        if (typeof totalStars === 'number') {
          const t = Phaser.Math.Clamp(Math.floor(totalStars), 0, 3);
          scene.runStarMask = (1 << t) - 1;
          scene.starsCollected = t;
        }
        scene.completeCurrentLevel();
        scene.setScreen('level_clear');
      },
      triggerLevelFail() {
        scene.lives = 0;
        scene.lastLevelFailPose = drawNextLevelFailPose(scene.saveData);
        scene.levelFailRunId += 1;
        persistSaveData(scene.saveData);
        scene.setScreen('gameover');
      },
    };
  }
}
