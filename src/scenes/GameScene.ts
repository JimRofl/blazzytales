import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { gameBus } from '../events';
import { countStarMaskBits, getLevelName, getTranslations, type Translations } from '../i18n';
import { LEVELS, type LevelDef, type PointDef } from '../levels';
import { DEFAULT_SAVE, persistSaveData, registerAutoSave, setTouchControls } from '../platform';
import { resetTouchInput, touchInputState } from '../touchInput';
import type { FlameStats, HudState, SaveData, ScreenState } from '../types';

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
const FLAME_BONUS_POINTS = 150;
const HEDGEHOG_MAX_HP = 1;
const BAT_MAX_HP = 2;
const ENEMY_HP_BAR_W = 34;
const ENEMY_HP_BAR_H = 4;
const HEART_DROP_CHANCE = 0.25;
const HEART_DROP_LIFETIME = 10.0;
const HEART_DROP_BLINK_START = 8.0;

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

interface HeartDropRuntime {
  sprite: Phaser.Physics.Arcade.Image;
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
  pole: Phaser.GameObjects.Image;
  flag: Phaser.GameObjects.Image;
  zone: Phaser.GameObjects.Zone;
  activated: boolean;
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

export class GameScene extends Phaser.Scene {
  private saveData: SaveData = {
    ...DEFAULT_SAVE,
    completedLevels: [],
    levelStars: {},
    levelStarMasks: {},
  };
  private audio!: AudioManager;
  private unsubscribeAutoSave?: () => void;

  // State
  private screen: ScreenState = 'title';
  private levelIndex = 0;
  private levelBuildId = 0;
  private score = 0;
  private levelStartScore = 0;
  private lives = DEFAULT_MAX_LIVES;
  private maxLives = DEFAULT_MAX_LIVES;
  private flameStats: FlameStats = { ...DEFAULT_FLAME_STATS };
  private hasKey = false;
  private starsCollected = 0;
  private starsTotal = 0;
  private runStarMask = 0;
  private enemiesDefeated = 0;
  private celebrating = false;
  private invulnTimer = 0;
  private respawnTimer = 0;
  private levelBonus = 0;
  private baseZoom = 1.65;
  private zoomPulseActive = false;
  private activeCheckpoint: PointDef | null = null;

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
  private flameAnimTimer = 0;
  private pendingFlameShot = false;
  private pendingFlameDelay = 0;
  private flameMouthEmberTimer = 0;
  private airborneAnimGrace = 0;
  private animTime = 0;
  private idleBlinkTimer = 2.6;
  private idleBlinkActive = 0;
  private runStepDustTimer = 0;
  private landAnimTimer = 0;
  private runStopping = false;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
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
  private startPlatformImgs: Phaser.GameObjects.Image[] = [];
  private startPlatformCollider?: Phaser.GameObjects.Zone;
  private startPlatformBounds?: { minX: number; maxX: number; y: number };
  private startPlatformDisappeared = false;
  private movingPlatforms: MovingPlatformRuntime[] = [];
  private mushrooms: MushroomRuntime[] = [];
  private hedgehogs: HedgehogRuntime[] = [];
  private bats: BatRuntime[] = [];
  private checkpoints: CheckpointRuntime[] = [];
  private boss?: BossRuntime;
  private rockDroppers: RockDropperRuntime[] = [];
  private rockGroup?: Phaser.Physics.Arcade.Group;
  private starGroup?: Phaser.Physics.Arcade.Group;
  private flameGroup?: Phaser.Physics.Arcade.Group;
  private heartDropGroup?: Phaser.Physics.Arcade.Group;
  private heartDrops: HeartDropRuntime[] = [];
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

  // Resize & event handlers
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  private get t(): Translations {
    return getTranslations(this.saveData.language);
  }

  private syncDocumentLanguage(): void {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = this.saveData.language;
      document.title = this.t.gameTitle;
    }
  }

  public init(data?: { save?: SaveData }): void {
    if (data?.save) {
      this.saveData = {
        ...DEFAULT_SAVE,
        ...data.save,
        completedLevels: [...(data.save.completedLevels ?? [])],
        levelStars: { ...(data.save.levelStars ?? {}) },
        levelStarMasks: { ...(data.save.levelStarMasks ?? {}) },
        language: data.save.language === 'ru' ? 'ru' : 'en',
      };
    }
    this.syncDocumentLanguage();
    this.screen = 'title';
    this.levelIndex = 0;
    this.score = 0;
    this.levelStartScore = 0;
    this.maxLives = DEFAULT_MAX_LIVES;
    this.lives = this.maxLives;
    this.flameStats = { ...DEFAULT_FLAME_STATS };
    this.hasKey = false;
    this.starsCollected = 0;
    this.starsTotal = 0;
    this.runStarMask = 0;
    this.enemiesDefeated = 0;
    this.celebrating = false;
    this.invulnTimer = 0;
    this.respawnTimer = 0;
    this.activeCheckpoint = null;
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
    this.pendingFlameShot = false;
    this.pendingFlameDelay = 0;
    this.flameMouthEmberTimer = 0;
    this.airborneAnimGrace = 0;
    this.animTime = 0;
    this.idleBlinkTimer = 2.6;
    this.idleBlinkActive = 0;
    this.runStepDustTimer = 0;
    this.landAnimTimer = 0;
    this.runStopping = false;

    this.bgImage = undefined;
    this.bgSky = undefined;
    this.bgMid = undefined;
    this.bgOverlay = undefined;
    this.bgAvailX = 0;
    this.bgAvailY = 0;
    this.levelGroup = undefined;
    this.platformGroup = undefined;
    this.startPlatformImgs = [];
    this.startPlatformCollider = undefined;
    this.startPlatformBounds = undefined;
    this.startPlatformDisappeared = false;
    this.rockGroup = undefined;
    this.starGroup = undefined;
    this.flameGroup = undefined;
    this.heartDropGroup = undefined;
    this.heartDrops = [];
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
    this.boss = undefined;
    this.movingPlatforms = [];
    this.mushrooms = [];
    this.hedgehogs = [];
    this.bats = [];
    this.checkpoints = [];
    this.rockDroppers = [];
    this.player = undefined as unknown as Phaser.Physics.Arcade.Sprite;
  }

  public create(): void {
    this.audio = new AudioManager(this, this.saveData.muted);
    this.physics.world.gravity.y = GRAVITY_Y;

    this.createParallaxBackground();
    this.levelGroup = this.add.group();

    this.setupInputs();
    this.bindUiEvents();
    this.buildLevel(0);
    this.updateCameraLayout();

    // Ambient floating forest fireflies/pollen
    this.ambientEmitter = this.add.particles(0, 0, 'sparkle_px', {
      x: { min: 0, max: 2300 },
      y: { min: 100, max: 1450 },
      lifespan: 4200,
      speedY: { min: -18, max: -6 },
      speedX: { min: -12, max: 12 },
      scale: { start: 0.45, end: 0.05 },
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

    this.registerWindowHandle();
    setTouchControls('menu');
    this.syncBgmForScreen();
    this.input.on('pointerdown', () => this.audio?.unlockAndStartBgm());
    this.input.keyboard?.on('keydown', () => this.audio?.unlockAndStartBgm());
    this.emitHudState();
  }

  private handleShutdown(): void {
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
    this.startPlatformImgs = [];
    this.startPlatformCollider = undefined;
    this.startPlatformBounds = undefined;
    this.rockGroup = undefined;
    this.starGroup = undefined;
    this.flameGroup = undefined;
    this.heartDropGroup = undefined;
    this.heartDrops = [];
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
    this.checkpoints = [];
    this.rockDroppers = [];
  }

  private createParallaxBackground(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.bgImage = this.add.image(w * 0.5, h * 0.5, 'bg_forest_green').setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(-20);
    this.bgSky = this.add.tileSprite(0, 0, w, h, 'forest_sky').setOrigin(0, 0).setScrollFactor(0).setDepth(-20).setVisible(false);
    this.bgMid = this.add.tileSprite(0, 0, w, h, 'forest_mid').setOrigin(0, 0).setScrollFactor(0).setDepth(-10).setVisible(false);
    this.bgOverlay = this.add.rectangle(w * 0.5, h * 0.5, w, h, 0x000000, 0).setScrollFactor(0).setDepth(-5).setVisible(false);
    this.layoutParallax();
  }

  private applyLevelBackground(level: LevelDef): void {
    const bg = level.background;
    if (bg.type === 'image') {
      if (this.bgImage) {
        this.bgImage.setTexture(bg.key);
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
    const zoom = Math.max(0.5, this.baseZoom);
    const visW = this.scale.width / zoom;
    const visH = this.scale.height / zoom;

    if (this.bgOverlay) {
      this.bgOverlay.setPosition(cam.width * 0.5, cam.height * 0.5);
      this.bgOverlay.setSize(visW + 60, visH + 60);
    }

    if (this.bgImage && this.bgImage.visible) {
      const texW = this.bgImage.width || 1376;
      const texH = this.bgImage.height || 768;
      const coverScale = Math.max(visW / texW, visH / texH) * 1.14;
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
  }

  private setupInputs(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.cursors = kb.createCursorKeys();
    this.keys = {
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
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
    if (levelIndex + 1 > this.saveData.unlockedLevel) {
      return;
    }
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.selectLevel(levelIndex);
  };

  private onUiNextLevel = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    this.advanceToNextLevel();
  };

  private onUiRestartGame = (): void => {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.55);
    if (this.screen === 'gameover' || this.screen === 'paused') {
      this.restartCurrentLevel();
    } else if (this.screen === 'victory') {
      this.selectLevel(0);
    } else {
      this.startNewRun();
    }
  };

  private onUiResume = (): void => {
    if (this.screen === 'paused') {
      this.audio.playSfx('sfx_click', 0.5);
      this.setScreen('playing');
    }
  };

  private onUiTogglePause = (): void => {
    this.togglePause();
  };

  private onUiToggleMute = (): void => {
    this.toggleMute();
  };

  private onUiUnlockAudio = (): void => {
    this.audio?.unlockAndStartBgm();
  };

  private onUiFireFlame = (): void => {
    if (this.screen === 'playing' && !this.celebrating && this.respawnTimer <= 0 && this.flameCooldown <= 0) {
      this.audio?.unlockAndStartBgm();
      this.fireFlame();
    }
  };

  private bindUiEvents(): void {
    gameBus.on('ui:start', this.onUiStart);
    gameBus.on('ui:open-selector', this.onUiOpenSelector);
    gameBus.on('ui:open-settings', this.onUiOpenSettings);
    gameBus.on('ui:back-to-title', this.onUiBackToTitle);
    gameBus.on('ui:exit-to-selector', this.onUiExitToSelector);
    gameBus.on('ui:select-level', this.onUiSelectLevel);
    gameBus.on('ui:next-level', this.onUiNextLevel);
    gameBus.on('ui:restart-game', this.onUiRestartGame);
    gameBus.on('ui:resume', this.onUiResume);
    gameBus.on('ui:toggle-pause', this.onUiTogglePause);
    gameBus.on('ui:toggle-mute', this.onUiToggleMute);
    gameBus.on('ui:reset-progress', this.onUiResetProgress);
    gameBus.on('ui:unlock-all-levels', this.onUiUnlockAllLevels);
    gameBus.on('ui:toggle-language', this.onUiToggleLanguage);
    gameBus.on('ui:unlock-audio', this.onUiUnlockAudio);
    gameBus.on('ui:fire-flame', this.onUiFireFlame);
  }

  private unbindUiEvents(): void {
    gameBus.off('ui:start', this.onUiStart);
    gameBus.off('ui:open-selector', this.onUiOpenSelector);
    gameBus.off('ui:open-settings', this.onUiOpenSettings);
    gameBus.off('ui:back-to-title', this.onUiBackToTitle);
    gameBus.off('ui:exit-to-selector', this.onUiExitToSelector);
    gameBus.off('ui:select-level', this.onUiSelectLevel);
    gameBus.off('ui:next-level', this.onUiNextLevel);
    gameBus.off('ui:restart-game', this.onUiRestartGame);
    gameBus.off('ui:resume', this.onUiResume);
    gameBus.off('ui:toggle-pause', this.onUiTogglePause);
    gameBus.off('ui:toggle-mute', this.onUiToggleMute);
    gameBus.off('ui:reset-progress', this.onUiResetProgress);
    gameBus.off('ui:unlock-all-levels', this.onUiUnlockAllLevels);
    gameBus.off('ui:toggle-language', this.onUiToggleLanguage);
    gameBus.off('ui:unlock-audio', this.onUiUnlockAudio);
    gameBus.off('ui:fire-flame', this.onUiFireFlame);
  }

  private handleMenuConfirm(): void {
    if (this.screen === 'title') {
      this.onUiOpenSelector();
    } else if (this.screen === 'level_clear') {
      this.onUiNextLevel();
    } else if (this.screen === 'gameover' || this.screen === 'victory') {
      this.onUiRestartGame();
    } else if (this.screen === 'paused') {
      this.onUiResume();
    }
  }

  private syncBgmForScreen(): void {
    if (!this.audio) return;
    if (this.screen === 'title' || this.screen === 'selector' || this.screen === 'settings') {
      this.audio.setBgmTrack('bgm_menu', 0.34);
      return;
    }
    const level = LEVELS[this.levelIndex] ?? LEVELS[0];
    if (level.boss && this.boss?.engaged) {
      this.audio.setBgmTrack('bgm_boss', 0.42);
    } else {
      this.audio.setBgmTrack('bgm_forest', 0.34);
    }
  }

  private setScreen(next: ScreenState): void {
    this.screen = next;
    if (this.startHintText?.active) {
      this.startHintText.setVisible(next === 'playing');
    }
    if (next === 'playing') {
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
      this.audio.playSfx('sfx_click', 0.45);
      this.setScreen('paused');
    } else if (this.screen === 'paused') {
      this.audio.playSfx('sfx_click', 0.45);
      this.setScreen('playing');
    }
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.saveData.muted = muted;
    persistSaveData(this.saveData);
    this.emitHudState();
  }

  private openSelector(): void {
    this.setScreen('selector');
  }

  private openSettings(): void {
    this.setScreen('settings');
  }

  private resetProgress(): void {
    this.saveData = {
      ...DEFAULT_SAVE,
      completedLevels: [],
      levelStars: {},
      levelStarMasks: {},
      muted: this.saveData.muted,
      language: this.saveData.language,
    };
    this.score = 0;
    this.levelStartScore = 0;
    this.starsCollected = 0;
    this.runStarMask = 0;
    persistSaveData(this.saveData);
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.toastProgressReset, '#ffb4a2');
  }

  private unlockAllLevels(): void {
    this.saveData.unlockedLevel = LEVELS.length;
    this.saveData.bestLevel = LEVELS.length;
    persistSaveData(this.saveData);
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.toastAllUnlocked, '#a8ffbe');
  }

  private toggleLanguage(): void {
    this.saveData.language = this.saveData.language === 'en' ? 'ru' : 'en';
    this.syncDocumentLanguage();
    persistSaveData(this.saveData);
    if (this.startHintText?.active) {
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      this.startHintText.setText(level.boss ? this.t.hintBoss : this.t.hintLevel1);
    }
    this.emitHudState();
    gameBus.emit('hud:toast', this.t.toastLanguageChanged, '#ffe885');
  }

  private exitToSelector(): void {
    // Discard current level run state (previously persisted stars stay saved) and return to selector
    this.score = 0;
    this.levelStartScore = 0;
    this.lives = this.maxLives;
    this.hasKey = false;
    this.starsCollected = 0;
    this.runStarMask = 0;
    this.enemiesDefeated = 0;
    this.celebrating = false;
    this.activeCheckpoint = null;
    this.buildLevel(0);
    this.setScreen('selector');
  }

  private startNewRun(): void {
    this.selectLevel(0);
  }

  private selectLevel(idx: number): void {
    const clamped = Phaser.Math.Clamp(idx, 0, LEVELS.length - 1);
    this.score = 0;
    this.levelStartScore = 0;
    this.lives = this.maxLives;
    this.enemiesDefeated = 0;
    this.levelIndex = clamped;
    this.buildLevel(clamped);
    this.setScreen('playing');
  }

  private restartCurrentLevel(): void {
    this.score = this.levelStartScore;
    this.lives = this.maxLives;
    this.buildLevel(this.levelIndex);
    this.setScreen('playing');
  }

  private completeCurrentLevel(): void {
    const levelNum = this.levelIndex + 1;
    if (!this.saveData.completedLevels.includes(levelNum)) {
      this.saveData.completedLevels = [...this.saveData.completedLevels, levelNum].sort((a, b) => a - b);
    }
    const key = String(levelNum);
    const prevMask = this.saveData.levelStarMasks[key] ?? 0;
    const mergedMask = (prevMask | this.runStarMask) & 0b111;
    this.runStarMask = mergedMask;
    this.starsCollected = countStarMaskBits(mergedMask);
    this.saveData.levelStarMasks = {
      ...this.saveData.levelStarMasks,
      [key]: mergedMask,
    };
    this.saveData.levelStars = {
      ...this.saveData.levelStars,
      [key]: this.starsCollected,
    };
    if (levelNum < LEVELS.length) {
      this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, levelNum + 1);
      this.saveData.bestLevel = Math.max(this.saveData.bestLevel, levelNum + 1);
    }
    persistSaveData(this.saveData);
  }

  private advanceToNextLevel(): void {
    const nextIdx = this.levelIndex + 1;
    if (nextIdx >= LEVELS.length) {
      this.setScreen('victory');
      return;
    }
    this.levelIndex = nextIdx;
    this.levelStartScore = this.score;
    this.lives = this.maxLives;
    this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, this.levelIndex + 1);
    this.saveData.bestLevel = Math.max(this.saveData.bestLevel, this.levelIndex + 1);
    persistSaveData(this.saveData);
    this.buildLevel(this.levelIndex);
    this.setScreen('playing');
  }

  private clearLevelObjects(): void {
    this.movingPlatforms = [];
    this.mushrooms = [];
    this.hedgehogs = [];
    this.bats = [];
    this.checkpoints = [];
    this.rockDroppers = [];
    this.heartDrops = [];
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

    if (this.platformGroup?.children) this.platformGroup.clear(true, true);
    if (this.rockGroup?.children) this.rockGroup.clear(true, true);
    if (this.starGroup?.children) this.starGroup.clear(true, true);
    if (this.flameGroup?.children) this.flameGroup.clear(true, true);
    if (this.heartDropGroup?.children) this.heartDropGroup.clear(true, true);
    if (this.levelGroup?.children) this.levelGroup.clear(true, true);
  }

  private buildLevel(idx: number): void {
    this.levelBuildId += 1;
    this.clearLevelObjects();
    const level: LevelDef = LEVELS[idx] ?? LEVELS[0];

    this.hasKey = false;
    const savedStarMask = (this.saveData.levelStarMasks[String(level.id)] ?? 0) & 0b111;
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
    this.flameAnimTimer = 0;
    this.pendingFlameShot = false;
    this.pendingFlameDelay = 0;
    this.flameMouthEmberTimer = 0;
    this.airborneAnimGrace = 0;
    this.idleBlinkTimer = 2.6;
    this.idleBlinkActive = 0;
    this.runStepDustTimer = 0;
    this.landAnimTimer = 0;
    this.runStopping = false;
    this.playerPlatformId = null;
    this.playerSamePlatformTimer = 0;

    // Sync BGM track for the active screen (menu screens keep bgm_menu; Level 9 starts with bgm_forest until arena entry)
    this.syncBgmForScreen();

    this.physics.world.setBounds(0, -160, level.worldWidth, level.worldHeight + 360);
    this.cameras.main.setBounds(0, 0, level.worldWidth, level.worldHeight);
    if (this.ambientEmitter) {
      this.ambientEmitter.setConfig({
        x: { min: 0, max: level.worldWidth },
        y: { min: 100, max: level.worldHeight - 80 },
      });
    }
    this.updateCameraLayout();
    this.applyLevelBackground(level);

    const levelGroup = this.levelGroup ?? (this.levelGroup = this.add.group());
    const platformGroup = this.physics.add.staticGroup();
    const rockGroup = this.physics.add.group({ allowGravity: true, immovable: false });
    const starGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    const flameGroup = this.physics.add.group({ allowGravity: false, immovable: false });
    const heartDropGroup = this.physics.add.group({ allowGravity: true, immovable: false });
    this.platformGroup = platformGroup;
    this.rockGroup = rockGroup;
    this.starGroup = starGroup;
    this.flameGroup = flameGroup;
    this.heartDropGroup = heartDropGroup;

    // 1. Floating Earth Platforms (one-way pass-through from below)
    for (const plat of level.platforms) {
      const blockSpan = 118;
      const totalWidth = plat.blocks * blockSpan + 6;
      const startX = plat.x - (plat.blocks - 1) * blockSpan * 0.5;
      const blockImgs: Phaser.GameObjects.Image[] = [];
      for (let i = 0; i < plat.blocks; i++) {
        const bx = startX + i * blockSpan;
        const img = this.add.image(bx, plat.y - 8, 'earth_block').setOrigin(0.5, 0).setScale(0.25).setDepth(5);
        levelGroup.add(img);
        blockImgs.push(img);
      }

      const collider = this.add.zone(plat.x, plat.y + 18, totalWidth - 8, 36);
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

    // 3. Bouncy Mushroom Pads
    for (const m of level.mushrooms) {
      const sprite = this.physics.add.image(m.x, m.y, 'mushroom_pad').setOrigin(0.5, 1).setScale(0.27).setDepth(7);
      const body = sprite.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      body.setSize(190, 110);
      body.setOffset(33, 24);
      body.updateFromGameObject();
      levelGroup.add(sprite);

      this.mushrooms.push({
        sprite,
        bounceVy: m.bounceVy ?? -830,
        cooldown: 0,
      });
    }

    // 4. Checkpoint Flags
    for (const cp of level.checkpoints) {
      const pole = this.add.image(cp.x, cp.y, 'checkpoint_pole').setOrigin(0.5, 1).setScale(0.32).setDepth(6);
      const flag = this.add
        .image(cp.x + 2, cp.y - 22, 'checkpoint_flag')
        .setOrigin(0.05, 0.5)
        .setScale(0.085, 0.12)
        .setAlpha(0.78)
        .setTint(0xb8b8b8)
        .setDepth(7);
      const zone = this.add.zone(cp.x, cp.y - 40, 44, 84);
      this.physics.add.existing(zone, true);
      levelGroup.add(pole);
      levelGroup.add(flag);
      levelGroup.add(zone);

      this.checkpoints.push({
        x: cp.x,
        y: cp.y,
        pole,
        flag,
        zone,
        activated: false,
      });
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

    // 7. Star-Berry Collectibles (persistent per-star tracking)
    level.stars.forEach((s, starIdx) => {
      const alreadyCollected = Boolean(savedStarMask & (1 << starIdx));
      if (alreadyCollected) {
        const ghost = this.add
          .image(s.x, s.y, 'berry_gem')
          .setOrigin(0.5, 0.5)
          .setScale(0.14)
          .setAlpha(0.28)
          .setTint(0xb8c8b8)
          .setDepth(7.5);
        levelGroup.add(ghost);
        return;
      }
      const star = this.physics.add
        .sprite(s.x, s.y, 'berry_gem_anim', 0)
        .setOrigin(0.5, 0.5)
        .setScale(0.15)
        .setDepth(8);
      starGroup.add(star);
      star.setData('starIndex', starIdx);
      const sBody = star.body as Phaser.Physics.Arcade.Body;
      sBody.setAllowGravity(false);
      sBody.setImmovable(true);
      sBody.setSize(220, 220);
      sBody.setOffset(146, 146);
      sBody.updateFromGameObject();
      star.play('star_float');
      this.tweens.add({
        targets: star,
        y: s.y - 6,
        duration: 850 + Math.random() * 250,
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
        .setScale(1.1)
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

    // 12. Controls hint on Level 1 safe starting platform, or Boss hint on Level 9
    if (idx === 0) {
      this.startHintText = this.add
        .text(level.spawn.x + 50, level.spawn.y + 62, this.t.hintLevel1, {
          fontFamily: "'Tovari Sans', sans-serif",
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
          fontFamily: "'Tovari Sans', sans-serif",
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
    this.physics.add.collider(heartDropGroup, platformGroup);
    for (const mp of this.movingPlatforms) {
      this.physics.add.collider(heartDropGroup, mp.sprite);
    }
    this.physics.add.overlap(this.player, heartDropGroup, (_p, heartObj) => {
      this.handleHeartDropPickup(heartObj as Phaser.Physics.Arcade.Image);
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
    if (stationary) {
      this.keySprite = this.physics.add
        .sprite(x, y, 'golden_key')
        .setOrigin(0.5, 0.5)
        .setScale(0.21)
        .setDepth(8);
      const keyBody = this.keySprite.body as Phaser.Physics.Arcade.Body;
      keyBody.setAllowGravity(false);
      keyBody.setImmovable(true);
      keyBody.moves = false;
      keyBody.setSize(90, 210);
      keyBody.setOffset(19, 23);
      keyBody.updateFromGameObject();
      keyBody.prev.copy(keyBody.position);
      keyBody.prevFrame.copy(keyBody.position);
    } else {
      this.keySprite = this.physics.add
        .sprite(x, y, 'golden_key_anim', 0)
        .setOrigin(0.5, 0.5)
        .setScale(0.21)
        .setDepth(8);
      const keyBody = this.keySprite.body as Phaser.Physics.Arcade.Body;
      keyBody.setAllowGravity(false);
      keyBody.setImmovable(true);
      keyBody.moves = false;
      keyBody.setSize(150, 250);
      keyBody.setOffset(181, 131);
      keyBody.updateFromGameObject();
      keyBody.prev.copy(keyBody.position);
      keyBody.prevFrame.copy(keyBody.position);
      this.keySprite.play('key_float');
      this.tweens.add({
        targets: this.keySprite,
        y: y - 8,
        duration: 950,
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
    this.activeCheckpoint = { x: cp.x, y: cp.y };

    cp.flag.clearTint();
    cp.flag.setAlpha(1);
    this.tweens.killTweensOf(cp.flag);
    this.tweens.add({
      targets: cp.flag,
      y: cp.y - 65,
      scaleX: 0.17,
      scaleY: 0.16,
      duration: 420,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (cp.flag.active) {
          this.tweens.add({
            targets: cp.flag,
            angle: { from: -4, to: 5 },
            scaleX: { from: 0.17, to: 0.148 },
            duration: 620,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
      },
    });

    this.audio.playSfx('sfx_checkpoint', 0.72);
    this.spawnSparkleBurst(cp.x + 8, cp.y - 64, 18, [0xffd740, 0xa8ffbe, 0xffffff]);
    this.spawnFloatingPopup(cp.x, cp.y - 90, this.t.popupSaved, '#a8ffbe');
    gameBus.emit('hud:toast', this.t.toastCheckpoint, '#a8ffbe');
    this.emitHudState();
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
    const vw = this.scale.width;
    const vh = this.scale.height;
    const level = LEVELS[this.levelIndex] ?? LEVELS[0];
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
      this.cameras.main.setZoom(this.baseZoom);
    }
    this.layoutParallax();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    if (this.screen === 'title' || this.screen === 'selector' || this.screen === 'settings') {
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
    jumpDown: boolean;
    jumpJustPressed: boolean;
    flameJustPressed: boolean;
    pauseJustPressed: boolean;
  } {
    let moveX = 0;
    let jumpDown = false;
    let flameDown = false;

    if (this.cursors?.left.isDown || this.keys?.a.isDown) moveX -= 1;
    if (this.cursors?.right.isDown || this.keys?.d.isDown) moveX += 1;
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
        if (Math.abs(axisX) > 0.25) {
          moveX = Phaser.Math.Clamp(moveX + (axisX > 0 ? 1 : -1), -1, 1);
        }
        if (pad.buttons[14]?.pressed) moveX = -1;
        if (pad.buttons[15]?.pressed) moveX = 1;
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

    return { moveX, jumpDown, jumpJustPressed, flameJustPressed, pauseJustPressed };
  }

  private stepSimulation(dt: number): void {
    const level = LEVELS[this.levelIndex] ?? LEVELS[0];
    const input = this.pollInputs();

    if (input.pauseJustPressed) {
      this.togglePause();
      return;
    }

    this.animTime += dt;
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

    // 5. Update Boss Guardian
    this.updateBoss(dt);

    // 6. Update Falling Rock Droppers, Active Flames, and Heart Drops
    this.updateRockDroppers(dt);
    this.updateFlames(dt, level.worldWidth);
    this.updateHeartDrops(dt, level.worldHeight);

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

    // 8. Player Platformer Movement with Coyote Time & Jump Buffer
    const body = this.player.body as Phaser.Physics.Arcade.Body;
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
      const landedFromFall = !this.wasOnGround && (this.airborneAnimGrace > 0.08 || body.velocity.y > 140);
      this.airborneAnimGrace = 0;
      if (landedFromFall) {
        this.spawnDustBurst(this.player.x, this.player.y, 5);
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

    if (input.flameJustPressed && this.flameCooldown <= 0) {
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
          this.flameMouthEmberTimer = 0.055;
          this.spawnFlameBurst(this.player.x + this.facingDir * 24, this.player.y - 34, 3);
        }
      }
    }

    // 9. Player Animations
    this.updateDragonAnimation(dt, onGround, body.velocity.x, body.velocity.y, input.moveX);

    // 10. Fall off bottom of level -> respawn at last activated checkpoint
    if (this.player.y > level.worldHeight + 90) {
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
    if (!boss.engaged) {
      flame.destroy();
      return;
    }

    const fx = flame.x;
    const fy = flame.y;
    flame.destroy();

    const dmg = this.flameStats.damage;
    boss.hp = Math.max(0, boss.hp - dmg);
    boss.hitFlashTimer = 0.14;
    boss.sprite.setTint(0xffd080).setTintMode(Phaser.TintModes.FILL);

    this.audio.playSfx('sfx_boss_hit', 0.72);
    this.spawnFlameBurst(fx, fy, 14);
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

    this.enemiesDefeated += 1;
    this.score += 1000;
    this.updateHighScore();
    this.audio.playSfx('sfx_enemy_poof', 0.85);
    this.cameras.main.shake(220, 0.01);

    this.spawnFlameBurst(bx, by, 28);
    this.spawnSparkleBurst(bx, by, 30, [0xffd740, 0xfff9c4, 0xff9a3c, 0xffffff]);
    this.spawnFloatingPopup(bx, by - 26, '+1000', '#ffe675');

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
      this.player.anims.timeScale = 1;
      if (this.player.texture.key !== 'dragon_boy_flame_sheet') {
        this.player.play('dragon_boy_breath', true);
      }
      this.player.setAngle(0);
      this.applyDragonScale();
      return;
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
    } else if (this.landAnimTimer > 0) {
      this.landAnimTimer = Math.max(0, this.landAnimTimer - dt);
      this.player.anims.timeScale = 1;
      this.applyDragonScale();
    } else {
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

  private fireFlame(): void {
    if (!this.flameGroup || !this.player?.active) return;
    this.flameCooldown = this.flameStats.cooldown;
    gameBus.emit('hud:cooldown', this.flameCooldown, this.flameStats.cooldown);
    this.flameAnimTimer = 0.30;
    this.pendingFlameShot = true;
    this.pendingFlameDelay = 0.055;
    this.flameMouthEmberTimer = 0;
    this.idleBlinkActive = 0;
    this.landAnimTimer = 0;
    this.runStopping = false;

    this.player.anims.timeScale = 1;
    this.player.play('dragon_boy_breath', true);
    this.applyDragonScale();
    this.syncDragonBody();
  }

  private spawnFlameProjectile(): void {
    if (!this.flameGroup || !this.player?.active || this.celebrating) return;
    this.audio.playSfx('sfx_flame', 0.68);

    const dir = this.facingDir;
    const spawnX = this.player.x + dir * 28;
    const spawnY = this.player.y - 34;

    const flame = this.physics.add
      .sprite(spawnX, spawnY, 'flame_proj')
      .setOrigin(0.5, 0.5)
      .setScale(1.18)
      .setFlipX(this.facingDir < 0)
      .setDepth(12);
    this.flameGroup.add(flame);

    const fBody = flame.body as Phaser.Physics.Arcade.Body;
    fBody.setAllowGravity(false);
    fBody.setVelocityX(dir * this.flameStats.speed);
    fBody.setSize(30, 20);
    fBody.updateFromGameObject();
    flame.setData('spawnX', spawnX);
    flame.setData('maxRange', this.flameStats.range);
    flame.setData('emberTimer', 0);

    this.spawnFlameBurst(spawnX + dir * 4, spawnY, 9);
  }

  private updateFlames(dt: number, worldWidth: number): void {
    if (!this.flameGroup) return;
    for (const obj of [...this.flameGroup.getChildren()]) {
      const flame = obj as Phaser.Physics.Arcade.Sprite;
      if (!flame.active) continue;
      const spawnX = (flame.getData('spawnX') as number) ?? flame.x;
      const maxRange = (flame.getData('maxRange') as number) ?? this.flameStats.range;
      const traveled = Math.abs(flame.x - spawnX);

      const pulse = 1.12 + 0.16 * Math.sin(this.animTime * 42);
      flame.setScale(pulse);

      let emberTimer = ((flame.getData('emberTimer') as number) ?? 0) - dt;
      if (emberTimer <= 0) {
        emberTimer = 0.045;
        this.spawnFlameBurst(flame.x, flame.y, 2);
      }
      flame.setData('emberTimer', emberTimer);

      if (traveled >= maxRange || flame.x < -60 || flame.x > worldWidth + 60) {
        flame.destroy();
      }
    }
  }

  private handleFlameHitHedgehog(flame: Phaser.Physics.Arcade.Sprite, h: HedgehogRuntime): void {
    if (!flame.active || !h.sprite.active || this.celebrating) return;
    const hx = h.sprite.x;
    const hy = h.sprite.y - 18;
    const dmg = this.flameStats.damage;

    flame.destroy();
    h.hp = Math.max(0, h.hp - dmg);
    h.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (h.hp / h.maxHp));

    if (h.hp > 0) {
      h.hitFlashTimer = 0.12;
      h.sprite.setTint(0xffd080).setTintMode(Phaser.TintModes.FILL);
      this.audio.playSfx('sfx_boss_hit', 0.52, 1.25);
      this.spawnFlameBurst(hx, hy, 10);
      this.spawnFloatingPopup(hx, hy - 18, `-${dmg}`, '#ffdf78');
      return;
    }

    h.sprite.destroy();
    h.hpBarBg.destroy();
    h.hpBarFill.destroy();
    this.hedgehogs = this.hedgehogs.filter((item) => item !== h);

    this.enemiesDefeated += 1;
    this.score += FLAME_BONUS_POINTS;
    this.updateHighScore();
    this.audio.playSfx('sfx_enemy_poof', 0.72);

    this.spawnFlameBurst(hx, hy, 18);
    this.spawnSparkleBurst(hx, hy, 10, [0xffe066, 0xff9a3c, 0xffffff]);
    this.spawnFloatingPopup(hx, hy - 14, `+${FLAME_BONUS_POINTS}`, '#ffb347');
    this.maybeSpawnHeartDrop(hx, hy);
    this.emitHudState();
  }

  private handleFlameHitBat(flame: Phaser.Physics.Arcade.Sprite, b: BatRuntime): void {
    if (!flame.active || !b.sprite.active || this.celebrating) return;
    const bx = b.sprite.x;
    const by = b.sprite.y;
    const dmg = this.flameStats.damage;

    flame.destroy();
    b.hp = Math.max(0, b.hp - dmg);
    b.hpBarFill.width = Math.max(0, ENEMY_HP_BAR_W * (b.hp / b.maxHp));

    if (b.hp > 0) {
      b.hitFlashTimer = 0.12;
      b.sprite.setTint(0xffd080).setTintMode(Phaser.TintModes.FILL);
      this.audio.playSfx('sfx_boss_hit', 0.52, 1.25);
      this.spawnFlameBurst(bx, by, 10);
      this.spawnFloatingPopup(bx, by - 18, `-${dmg}`, '#ffdf78');
      return;
    }

    b.sprite.destroy();
    b.hpBarBg.destroy();
    b.hpBarFill.destroy();
    this.bats = this.bats.filter((item) => item !== b);

    this.enemiesDefeated += 1;
    this.score += FLAME_BONUS_POINTS;
    this.updateHighScore();
    this.audio.playSfx('sfx_enemy_poof', 0.72);

    this.spawnFlameBurst(bx, by, 18);
    this.spawnSparkleBurst(bx, by, 12, [0xffe066, 0xff9a3c, 0xffffff]);
    this.spawnFloatingPopup(bx, by - 14, `+${FLAME_BONUS_POINTS}`, '#ffb347');
    this.maybeSpawnHeartDrop(bx, by);
    this.emitHudState();
  }

  private maybeSpawnHeartDrop(x: number, y: number): void {
    if (Math.random() >= HEART_DROP_CHANCE) return;
    this.spawnHeartDrop(x, y);
  }

  private spawnHeartDrop(x: number, y: number): void {
    if (!this.heartDropGroup) return;
    const heart = this.physics.add
      .image(x, y - 6, 'heart_full')
      .setOrigin(0.5, 0.5)
      .setScale(1.35)
      .setDepth(11);
    this.heartDropGroup.add(heart);

    const body = heart.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    body.setBounce(0.25, 0.35);
    body.setDragX(160);
    body.setVelocity(Phaser.Math.Between(-55, 55), -230);
    body.setCollideWorldBounds(false);
    body.setSize(14, 14);
    body.setOffset(1, 1);
    body.updateFromGameObject();

    this.heartDrops.push({
      sprite: heart,
      age: 0,
      maxAge: HEART_DROP_LIFETIME,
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
      if (hd.age >= HEART_DROP_BLINK_START) {
        hd.sprite.setAlpha(Math.sin(hd.age * 26) > 0 ? 1 : 0.22);
      } else {
        hd.sprite.setAlpha(1);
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
        rd.warnIcon.setScale(1.0 + 0.16 * blink);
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
    body.setCircle(95, 33, 30);
    body.updateFromGameObject();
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
    const prevMask = this.saveData.levelStarMasks[String(levelNum)] ?? 0;
    const mergedMask = (prevMask | this.runStarMask | (1 << starIdx)) & 0b111;
    this.runStarMask = mergedMask;
    this.starsCollected = countStarMaskBits(mergedMask);

    this.score += 100;
    this.updateHighScore();
    this.audio.playSfx('sfx_gem', 0.65);
    this.spawnSparkleBurst(sx, sy, 14, [0xffe066, 0xfff8dc, 0xa8f0c6]);
    this.spawnFloatingPopup(sx, sy - 16, '+100', '#ffe675');
    this.emitHudState();
  }

  private handleKeyPickup(): void {
    if (this.hasKey || !this.keySprite?.active || this.celebrating) return;
    const kx = this.keySprite.x;
    const ky = this.keySprite.y;
    this.keySprite.destroy();
    this.keySprite = undefined;

    const cam = this.cameras.main;
    const screenX = Phaser.Math.Clamp((kx - cam.worldView.x) * cam.zoom + cam.x, 20, this.scale.width - 20);
    const screenY = Phaser.Math.Clamp((ky - cam.worldView.y) * cam.zoom + cam.y, 20, this.scale.height - 20);

    this.hasKey = true;
    this.score += 250;
    this.updateHighScore();
    this.audio.playSfx('sfx_gem', 0.7);

    this.spawnSparkleBurst(kx, ky, 16, [0xffd740, 0xfff8dc, 0xffffff]);
    this.spawnFloatingPopup(kx, ky - 16, this.t.popupKeyFound, '#ffe875');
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
    const buildId = this.levelBuildId;
    const stillValid = () => this.scene.isActive('GameScene') && this.levelBuildId === buildId;
    const level = LEVELS[this.levelIndex] ?? LEVELS[0];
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

    this.levelBonus = 500 + this.lives * 100;
    this.score += this.levelBonus;
    this.updateHighScore();

    const spawnUnlockRing = (rx: number, ry: number, startScale: number, endScale: number) => {
      const ring = this.add
        .image(rx, ry, 'unlock_ring_px')
        .setOrigin(0.5, 0.5)
        .setScale(startScale)
        .setAlpha(0.95)
        .setDepth(13);
      this.tweens.add({
        targets: ring,
        scale: endScale,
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
          .image(keyStartX, keyStartY, 'golden_key')
          .setOrigin(0.5, 0.5)
          .setScale(0.13)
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
                      scale: { start: 0.75, end: 0.05 },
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

                              // Step 6: Transition to victory / level clear
                              this.time.delayedCall(250, () => {
                                if (!stillValid()) return;
                                this.completeCurrentLevel();
                                if (this.levelIndex + 1 >= LEVELS.length) {
                                  this.setScreen('victory');
                                } else {
                                  this.setScreen('level_clear');
                                }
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
      this.updateHighScore();
      this.setScreen('gameover');
      return;
    }

    if (fellOff) {
      // Fall off bottom -> respawn at last activated checkpoint, or level start
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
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
      scale: { start: 1.15, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 450, max: 850 },
      tint: tints,
      emitting: false,
    });
    emitter.setDepth(20);
    emitter.explode(count);
    this.time.delayedCall(950, () => emitter.destroy());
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
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '16px',
        color,
        stroke: '#2b1b12',
        strokeThickness: 4,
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
      const level = LEVELS[this.levelIndex] ?? LEVELS[0];
      const zoom = Math.max(0.5, this.baseZoom);
      const visW = cam.width / zoom;
      const visH = cam.height / zoom;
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

  private updateHighScore(): void {
    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
      persistSaveData(this.saveData);
    }
  }

  private emitHudState(): void {
    const level = LEVELS[this.levelIndex] ?? LEVELS[0];
    const lang = this.saveData.language;
    const payload: HudState = {
      screen: this.screen,
      language: lang,
      score: this.score,
      highScore: this.saveData.highScore,
      lives: this.lives,
      maxLives: this.maxLives,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      levelName: getLevelName(level.id, lang),
      hasKey: this.hasKey,
      starsCollected: this.starsCollected,
      starsTotal: this.starsTotal,
      muted: this.audio?.isMuted() ?? false,
      unlockedLevel: this.saveData.unlockedLevel,
      completedLevels: [...this.saveData.completedLevels],
      levelStars: { ...this.saveData.levelStars },
      levelStarMasks: { ...this.saveData.levelStarMasks },
      flameCooldown: this.flameCooldown,
      flameCooldownMax: this.flameStats.cooldown,
      levelBonus: this.levelBonus,
      bossName: level.boss ? this.t.bossName : undefined,
      bossHp: this.boss ? this.boss.hp : 0,
      bossMaxHp: level.boss?.maxHp ?? 0,
      checkpointsActivated: this.checkpoints.filter((c) => c.activated).length,
      checkpointsTotal: this.checkpoints.length,
    };
    gameBus.emit('hud:update', payload);
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state() {
        const body = scene.player?.body as Phaser.Physics.Arcade.Body | undefined;
        const bossRemaining = scene.boss && scene.boss.hp > 0 ? 1 : 0;
        return {
          screen: scene.screen === 'level_clear' ? 'playing' : scene.screen,
          rawScreen: scene.screen,
          language: scene.saveData.language,
          score: scene.score,
          highScore: scene.saveData.highScore,
          lives: scene.lives,
          maxLives: scene.maxLives,
          level: scene.levelIndex + 1,
          unlockedLevel: scene.saveData.unlockedLevel,
          hasKey: scene.hasKey,
          starsCollected: scene.starsCollected,
          starsTotal: scene.starsTotal,
          levelStars: { ...scene.saveData.levelStars },
          levelStarMasks: { ...scene.saveData.levelStarMasks },
          flameStats: { ...scene.flameStats },
          flameCooldown: Number(scene.flameCooldown.toFixed(2)),
          heartDropsActive: scene.heartDrops.filter((h) => h.sprite.active).length,
          enemiesDefeated: scene.enemiesDefeated,
          enemiesRemaining:
            scene.hedgehogs.filter((h) => h.sprite.active).length +
            scene.bats.filter((b) => b.sprite.active).length +
            bossRemaining,
          bossHp: scene.boss?.hp ?? 0,
          bossMaxHp: LEVELS[scene.levelIndex]?.boss?.maxHp ?? 0,
          bossEngaged: Boolean(scene.boss?.engaged),
          startPlatformDisappeared: scene.startPlatformDisappeared,
          bossState: scene.boss?.state ?? null,
          bossX: scene.boss ? Math.round(scene.boss.sprite.x) : null,
          bossY: scene.boss ? Math.round(scene.boss.sprite.y) : null,
          bgmTrack: scene.audio?.getCurrentBgmKey() ?? null,
          keyX: scene.keySprite?.active ? Math.round(scene.keySprite.x) : null,
          keyY: scene.keySprite?.active ? Math.round(scene.keySprite.y) : null,
          ridingMovingPlatform: Boolean(scene.activeMovingPlatform),
          cameraZoom: Number(scene.cameras.main.zoom.toFixed(3)),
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
        if (scene.screen === 'paused') scene.setScreen('playing');
      },
      restart() {
        scene.startNewRun();
      },
      loadLevel(idx: number) {
        const clamped = Phaser.Math.Clamp(idx, 0, LEVELS.length - 1);
        scene.levelIndex = clamped;
        scene.levelStartScore = scene.score;
        scene.lives = scene.maxLives;
        scene.buildLevel(clamped);
        scene.setScreen('playing');
      },
      openSelector() {
        scene.openSelector();
      },
      openSettings() {
        scene.openSettings();
      },
    };
  }
}
