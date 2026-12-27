import Phaser from 'phaser';
import {
  BG_SAFE_HEIGHT,
  BG_SAFE_WIDTH,
  computeSafeZoneCoverScale,
  getLogicalSize,
  getViewportSafeInsets,
  syncUiCamera,
} from '../display';
import { gameBus } from '../events';
import { EPISODE_COUNT, EPISODES, getEpisodeDef, getLevelIntroLines, getTranslations } from '../i18n';
import { getLevelDef, LEVELS } from '../levels';
import { getInitialLanguage } from '../platform';
import { resetTouchInput, touchInputState } from '../touchInput';
import type { FlameUpgradeId, HudState } from '../types';
import { DEFAULT_FLAME_UPGRADES } from '../upgrades';
import {
  buildCharacterUpgradePanel,
  type CharacterUpgradeTab,
} from './CharacterUpgradePanel';
import {
  playProceduralStonePlace,
  playProceduralStoneSlabDrop,
  playProceduralSwordFanfare,
} from '../audio';
import { DungeonController } from './DungeonController';
import { LevelEditorController } from './LevelEditorController';
import { StoriesController } from './StoriesController';

const SCREEN_DIM_COLOR = 0x061016;
const SCREEN_DIM_ALPHA = 0.625;
const LEVEL_COMPLETE_DIM_COLOR = 0x000000;
const LEVEL_COMPLETE_DIM_ALPHA = 0.7;

interface LevelCompletePoseMetric {
  key: string;
  path: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
}

const LEVEL_COMPLETE_POSES: LevelCompletePoseMetric[] = [
  { key: 'lc_blazzy_pose_01', path: 'assets/ui/lc_blazzy_pose_01.png', cx: 998.0, cy: 759.5, w: 492, h: 617 },
  { key: 'lc_blazzy_pose_02', path: 'assets/ui/lc_blazzy_pose_02.png', cx: 960.5, cy: 776.5, w: 603, h: 607 },
  { key: 'lc_blazzy_pose_03', path: 'assets/ui/lc_blazzy_pose_03.png', cx: 1005.0, cy: 769.0, w: 394, h: 500 },
  { key: 'lc_blazzy_pose_04', path: 'assets/ui/lc_blazzy_pose_04.png', cx: 980.5, cy: 782.0, w: 419, h: 524 },
  { key: 'lc_blazzy_pose_05', path: 'assets/ui/lc_blazzy_pose_05.png', cx: 976.5, cy: 782.5, w: 627, h: 579 },
  { key: 'lc_blazzy_pose_06', path: 'assets/ui/lc_blazzy_pose_06.png', cx: 952.5, cy: 749.5, w: 469, h: 637 },
  { key: 'lc_blazzy_pose_07', path: 'assets/ui/lc_blazzy_pose_07.png', cx: 933.0, cy: 781.5, w: 480, h: 593 },
  { key: 'lc_blazzy_pose_08', path: 'assets/ui/lc_blazzy_pose_08.png', cx: 978.0, cy: 762.5, w: 528, h: 549 },
  { key: 'lc_blazzy_pose_09', path: 'assets/ui/lc_blazzy_pose_09.png', cx: 984.0, cy: 762.5, w: 534, h: 635 },
  { key: 'lc_blazzy_pose_10', path: 'assets/ui/lc_blazzy_pose_10.png', cx: 961.0, cy: 760.0, w: 598, h: 640 },
];

const BOSS_DEFEAT_POSES: LevelCompletePoseMetric[] = [
  { key: 'lc_boss_defeat_pose_01', path: 'assets/ui/lc_boss_defeat_pose_01.png', cx: 960.0, cy: 739.0, w: 580, h: 345 },
  { key: 'lc_boss_defeat_pose_02', path: 'assets/ui/lc_boss_defeat_pose_02.png', cx: 954.0, cy: 724.0, w: 616, h: 425 },
  { key: 'lc_boss_defeat_pose_03', path: 'assets/ui/lc_boss_defeat_pose_03.png', cx: 958.0, cy: 742.0, w: 630, h: 432 },
];

const LEVEL_FAIL_POSES: LevelCompletePoseMetric[] = [
  { key: 'lf_blazzy_pose_01', path: 'assets/ui/lf_blazzy_pose_01.png', cx: 957.0, cy: 782.5, w: 484, h: 450 },
  { key: 'lf_blazzy_pose_02', path: 'assets/ui/lf_blazzy_pose_02.png', cx: 1000.5, cy: 783.0, w: 494, h: 479 },
  { key: 'lf_blazzy_pose_03', path: 'assets/ui/lf_blazzy_pose_03.png', cx: 962.0, cy: 784.5, w: 468, h: 463 },
  { key: 'lf_blazzy_pose_04', path: 'assets/ui/lf_blazzy_pose_04.png', cx: 954.5, cy: 797.5, w: 482, h: 473 },
];

interface LevelCompleteStarSparkle {
  img: Phaser.GameObjects.Image;
  active: boolean;
  elapsed: number;
  duration: number;
  baseScale: number;
  rotDir: number;
}

interface LevelCompleteStarAnim {
  slotIdx: number;
  ready: boolean;
  sheenTexKey: string;
  sheenImg?: Phaser.GameObjects.Image;
  sheenActive: boolean;
  sheenElapsed: number;
  sheenDuration: number;
  sheenCooldown: number;
  sparkles: LevelCompleteStarSparkle[];
  sparkleCooldown: number;
  lastSparkleIdx: number;
}

interface LevelCompleteAnimState {
  elapsed: number;
  vw: number;
  vh: number;
  confetti: Array<{
    img: Phaser.GameObjects.Image;
    x: number;
    y: number;
    vy: number;
    vx: number;
    swayAmp: number;
    swaySpeed: number;
    phase: number;
    rotSpeed: number;
    flipSpeed: number;
    flipPhase: number;
    baseScaleX: number;
    baseScaleY: number;
  }>;
  tinsel: Array<{
    img: Phaser.GameObjects.Image;
    x: number;
    y: number;
    vy: number;
    swayAmp: number;
    swaySpeed: number;
    phase: number;
    rotAmp: number;
    rotSpeed: number;
    shimmerSpeed: number;
    baseAlpha: number;
  }>;
  stars: LevelCompleteStarAnim[];
}

interface BossSpriteMetrics {
  contentHeightRatio: number;
  contentWidthRatio: number;
  feetBottomPadRatio: number;
  hasBakedShadow: boolean;
  shadowWidthRatio: number;
  visualHeightMult: number;
  offsetXRatio?: number;
  maxWidthMult?: number;
}

const DEFAULT_BOSS_METRICS: BossSpriteMetrics = {
  contentHeightRatio: 0.76,
  contentWidthRatio: 0.72,
  feetBottomPadRatio: 0.11,
  hasBakedShadow: false,
  shadowWidthRatio: 0.82,
  visualHeightMult: 1.0,
};

const BOSS_SPRITE_METRICS: Record<string, BossSpriteMetrics> = {
  selector_guardian: {
    contentHeightRatio: 0.761,
    contentWidthRatio: 0.738,
    feetBottomPadRatio: 0.126,
    hasBakedShadow: true,
    shadowWidthRatio: 0.88,
    visualHeightMult: 1.0,
  },
  selector_boss_ep2: {
    contentHeightRatio: 0.741,
    contentWidthRatio: 0.653,
    feetBottomPadRatio: 0.134,
    hasBakedShadow: true,
    shadowWidthRatio: 0.82,
    visualHeightMult: 1.0,
  },
  selector_boss_ep3: {
    contentHeightRatio: 0.709,
    contentWidthRatio: 0.664,
    feetBottomPadRatio: 0.146,
    hasBakedShadow: true,
    shadowWidthRatio: 0.84,
    visualHeightMult: 1.0,
  },
  selector_boss_ep4: {
    contentHeightRatio: 0.721,
    contentWidthRatio: 0.704,
    feetBottomPadRatio: 0.137,
    hasBakedShadow: true,
    shadowWidthRatio: 0.64,
    visualHeightMult: 1.12,
    offsetXRatio: 0.11,
    maxWidthMult: 1.22,
  },
  selector_boss_ep5: {
    contentHeightRatio: 0.788,
    contentWidthRatio: 0.64,
    feetBottomPadRatio: 0.11,
    hasBakedShadow: true,
    shadowWidthRatio: 0.80,
    visualHeightMult: 1.24,
  },
  selector_boss_ep6: {
    contentHeightRatio: 0.793,
    contentWidthRatio: 0.638,
    feetBottomPadRatio: 0.099,
    hasBakedShadow: true,
    shadowWidthRatio: 0.82,
    visualHeightMult: 1.48,
    maxWidthMult: 1.10,
  },
  selector_boss_ep7: {
    contentHeightRatio: 0.793,
    contentWidthRatio: 0.653,
    feetBottomPadRatio: 0.106,
    hasBakedShadow: false,
    shadowWidthRatio: 0.78,
    visualHeightMult: 1.28,
    maxWidthMult: 1.05,
  },
  selector_guardian_defeated: {
    contentHeightRatio: 0.964,
    contentWidthRatio: 0.953,
    feetBottomPadRatio: 0.018,
    hasBakedShadow: false,
    shadowWidthRatio: 0.88,
    visualHeightMult: 1.20,
    offsetXRatio: 0.02,
    maxWidthMult: 1.12,
  },
  selector_boss_ep2_defeated: {
    contentHeightRatio: 0.957,
    contentWidthRatio: 0.938,
    feetBottomPadRatio: 0.022,
    hasBakedShadow: false,
    shadowWidthRatio: 0.84,
    visualHeightMult: 1.18,
    maxWidthMult: 1.05,
  },
  selector_boss_ep3_defeated: {
    contentHeightRatio: 0.957,
    contentWidthRatio: 0.931,
    feetBottomPadRatio: 0.021,
    hasBakedShadow: false,
    shadowWidthRatio: 0.84,
    visualHeightMult: 1.18,
    maxWidthMult: 1.05,
  },
  selector_boss_ep4_defeated: {
    contentHeightRatio: 0.955,
    contentWidthRatio: 0.948,
    feetBottomPadRatio: 0.021,
    hasBakedShadow: false,
    shadowWidthRatio: 0.68,
    visualHeightMult: 1.22,
    offsetXRatio: 0.13,
    maxWidthMult: 1.24,
  },
  selector_boss_ep5_defeated: {
    contentHeightRatio: 0.959,
    contentWidthRatio: 0.925,
    feetBottomPadRatio: 0.021,
    hasBakedShadow: false,
    shadowWidthRatio: 0.84,
    visualHeightMult: 1.34,
    maxWidthMult: 1.05,
  },
  selector_boss_ep6_defeated: {
    contentHeightRatio: 0.959,
    contentWidthRatio: 0.953,
    feetBottomPadRatio: 0.021,
    hasBakedShadow: false,
    shadowWidthRatio: 0.70,
    visualHeightMult: 1.16,
    maxWidthMult: 1.22,
  },
  selector_boss_ep7_defeated: {
    contentHeightRatio: 0.957,
    contentWidthRatio: 0.943,
    feetBottomPadRatio: 0.021,
    hasBakedShadow: false,
    shadowWidthRatio: 0.78,
    visualHeightMult: 1.30,
    maxWidthMult: 1.14,
  },
};

interface DefeatedBossDizzyConfig {
  clearRect: { x: number; y: number; w: number; h: number };
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  tiltRad: number;
  starSize: number;
}

const DEFEATED_BOSS_DIZZY_CONFIG: Record<string, DefeatedBossDizzyConfig> = {
  selector_guardian_defeated: {
    clearRect: { x: 126, y: 0, w: 155, h: 68 },
    cx: 204,
    cy: 33,
    rx: 66,
    ry: 20,
    tiltRad: -0.105,
    starSize: 42,
  },
  selector_boss_ep2_defeated: {
    clearRect: { x: 122, y: 0, w: 178, h: 72 },
    cx: 211,
    cy: 40,
    rx: 74,
    ry: 21,
    tiltRad: -0.08,
    starSize: 34,
  },
  selector_boss_ep3_defeated: {
    clearRect: { x: 58, y: 0, w: 202, h: 95 },
    cx: 159,
    cy: 50,
    rx: 78,
    ry: 23,
    tiltRad: -0.09,
    starSize: 34,
  },
  selector_boss_ep4_defeated: {
    clearRect: { x: 24, y: 0, w: 214, h: 98 },
    cx: 131,
    cy: 52,
    rx: 80,
    ry: 23,
    tiltRad: -0.08,
    starSize: 34,
  },
  selector_boss_ep5_defeated: {
    clearRect: { x: 110, y: 0, w: 118, h: 72 },
    cx: 169,
    cy: 39,
    rx: 52,
    ry: 17,
    tiltRad: -0.07,
    starSize: 30,
  },
  selector_boss_ep6_defeated: {
    clearRect: { x: 184, y: 0, w: 145, h: 80 },
    cx: 256,
    cy: 43,
    rx: 62,
    ry: 19,
    tiltRad: -0.08,
    starSize: 32,
  },
  selector_boss_ep7_defeated: {
    clearRect: { x: 108, y: 0, w: 138, h: 90 },
    cx: 177,
    cy: 48,
    rx: 60,
    ry: 19,
    tiltRad: -0.08,
    starSize: 32,
  },
};

interface SelectorDizzyStarItem {
  kind: 'star' | 'dot';
  sprite: Phaser.GameObjects.Image;
  glow?: Phaser.GameObjects.Image;
  baseAngle: number;
  baseDisplaySize: number;
  spinSpeed: number;
  spinOffset: number;
  radiusMult: number;
  yOffset: number;
}

interface SelectorDizzyAnimState {
  container: Phaser.GameObjects.Container;
  swirlBackGfx: Phaser.GameObjects.Graphics;
  swirlFrontGfx: Phaser.GameObjects.Graphics;
  items: SelectorDizzyStarItem[];
  baseX: number;
  baseY: number;
  rx: number;
  ry: number;
  tiltRad: number;
  bobAmp: number;
  lineWidth: number;
  elapsed: number;
}

export class HudScene extends Phaser.Scene {
  private hudState: HudState = {
    screen: 'title',
    language: getInitialLanguage(),
    coins: 0,
    lives: 3,
    maxLives: 3,
    episodeIndex: 0,
    episodeCount: EPISODE_COUNT,
    levelIndex: 0,
    levelCount: LEVELS.length,
    levelName: '1-1 Quiet Glade',
    hasKey: false,
    starsCollected: 0,
    starsTotal: 3,
    totalCollectedStars: 0,
    episodeStars: 0,
    episodeStarsTotal: LEVELS.length * 3,
    episodeChestOpened: false,
    shouldPlayChestOpen: false,
    orbsUnlockedCheat: false,
    dungeonPuzzles: 0,
    dungeonPuzzleCompleted: false,
    dungeonDoorOpened: false,
    dungeonSwordClaimed: false,
    muted: false,
    musicVolume: 0.15,
    sfxVolume: 0.15,
    unlockedLevel: 1,
    completedLevels: [],
    levelStars: {},
    levelStarMasks: {},
    flameCooldown: 0,
    flameCooldownMax: 3.0,
    flameUpgrades: { ...DEFAULT_FLAME_UPGRADES },
  };

  private hudContainer!: Phaser.GameObjects.Container;
  private overlayContainer!: Phaser.GameObjects.Container;
  private storiesController?: StoriesController;
  private dungeonController?: DungeonController;
  private editorController?: LevelEditorController;
  private toastText!: Phaser.GameObjects.Text;

  // Center-screen Level Title Intro
  private levelIntroDim!: Phaser.GameObjects.Rectangle;
  private levelIntroContainer!: Phaser.GameObjects.Container;
  private levelIntroLine1!: Phaser.GameObjects.Text;
  private levelIntroLine2!: Phaser.GameObjects.Text;
  private levelIntroHoldTimer?: Phaser.Time.TimerEvent;
  private levelIntroActive = false;

  // Mobile Touch Controls
  private touchContainer!: Phaser.GameObjects.Container;
  private touchZoneGfx!: Phaser.GameObjects.Graphics;
  private joyBaseImg!: Phaser.GameObjects.Image;
  private joyKnobImg!: Phaser.GameObjects.Image;
  private fireBtnImg!: Phaser.GameObjects.Image;
  private fireCdGfx!: Phaser.GameObjects.Graphics;
  private jumpBtnImg!: Phaser.GameObjects.Image;
  private fireBtnLabel!: Phaser.GameObjects.Text;
  private touchModeActive = false;
  private touchInputBlockUntil = 0;
  private movePointerId: number | null = null;
  private actionPointers = new Map<number, 'fire' | 'jump'>();
  private joyOriginX = 0;
  private joyOriginY = 0;
  private joyKnobX = 0;
  private joyKnobY = 0;
  private joyRestX = 100;
  private joyRestY = 500;
  private joyRadius = 60;
  private knobRadius = 26;
  private touchZoneTop = 240;
  private touchSplitY = 480;
  private fireBtnCenter = { x: 0, y: 0, r: 44 };
  private jumpBtnCenter = { x: 0, y: 0, r: 48 };

  // Desktop Fire Cooldown Button
  private desktopFireContainer!: Phaser.GameObjects.Container;
  private desktopFireImg!: Phaser.GameObjects.Image;
  private desktopFireGfx!: Phaser.GameObjects.Graphics;
  private desktopFireLabel!: Phaser.GameObjects.Text;
  private desktopFireRadius = 38;
  private topHudBottom = 72;

  // HUD text & icon elements
  private leftPlate!: Phaser.GameObjects.NineSlice;
  private heartSlot!: Phaser.GameObjects.NineSlice;
  private starSlot!: Phaser.GameObjects.NineSlice;
  private coinSlot!: Phaser.GameObjects.NineSlice;
  private keySlot!: Phaser.GameObjects.NineSlice;
  private heartIcon!: Phaser.GameObjects.Image;
  private livesText!: Phaser.GameObjects.Text;
  private starIcon!: Phaser.GameObjects.Image;
  private starsText!: Phaser.GameObjects.Text;
  private coinIcon!: Phaser.GameObjects.Image;
  private coinsText!: Phaser.GameObjects.Text;
  private keyBadgeIcon!: Phaser.GameObjects.Image;
  private heartCheatZone!: Phaser.GameObjects.Zone;
  private starCheatZone!: Phaser.GameObjects.Zone;
  private coinCheatZone!: Phaser.GameObjects.Zone;
  private activeCheat: {
    kind: 'heart' | 'star' | 'coin';
    pointerId: number;
    heldTriggered: boolean;
  } | null = null;
  private cheatHoldTimer?: Phaser.Time.TimerEvent;
  private cheatRepeatTimer?: Phaser.Time.TimerEvent;
  private selectorCoinHud: {
    container: Phaser.GameObjects.Container;
    pillBg: Phaser.GameObjects.NineSlice;
    coinIcon: Phaser.GameObjects.Image;
    coinBaseScale: number;
    countText: Phaser.GameObjects.Text;
    coinHitZone: Phaser.GameObjects.Zone;
    pillScale: number;
    hudControlH: number;
    pillRightX: number;
    pillCy: number;
  } | null = null;
  private selectorCoinCheat: {
    pointerId: number;
    heldTriggered: boolean;
  } | null = null;
  private selectorCoinHoldTimer?: Phaser.Time.TimerEvent;
  private selectorCoinRepeatTimer?: Phaser.Time.TimerEvent;
  private keyFlying = false;
  private keyDisplayW = 29;
  private keyDisplayH = 31;
  private flyingKeyImg?: Phaser.GameObjects.Image;
  private flyingCoinImgs: Phaser.GameObjects.Image[] = [];
  private pendingFlyCoins = 0;

  // Boss HP bar elements (rendered in the top HUD row on boss levels)
  private bossBarContainer!: Phaser.GameObjects.Container;
  private bossBarPlate!: Phaser.GameObjects.NineSlice;
  private bossBarFill!: Phaser.GameObjects.Graphics;
  private bossNameText!: Phaser.GameObjects.Text;

  private settingsBtn!: Phaser.GameObjects.Container;
  private settingsBtnImg!: Phaser.GameObjects.Image;
  private settingsBtnHovered = false;
  private settingsBtnX = 0;
  private settingsBtnY = 0;
  private topBtnSize = 44;
  private activeSliderDrag: {
    pointerId: number;
    kind: 'music' | 'sfx';
    updateFromClientX: (worldX: number) => void;
  } | null = null;

  private resizeHandler?: () => void;

  // Live Start Screen animation state (cleaned up whenever leaving title screen)
  private titleAnimState: {
    elapsed: number;
    vw: number;
    vh: number;
    portrait: boolean;
    mistFar?: Phaser.GameObjects.TileSprite;
    mistNear?: Phaser.GameObjects.TileSprite;
    windowGlows: Array<{
      img: Phaser.GameObjects.Image;
      dimOverlay?: Phaser.GameObjects.Graphics;
      blinkable: boolean;
      baseAlpha: number;
      baseScale: number;
      phase: number;
      speed1: number;
      speed2: number;
    }>;
    windowBlink: {
      active: boolean;
      windowIdx: number;
      lastWindowIdx: number;
      blinksRemaining: number;
      cycleElapsed: number;
      cycleDuration: number;
      cooldown: number;
    };
    swordSheenImg?: Phaser.GameObjects.Image;
    swordFlashImg?: Phaser.GameObjects.Image;
    swordFlashBaseScale: number;
    swordSheen: {
      active: boolean;
      elapsed: number;
      duration: number;
      cooldown: number;
      flashTriggered: boolean;
    };
    swordFlash: {
      active: boolean;
      elapsed: number;
      duration: number;
    };
    logoContainer?: Phaser.GameObjects.Container;
    logoGlow?: Phaser.GameObjects.Image;
    logoSheenImg?: Phaser.GameObjects.Image;
    logoSheen: {
      active: boolean;
      elapsed: number;
      duration: number;
      cooldown: number;
    };
    logoSparkles: Array<{
      img: Phaser.GameObjects.Image;
      active: boolean;
      elapsed: number;
      duration: number;
      baseScale: number;
      rotDir: number;
    }>;
    logoSparkleCooldown: number;
    lastLogoSparkleIdx: number;
    fireflies: Array<{
      img: Phaser.GameObjects.Image;
      x: number;
      y: number;
      baseX: number;
      vy: number;
      swayAmp: number;
      swaySpeed: number;
      phase: number;
      pulseSpeed: number;
      pulsePhase: number;
      baseScale: number;
      maxAlpha: number;
      minY: number;
      maxY: number;
    }>;
    playBtn?: Phaser.GameObjects.Container;
    playGlow?: Phaser.GameObjects.Image;
    playGlowBaseW: number;
    playGlowBaseH: number;
  } | null = null;

  private lastLevelClearAnimatedRunId = -1;
  private lastLevelFailAnimatedRunId = -1;
  private levelCompleteAnimState: LevelCompleteAnimState | null = null;
  private selectorDizzyAnim: SelectorDizzyAnimState | null = null;
  private characterActiveTab: CharacterUpgradeTab = 'flame';
  private characterLastUpgradedId: FlameUpgradeId | null = null;
  private characterPanelRebuildFn: ((justUpgraded: FlameUpgradeId | null) => void) | null = null;
  private characterAnimElapsed = 0;
  private characterAnimState: {
    elapsed: number;
    dragonBoyImg?: Phaser.GameObjects.Image;
    dragonBaseScale: number;
    flameAura?: Phaser.GameObjects.Image;
    flameAuraBaseScale: number;
    flameCore?: Phaser.GameObjects.Image;
    flameCoreBaseScale: number;
    embers: Array<{
      img: Phaser.GameObjects.Image;
      originX: number;
      originY: number;
      riseDist: number;
      driftAmp: number;
      driftFreq: number;
      phase: number;
      speed: number;
      baseScale: number;
    }>;
  } | null = null;

  constructor() {
    super({ key: 'HudScene' });
  }

  public create(): void {
    this.keyFlying = false;
    this.flyingKeyImg = undefined;
    this.flyingCoinImgs = [];
    this.pendingFlyCoins = 0;
    this.activeCheat = null;
    this.cheatHoldTimer = undefined;
    this.cheatRepeatTimer = undefined;
    this.levelIntroHoldTimer = undefined;
    this.levelIntroActive = false;
    this.settingsBtnHovered = false;
    this.activeSliderDrag = null;
    this.titleAnimState = null;
    this.levelCompleteAnimState = null;
    this.selectorDizzyAnim = null;
    this.characterActiveTab = 'flame';
    this.characterLastUpgradedId = null;
    this.characterPanelRebuildFn = null;
    this.characterAnimState = null;
    this.lastLevelClearAnimatedRunId = -1;
    this.lastLevelFailAnimatedRunId = -1;
    this.movePointerId = null;
    this.actionPointers.clear();
    resetTouchInput();
    this.touchModeActive = this.detectTouchDevice();

    this.hudContainer = this.add.container(0, 0).setDepth(100);
    this.touchContainer = this.add.container(0, 0).setDepth(120);
    this.overlayContainer = this.add.container(0, 0).setDepth(200);
    this.storiesController = new StoriesController(this, this.overlayContainer, {
      makeBackButton: (vw, vh, compact, onClick) =>
        this.makeSelectorGlassBackButton(vw, vh, compact, onClick),
      playSfx: (key, volume = 0.5) => {
        gameBus.emit('ui:unlock-audio');
        const effVol = this.getScaledSfxVolume(volume);
        if (!this.hudState.muted && effVol > 0.001 && this.cache.audio.exists(key)) {
          try {
            this.sound.play(key, { volume: effVol });
          } catch {
            // Ignore before first audio unlock
          }
        }
      },
      showToast: (msg, color) => this.onHudToast(msg, color),
      onBackToTitle: () => gameBus.emit('ui:back-to-title'),
    });
    this.dungeonController = new DungeonController(this, this.overlayContainer, {
      makeBackButton: (vw, vh, compact, onClick) =>
        this.makeSelectorGlassBackButton(vw, vh, compact, onClick),
      computeTopHudMetrics: (vw, vh, compact) => this.computeSelectorTopHudMetrics(vw, vh, compact),
      makeGlossyButton: (texKey, w, h, label, onClick) =>
        this.makeGlossyMenuButton(texKey, w, h, label, onClick),
      playSfx: (key, volume = 0.5) => this.playUiSfx(key, volume),
      onPuzzleDelta: (delta) => gameBus.emit('ui:dungeon-puzzle-delta', delta),
      onPuzzleComplete: () => gameBus.emit('ui:dungeon-puzzle-complete'),
      onDoorOpened: () => gameBus.emit('ui:dungeon-door-opened'),
      onSwordClaimed: () => gameBus.emit('ui:dungeon-sword-claimed'),
      onBackToTitle: () => gameBus.emit('ui:back-to-title'),
    });
    this.editorController = new LevelEditorController(this, this.overlayContainer, {
      makeBackButton: (vw, vh, compact, onClick) =>
        this.makeSelectorGlassBackButton(vw, vh, compact, onClick),
      computeTopHudMetrics: (vw, vh, compact) => this.computeSelectorTopHudMetrics(vw, vh, compact),
      playSfx: (key, volume = 0.5) => this.playUiSfx(key, volume),
      showToast: (msg, color) => this.onHudToast(msg, color),
      onTestLevel: (level) => gameBus.emit('ui:test-custom-level', level),
      onBackToSelector: () => gameBus.emit('ui:open-selector'),
    });

    this.createTopHud();
    this.createLevelIntro();
    this.createDesktopFireButton();
    this.createTouchControls();

    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '18px',
        color: '#fff6d1',
        backgroundColor: '#2d2018',
        padding: { x: 14, y: 7 },
      })
      .setOrigin(0.5, 0)
      .setAlpha(0)
      .setDepth(260);

    gameBus.on('hud:update', this.onHudUpdate, this);
    gameBus.on('hud:toast', this.onHudToast, this);
    gameBus.on('hud:cooldown', this.onHudCooldown, this);
    gameBus.on('hud:key-fly', this.onKeyFly, this);
    gameBus.on('hud:coin-fly', this.onCoinFly, this);
    gameBus.on('hud:level-intro', this.onLevelIntro, this);
    gameBus.on('hud:dungeon-open-board', this.onDungeonOpenBoard, this);
    gameBus.on('hud:dungeon-set-stage', this.onDungeonSetStage, this);

    const canvas = this.game.canvas;
    if (canvas) {
      canvas.addEventListener('touchstart', this.onDomTouchStart, { passive: false });
      canvas.addEventListener('touchmove', this.onDomTouchMove, { passive: false });
      canvas.addEventListener('touchend', this.onDomTouchEnd, { passive: false });
      canvas.addEventListener('touchcancel', this.onDomTouchEnd, { passive: false });
    }
    this.input.on('gameout', this.clearAllTouchPointers, this);
    this.input.on('gameout', this.cancelActiveCheat, this);
    this.input.on('gameout', this.cancelSelectorCoinCheat, this);
    this.input.on('pointermove', this.onGlobalPointerMove, this);
    this.input.on('pointerup', this.onGlobalPointerUp, this);

    this.resizeHandler = () => this.relayout();
    this.scale.on('resize', this.resizeHandler);
    document.addEventListener('fullscreenchange', this.onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', this.onFullscreenChange);

    this.events.once('shutdown', () => {
      this.cancelSelectorCoinCheat();
      this.selectorCoinHud = null;
      gameBus.off('hud:update', this.onHudUpdate, this);
      gameBus.off('hud:toast', this.onHudToast, this);
      gameBus.off('hud:cooldown', this.onHudCooldown, this);
      gameBus.off('hud:key-fly', this.onKeyFly, this);
      gameBus.off('hud:coin-fly', this.onCoinFly, this);
      gameBus.off('hud:level-intro', this.onLevelIntro, this);
      gameBus.off('hud:dungeon-open-board', this.onDungeonOpenBoard, this);
      gameBus.off('hud:dungeon-set-stage', this.onDungeonSetStage, this);
      if (canvas) {
        canvas.removeEventListener('touchstart', this.onDomTouchStart);
        canvas.removeEventListener('touchmove', this.onDomTouchMove);
        canvas.removeEventListener('touchend', this.onDomTouchEnd);
        canvas.removeEventListener('touchcancel', this.onDomTouchEnd);
      }
      this.input.off('gameout', this.clearAllTouchPointers, this);
      this.input.off('gameout', this.cancelActiveCheat, this);
      this.input.off('gameout', this.cancelSelectorCoinCheat, this);
      this.input.off('pointermove', this.onGlobalPointerMove, this);
      this.input.off('pointerup', this.onGlobalPointerUp, this);
      document.removeEventListener('fullscreenchange', this.onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', this.onFullscreenChange);
      this.activeSliderDrag = null;
      this.cancelActiveCheat();
      this.cancelLevelIntro();
      this.clearAllTouchPointers();
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.cancelFlyingKey();
      this.cancelFlyingCoins();
      this.storiesController?.destroy();
      this.storiesController = undefined;
      this.dungeonController?.resetSessionOnExit();
      this.dungeonController = undefined;
      this.editorController?.destroy();
      this.editorController = undefined;
      this.titleAnimState = null;
      this.levelCompleteAnimState = null;
      this.selectorDizzyAnim = null;
      this.characterPanelRebuildFn = null;
      this.characterAnimState = null;
      this.lastLevelClearAnimatedRunId = -1;
      this.lastLevelFailAnimatedRunId = -1;
      this.overlayContainer?.removeAll(true);
      this.touchContainer?.removeAll(true);
      this.hudContainer?.removeAll(true);
    });

    this.refreshHudValues();
    this.relayout();
    this.renderOverlay();
    const refreshEditor = (key: string) => {
      if (key.startsWith('bg_level_') && this.hudState.screen === 'editor') this.editorController?.refreshBackground();
    };
    this.textures.on(Phaser.Textures.Events.ADD, refreshEditor);
    this.events.once('shutdown', () => this.textures.off(Phaser.Textures.Events.ADD, refreshEditor));
    performance.mark('menu-ready');
    this.game.events.once(Phaser.Core.Events.POST_RENDER, this.preloadExtraEpisodeBosses, this);
    this.events.once('shutdown', () => {
      this.game.events.off(Phaser.Core.Events.POST_RENDER, this.preloadExtraEpisodeBosses, this);
    });
  }

  private onDungeonOpenBoard = (): void => {
    if (this.hudState.screen === 'dungeon') {
      this.dungeonController?.openAssemblyBoard();
    }
  };

  private onDungeonSetStage = (stage: string): void => {
    if (this.hudState.screen === 'dungeon') {
      this.dungeonController?.debugSetStage(stage);
    }
  };

  public update(_time: number, delta: number): void {
    const dt = Math.min(Math.max(delta, 0), 50) * 0.001;
    if (this.hudState.screen === 'stories') {
      this.storiesController?.update(dt);
      return;
    }
    if (this.hudState.screen === 'dungeon') {
      this.dungeonController?.update(dt);
      return;
    }
    if (this.hudState.screen === 'editor') {
      this.editorController?.update(dt);
      return;
    }

    if (this.hudState.screen === 'selector' && this.selectorDizzyAnim) {
      this.updateSelectorDizzyStars(dt);
      return;
    }

    if (this.hudState.screen === 'level_clear' && this.levelCompleteAnimState) {
      this.updateLevelCompleteAnimations(dt);
      return;
    }

    if (this.hudState.screen === 'character' && this.characterAnimState) {
      const ca = this.characterAnimState;
      ca.elapsed += dt;
      this.characterAnimElapsed = ca.elapsed;
      this.applyCharacterAnimFrame(ca);
      return;
    }

    const anim = this.titleAnimState;
    if (!anim || this.hudState.screen !== 'title') return;

    anim.elapsed += dt;
    const t = anim.elapsed;

    // 1. Soft drifting forest mist/fog layers across valley and castle base
    if (anim.mistFar?.active) {
      anim.mistFar.tilePositionX += dt * 15;
      anim.mistFar.setAlpha(0.25 + Math.sin(t * 0.52) * 0.045);
    }
    if (anim.mistNear?.active) {
      anim.mistNear.tilePositionX -= dt * 9.5;
      anim.mistNear.setAlpha(0.17 + Math.cos(t * 0.41 + 1.2) * 0.038);
    }

    // 3. Subtle warm candlelit flickering/pulsing glow on castle lit windows & archway,
    //    plus occasional random single-window blink (2-3 flickers off/on, then 7-20s random pause)
    let blinkingWindowIdx = -1;
    let blinkDimAmount = 0; // 0 = steadily lit, 1 = dimmed/off
    const wb = anim.windowBlink;
    if (anim.windowGlows.length > 0) {
      if (wb.active) {
        wb.cycleElapsed += dt;
        const u = Phaser.Math.Clamp(wb.cycleElapsed / wb.cycleDuration, 0, 1);
        // Quick dim-off in first 45% of blink cycle, snappy relight in second 55%
        if (u < 0.18) {
          blinkDimAmount = u / 0.18;
        } else if (u < 0.5) {
          blinkDimAmount = 1;
        } else if (u < 0.72) {
          blinkDimAmount = 1 - (u - 0.5) / 0.22;
        } else {
          blinkDimAmount = 0;
        }
        blinkingWindowIdx = wb.windowIdx;

        if (wb.cycleElapsed >= wb.cycleDuration) {
          wb.blinksRemaining -= 1;
          if (wb.blinksRemaining > 0) {
            wb.cycleElapsed = 0;
            wb.cycleDuration = Phaser.Math.FloatBetween(0.32, 0.44);
          } else {
            wb.active = false;
            wb.windowIdx = -1;
            wb.cooldown = Phaser.Math.FloatBetween(7, 20);
            blinkingWindowIdx = -1;
            blinkDimAmount = 0;
          }
        }
      } else {
        wb.cooldown -= dt;
        if (wb.cooldown <= 0) {
          const candidates: number[] = [];
          for (let i = 0; i < anim.windowGlows.length; i++) {
            if (anim.windowGlows[i].blinkable) candidates.push(i);
          }
          if (candidates.length > 0) {
            const filtered =
              candidates.length > 1
                ? candidates.filter((idx) => idx !== wb.lastWindowIdx)
                : candidates;
            const picked = filtered[Phaser.Math.Between(0, filtered.length - 1)];
            wb.active = true;
            wb.windowIdx = picked;
            wb.lastWindowIdx = picked;
            wb.blinksRemaining = Phaser.Math.Between(2, 3);
            wb.cycleElapsed = 0;
            wb.cycleDuration = Phaser.Math.FloatBetween(0.32, 0.44);
          } else {
            wb.cooldown = Phaser.Math.FloatBetween(7, 20);
          }
        }
      }
    }

    for (let i = 0; i < anim.windowGlows.length; i++) {
      const w = anim.windowGlows[i];
      if (!w.img.active) continue;
      const flicker =
        0.5 +
        0.3 * Math.sin(t * w.speed1 + w.phase) +
        0.2 * Math.sin(t * w.speed2 + w.phase * 2.1);
      const dim = i === blinkingWindowIdx ? blinkDimAmount : 0;
      const litFactor = 1 - dim * 0.92;
      w.img.setAlpha(w.baseAlpha * (0.68 + flicker * 0.52) * litFactor);
      const sc = w.baseScale * (0.9 + flicker * 0.2) * (1 - dim * 0.3);
      w.img.setScale(sc);
      if (w.dimOverlay?.active) {
        w.dimOverlay.setAlpha(dim * 0.88);
      }
    }

    // 3b. Diagonal/blade-aligned sheen running along the dragon boy's sword,
    //     followed by a bright star flash on the sword tip (4-10s random interval)
    const sw = anim.swordSheen;
    if (anim.swordSheenImg?.active) {
      if (sw.active) {
        sw.elapsed += dt;
        const rawP = Phaser.Math.Clamp(sw.elapsed / sw.duration, 0, 1);
        const easedP = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;
        const sheenEnv = Math.sin(rawP * Math.PI);
        this.updateSwordSheenTexture(easedP);
        anim.swordSheenImg.setVisible(true);
        anim.swordSheenImg.setAlpha(0.88 * sheenEnv);

        if (!sw.flashTriggered && rawP >= 0.84) {
          sw.flashTriggered = true;
          anim.swordFlash.active = true;
          anim.swordFlash.elapsed = 0;
        }

        if (sw.elapsed >= sw.duration) {
          sw.active = false;
          sw.elapsed = 0;
          sw.cooldown = Phaser.Math.FloatBetween(4, 10);
          anim.swordSheenImg.setVisible(false);
        }
      } else {
        if (anim.swordSheenImg.visible) {
          anim.swordSheenImg.setVisible(false);
        }
        sw.cooldown -= dt;
        if (sw.cooldown <= 0) {
          sw.active = true;
          sw.elapsed = 0;
          sw.flashTriggered = false;
        }
      }
    }

    const sf = anim.swordFlash;
    if (anim.swordFlashImg?.active) {
      if (sf.active) {
        sf.elapsed += dt;
        const u = Phaser.Math.Clamp(sf.elapsed / sf.duration, 0, 1);
        const intensity =
          u < 0.24
            ? Math.sin((u / 0.24) * Math.PI * 0.5)
            : Math.pow(Math.cos(((u - 0.24) / 0.76) * Math.PI * 0.5), 1.5);
        anim.swordFlashImg.setVisible(true);
        anim.swordFlashImg.setAlpha(intensity * 0.98);
        anim.swordFlashImg.setScale(anim.swordFlashBaseScale * (0.2 + intensity * 0.95));
        anim.swordFlashImg.setAngle(u * 54);
        if (sf.elapsed >= sf.duration) {
          sf.active = false;
          anim.swordFlashImg.setVisible(false);
        }
      } else if (anim.swordFlashImg.visible) {
        anim.swordFlashImg.setVisible(false);
      }
    }

    // 4. Stationary "BLAZZY TALES" logo with randomized diagonal light sheen (4-10s delay)
    //    & randomized, less frequent star-like glints/flashes (3-7s delay)
    if (anim.logoContainer?.active) {
      const ls = anim.logoSheen;
      let sheenEnv = 0;

      if (anim.logoSheenImg?.active) {
        if (ls.active) {
          ls.elapsed += dt;
          const rawP = Phaser.Math.Clamp(ls.elapsed / ls.duration, 0, 1);
          const easedP = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;
          sheenEnv = Math.sin(rawP * Math.PI);
          this.updateLogoSheenTexture(easedP);
          anim.logoSheenImg.setVisible(true);
          anim.logoSheenImg.setAlpha(0.76 * sheenEnv);

          if (ls.elapsed >= ls.duration) {
            ls.active = false;
            ls.elapsed = 0;
            ls.cooldown = Phaser.Math.FloatBetween(4, 10);
            anim.logoSheenImg.setVisible(false);
            sheenEnv = 0;
          }
        } else {
          if (anim.logoSheenImg.visible) {
            anim.logoSheenImg.setVisible(false);
          }
          ls.cooldown -= dt;
          if (ls.cooldown <= 0) {
            ls.active = true;
            ls.elapsed = 0;
          }
        }
      }

      if (anim.logoGlow?.active) {
        anim.logoGlow.setAlpha(0.11 + sheenEnv * 0.24);
      }

      // Randomized, less frequent star-like glints/flashes on the logo surface (3-7s between flashes)
      if (anim.logoSparkles.length > 0) {
        anim.logoSparkleCooldown -= dt;
        if (anim.logoSparkleCooldown <= 0) {
          const idleIndices: number[] = [];
          for (let i = 0; i < anim.logoSparkles.length; i++) {
            if (!anim.logoSparkles[i].active) idleIndices.push(i);
          }
          if (idleIndices.length > 0) {
            const filtered =
              idleIndices.length > 1
                ? idleIndices.filter((idx) => idx !== anim.lastLogoSparkleIdx)
                : idleIndices;
            const picked = filtered[Phaser.Math.Between(0, filtered.length - 1)];
            const sp = anim.logoSparkles[picked];
            sp.active = true;
            sp.elapsed = 0;
            anim.lastLogoSparkleIdx = picked;
          }
          anim.logoSparkleCooldown = Phaser.Math.FloatBetween(3.0, 7.0);
        }

        for (const sp of anim.logoSparkles) {
          if (!sp.img.active) continue;
          if (sp.active) {
            sp.elapsed += dt;
            const u = Phaser.Math.Clamp(sp.elapsed / sp.duration, 0, 1);
            // Snappy flash rise (first 26%) followed by smooth luminous fade
            const intensity =
              u < 0.26
                ? Math.sin((u / 0.26) * Math.PI * 0.5)
                : Math.pow(Math.cos(((u - 0.26) / 0.74) * Math.PI * 0.5), 1.55);
            sp.img.setVisible(true);
            sp.img.setAlpha(intensity * 0.98);
            sp.img.setScale(sp.baseScale * (0.18 + intensity * 0.98));
            sp.img.setAngle(sp.rotDir * u * 52);
            if (sp.elapsed >= sp.duration) {
              sp.active = false;
              sp.img.setVisible(false);
            }
          } else if (sp.img.visible) {
            sp.img.setVisible(false);
          }
        }
      }
    }

    // 5. Floating magical golden-cyan fireflies drifting upward & swaying
    for (const f of anim.fireflies) {
      if (!f.img.active) continue;
      f.y -= f.vy * dt;
      if (f.y < f.minY) {
        f.y = f.maxY;
        f.baseX = ((f.baseX + anim.vw * 0.37) % Math.max(1, anim.vw * 0.92)) + anim.vw * 0.04;
      }
      f.x = f.baseX + Math.sin(t * f.swaySpeed + f.phase) * f.swayAmp;
      const pulse = 0.5 + 0.5 * Math.sin(t * f.pulseSpeed + f.pulsePhase);
      // Softly fade near top & bottom wrap boundaries
      const edgeFadeTop = Phaser.Math.Clamp((f.y - f.minY) / 48, 0, 1);
      const edgeFadeBot = Phaser.Math.Clamp((f.maxY - f.y) / 48, 0, 1);
      const edgeFade = Math.min(edgeFadeTop, edgeFadeBot);
      f.img.setPosition(f.x, f.y);
      f.img.setAlpha(f.maxAlpha * (0.28 + pulse * 0.72) * edgeFade);
      f.img.setScale(f.baseScale * (0.78 + pulse * 0.34));
    }

    // 6. Lively idle pulse & glow on the green Play button (pauses smoothly while hovered or pressed)
    if (anim.playBtn?.active && anim.playGlow?.active) {
      const hovered = Boolean(anim.playBtn.getData('hovered'));
      const pressed = Boolean(anim.playBtn.getData('pressed'));
      const playPulse = 0.5 + 0.5 * Math.sin(t * 3.05);
      if (hovered) {
        anim.playGlow.setAlpha(0.7);
        anim.playGlow.setDisplaySize(anim.playGlowBaseW * 1.09, anim.playGlowBaseH * 1.12);
      } else if (pressed) {
        anim.playGlow.setAlpha(0.35);
        anim.playGlow.setDisplaySize(anim.playGlowBaseW * 0.96, anim.playGlowBaseH * 0.96);
      } else {
        anim.playGlow.setAlpha(0.26 + playPulse * 0.46);
        const gScale = 0.96 + playPulse * 0.13;
        anim.playGlow.setDisplaySize(anim.playGlowBaseW * gScale, anim.playGlowBaseH * gScale);
        const btnIdleScale = 0.985 + playPulse * 0.065;
        if (!this.tweens.isTweening(anim.playBtn)) {
          anim.playBtn.setScale(btnIdleScale);
        }
      }
    }
  }

  private updateSwordSheenTexture(progress: number): void {
    const sheenTex = this.textures.exists('title_sword_sheen')
      ? (this.textures.get('title_sword_sheen') as Phaser.Textures.CanvasTexture)
      : undefined;
    if (!sheenTex || typeof sheenTex.getContext !== 'function') return;

    const w = 256;
    const h = 128;
    const ctx = sheenTex.getContext();
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    // Clip strictly to the new sword blade polygon mapped from 2600x1440 [1154..1414] x [777..911]
    ctx.beginPath();
    ctx.moveTo(2.0, 97.4); // hilt top (1156, 879)
    ctx.lineTo(202.8, 1.9); // top shoulder (1360, 779)
    ctx.lineTo(254.0, 1.9); // blade tip (1412, 779)
    ctx.lineTo(222.5, 38.2); // bottom shoulder (1380, 817)
    ctx.lineTo(15.8, 126.1); // hilt bottom (1170, 909)
    ctx.lineTo(21.7, 113.7); // crossguard lower edge (1176, 896)
    ctx.lineTo(27.6, 102.2); // crossguard center point (1182, 884)
    ctx.lineTo(14.8, 101.3); // crossguard upper edge (1169, 883)
    ctx.closePath();
    ctx.clip();

    // Sweep crisp specular glint along the blade axis from hilt (bottom-left) to tip (top-right)
    const startX = -34;
    const startY = 128;
    const endX = 294;
    const endY = -16;
    const bandX = startX + progress * (endX - startX);
    const bandY = startY + progress * (endY - startY);

    ctx.save();
    ctx.translate(bandX, bandY);
    // Perpendicular-angled across the -24 deg up-right blade
    ctx.rotate(-0.36);

    const mainHalfW = 26;
    const mainGrad = ctx.createLinearGradient(-mainHalfW, 0, mainHalfW, 0);
    mainGrad.addColorStop(0, 'rgba(220, 248, 255, 0)');
    mainGrad.addColorStop(0.28, 'rgba(235, 252, 255, 0.48)');
    mainGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
    mainGrad.addColorStop(0.72, 'rgba(235, 252, 255, 0.48)');
    mainGrad.addColorStop(1, 'rgba(220, 248, 255, 0)');
    ctx.fillStyle = mainGrad;
    ctx.fillRect(-mainHalfW, -h * 1.4, mainHalfW * 2, h * 2.8);

    // Secondary narrow specular streak trailing behind the main glint
    const trailOffset = -28;
    const trailHalfW = 6.5;
    const trailGrad = ctx.createLinearGradient(
      trailOffset - trailHalfW,
      0,
      trailOffset + trailHalfW,
      0
    );
    trailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    trailGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.68)');
    trailGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = trailGrad;
    ctx.fillRect(trailOffset - trailHalfW, -h * 1.4, trailHalfW * 2, h * 2.8);
    ctx.restore();

    // Subtle specular catch-light along the central diamond bevel ridge
    const ridgeGlow = ctx.createRadialGradient(bandX, bandY, 2, bandX, bandY, 52);
    ridgeGlow.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    ridgeGlow.addColorStop(0.5, 'rgba(225, 250, 255, 0.25)');
    ridgeGlow.addColorStop(1, 'rgba(225, 250, 255, 0)');
    ctx.strokeStyle = ridgeGlow;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(27.6, 102.2);
    ctx.lineTo(254.0, 1.9);
    ctx.stroke();

    ctx.restore();
    sheenTex.refresh();
  }

  private updateLogoSheenTexture(progress: number): void {
    const sheenTex = this.textures.exists('title_logo_sheen')
      ? (this.textures.get('title_logo_sheen') as Phaser.Textures.CanvasTexture)
      : undefined;
    if (!sheenTex || typeof sheenTex.getContext !== 'function') return;

    const logoSrc = this.textures.exists('title_logo')
      ? (this.textures.get('title_logo').getSourceImage() as CanvasImageSource | undefined)
      : undefined;
    if (!logoSrc) return;

    const size = 256;
    const ctx = sheenTex.getContext();
    ctx.clearRect(0, 0, size, size);

    // Diagonal light sheen sweeping left-to-right across the logo
    const bandCenterX = -84 + progress * (size + 168);
    ctx.save();
    ctx.translate(bandCenterX, size * 0.5);
    ctx.rotate(0.42);

    // Main glossy warm-white sweep band
    const mainHalfW = 40;
    const mainGrad = ctx.createLinearGradient(-mainHalfW, 0, mainHalfW, 0);
    mainGrad.addColorStop(0, 'rgba(255, 250, 210, 0)');
    mainGrad.addColorStop(0.28, 'rgba(255, 250, 214, 0.36)');
    mainGrad.addColorStop(0.5, 'rgba(255, 255, 248, 0.92)');
    mainGrad.addColorStop(0.72, 'rgba(255, 250, 214, 0.36)');
    mainGrad.addColorStop(1, 'rgba(255, 250, 210, 0)');
    ctx.fillStyle = mainGrad;
    ctx.fillRect(-mainHalfW, -size, mainHalfW * 2, size * 2);

    // Narrow secondary specular highlight trailing behind the main band
    const trailOffset = -46;
    const trailHalfW = 11;
    const trailGrad = ctx.createLinearGradient(
      trailOffset - trailHalfW,
      0,
      trailOffset + trailHalfW,
      0
    );
    trailGrad.addColorStop(0, 'rgba(255, 255, 245, 0)');
    trailGrad.addColorStop(0.5, 'rgba(255, 255, 245, 0.58)');
    trailGrad.addColorStop(1, 'rgba(255, 255, 245, 0)');
    ctx.fillStyle = trailGrad;
    ctx.fillRect(trailOffset - trailHalfW, -size, trailHalfW * 2, size * 2);
    ctx.restore();

    // Clip cleanly to the exact silhouette of the "Blazzy Tales" logo
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(logoSrc, 0, 0, size, size);
    ctx.globalCompositeOperation = 'source-over';

    sheenTex.refresh();
  }

  private ensureLevelCompleteEffectTextures(): void {
    if (!this.textures.exists('lc_confetti_rect')) {
      const tex = this.textures.createCanvas('lc_confetti_rect', 24, 14);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 24, 14);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(2, 2, 20, 10, 3);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(3, 3, 18, 3);
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    if (!this.textures.exists('lc_tinsel_strip')) {
      const tex = this.textures.createCanvas('lc_tinsel_strip', 24, 72);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 24, 72);
        // Wavy festive curled ribbon/tinsel strand with bright metallic highlight
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(12, 4);
        ctx.bezierCurveTo(21, 16, 3, 28, 12, 38);
        ctx.bezierCurveTo(21, 48, 3, 58, 12, 68);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(11, 5);
        ctx.bezierCurveTo(19, 16, 4, 28, 11, 38);
        ctx.bezierCurveTo(19, 48, 4, 58, 11, 67);
        ctx.stroke();

        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    for (let i = 0; i < 3; i++) {
      const key = `lc_star_sheen_${i}`;
      if (!this.textures.exists(key)) {
        const tex = this.textures.createCanvas(key, 128, 128);
        if (tex) {
          tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
        }
      }
    }
  }

  private updateLevelCompleteStarSheenTexture(texKey: string, progress: number): void {
    const sheenTex = this.textures.exists(texKey)
      ? (this.textures.get(texKey) as Phaser.Textures.CanvasTexture)
      : undefined;
    if (!sheenTex || typeof sheenTex.getContext !== 'function') return;

    const starSrc = this.textures.exists('lc_star_gold')
      ? (this.textures.get('lc_star_gold').getSourceImage() as CanvasImageSource | undefined)
      : undefined;
    if (!starSrc) return;

    const size = 128;
    const ctx = sheenTex.getContext();
    ctx.clearRect(0, 0, size, size);

    const bandCenterX = -46 + progress * (size + 92);
    ctx.save();
    ctx.translate(bandCenterX, size * 0.5);
    ctx.rotate(0.45);

    const mainHalfW = 24;
    const mainGrad = ctx.createLinearGradient(-mainHalfW, 0, mainHalfW, 0);
    mainGrad.addColorStop(0, 'rgba(255, 250, 210, 0)');
    mainGrad.addColorStop(0.28, 'rgba(255, 250, 214, 0.45)');
    mainGrad.addColorStop(0.5, 'rgba(255, 255, 250, 0.96)');
    mainGrad.addColorStop(0.72, 'rgba(255, 250, 214, 0.45)');
    mainGrad.addColorStop(1, 'rgba(255, 250, 210, 0)');
    ctx.fillStyle = mainGrad;
    ctx.fillRect(-mainHalfW, -size, mainHalfW * 2, size * 2);

    const trailOffset = -26;
    const trailHalfW = 7;
    const trailGrad = ctx.createLinearGradient(
      trailOffset - trailHalfW,
      0,
      trailOffset + trailHalfW,
      0
    );
    trailGrad.addColorStop(0, 'rgba(255, 255, 245, 0)');
    trailGrad.addColorStop(0.5, 'rgba(255, 255, 245, 0.65)');
    trailGrad.addColorStop(1, 'rgba(255, 255, 245, 0)');
    ctx.fillStyle = trailGrad;
    ctx.fillRect(trailOffset - trailHalfW, -size, trailHalfW * 2, size * 2);
    ctx.restore();

    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(starSrc, 0, 0, size, size);
    ctx.globalCompositeOperation = 'source-over';

    sheenTex.refresh();
  }

  private updateLevelCompleteAnimations(dt: number): void {
    const anim = this.levelCompleteAnimState;
    if (!anim) return;
    anim.elapsed += dt;
    const t = anim.elapsed;

    // 1. Falling colorful confetti pieces
    for (const c of anim.confetti) {
      if (!c.img.active) continue;
      c.y += c.vy * dt;
      c.x += c.vx * dt;
      if (c.y > anim.vh + 32) {
        c.y = -Phaser.Math.FloatBetween(18, 90);
        c.x = Phaser.Math.FloatBetween(0, anim.vw);
      }
      if (c.x < -30) c.x = anim.vw + 24;
      if (c.x > anim.vw + 30) c.x = -24;

      const drawX = c.x + Math.sin(t * c.swaySpeed + c.phase) * c.swayAmp;
      const flip = Math.cos(t * c.flipSpeed + c.flipPhase);
      c.img.setPosition(drawX, c.y);
      c.img.setAngle(c.img.angle + c.rotSpeed * dt);
      c.img.setScale(c.baseScaleX, c.baseScaleY * (0.18 + Math.abs(flip) * 0.82));
    }

    // 2. Falling festive tinsel / streamers (мишура)
    for (const ts of anim.tinsel) {
      if (!ts.img.active) continue;
      ts.y += ts.vy * dt;
      if (ts.y > anim.vh + 64) {
        ts.y = -Phaser.Math.FloatBetween(40, 140);
        ts.x = Phaser.Math.FloatBetween(0, anim.vw);
      }
      const drawX = ts.x + Math.sin(t * ts.swaySpeed + ts.phase) * ts.swayAmp;
      const swayAngle = Math.sin(t * ts.rotSpeed + ts.phase) * ts.rotAmp;
      const shimmer = 0.62 + 0.38 * Math.sin(t * ts.shimmerSpeed + ts.phase * 1.7);
      ts.img.setPosition(drawX, ts.y);
      ts.img.setAngle(swayAngle);
      ts.img.setAlpha(ts.baseAlpha * shimmer);
    }

    // 3. Per-star diagonal sheen sweep & sparkle flashes (same logic as main menu logo!)
    for (const st of anim.stars) {
      if (!st.ready) continue;

      if (st.sheenImg?.active) {
        if (st.sheenActive) {
          st.sheenElapsed += dt;
          const rawP = Phaser.Math.Clamp(st.sheenElapsed / st.sheenDuration, 0, 1);
          const easedP = rawP < 0.5 ? 2 * rawP * rawP : 1 - Math.pow(-2 * rawP + 2, 2) / 2;
          const sheenEnv = Math.sin(rawP * Math.PI);
          this.updateLevelCompleteStarSheenTexture(st.sheenTexKey, easedP);
          st.sheenImg.setVisible(true);
          st.sheenImg.setAlpha(0.84 * sheenEnv);

          if (st.sheenElapsed >= st.sheenDuration) {
            st.sheenActive = false;
            st.sheenElapsed = 0;
            st.sheenCooldown = Phaser.Math.FloatBetween(2.8, 5.8);
            st.sheenImg.setVisible(false);
          }
        } else {
          if (st.sheenImg.visible) {
            st.sheenImg.setVisible(false);
          }
          st.sheenCooldown -= dt;
          if (st.sheenCooldown <= 0) {
            st.sheenActive = true;
            st.sheenElapsed = 0;
          }
        }
      }

      if (st.sparkles.length > 0) {
        st.sparkleCooldown -= dt;
        if (st.sparkleCooldown <= 0) {
          const idleIndices: number[] = [];
          for (let i = 0; i < st.sparkles.length; i++) {
            if (!st.sparkles[i].active) idleIndices.push(i);
          }
          if (idleIndices.length > 0) {
            const filtered =
              idleIndices.length > 1
                ? idleIndices.filter((idx) => idx !== st.lastSparkleIdx)
                : idleIndices;
            const picked = filtered[Phaser.Math.Between(0, filtered.length - 1)];
            const sp = st.sparkles[picked];
            sp.active = true;
            sp.elapsed = 0;
            st.lastSparkleIdx = picked;
          }
          st.sparkleCooldown = Phaser.Math.FloatBetween(1.4, 3.4);
        }

        for (const sp of st.sparkles) {
          if (!sp.img.active) continue;
          if (sp.active) {
            sp.elapsed += dt;
            const u = Phaser.Math.Clamp(sp.elapsed / sp.duration, 0, 1);
            const intensity =
              u < 0.26
                ? Math.sin((u / 0.26) * Math.PI * 0.5)
                : Math.pow(Math.cos(((u - 0.26) / 0.74) * Math.PI * 0.5), 1.55);
            sp.img.setVisible(true);
            sp.img.setAlpha(intensity * 0.98);
            sp.img.setScale(sp.baseScale * (0.2 + intensity * 0.96));
            sp.img.setAngle(sp.rotDir * u * 54);
            if (sp.elapsed >= sp.duration) {
              sp.active = false;
              sp.img.setVisible(false);
            }
          } else if (sp.img.visible) {
            sp.img.setVisible(false);
          }
        }
      }
    }
  }

  private preloadExtraEpisodeBosses(): void {
    if (this.load.isLoading()) return;
    this.load.maxParallelDownloads = 2;
    let queued = 0;
    for (const pose of LEVEL_COMPLETE_POSES) {
      if (!this.textures.exists(pose.key)) {
        this.load.image(pose.key, pose.path);
        queued++;
      }
    }

    for (const pose of BOSS_DEFEAT_POSES) {
      if (!this.textures.exists(pose.key)) {
        this.load.image(pose.key, pose.path);
        queued++;
      }
    }

    for (const pose of LEVEL_FAIL_POSES) {
      if (!this.textures.exists(pose.key)) {
        this.load.image(pose.key, pose.path);
        queued++;
      }
    }

    for (let ep = 2; ep <= EPISODE_COUNT; ep++) {
      const normalKey = `selector_boss_ep${ep}`;
      const defeatedKey = `selector_boss_ep${ep}_defeated`;
      if (!this.textures.exists(normalKey)) {
        this.load.image(normalKey, `assets/ui/${normalKey}.png`);
        queued++;
      }
      if (!this.textures.exists(defeatedKey)) {
        this.load.image(defeatedKey, `assets/ui/${defeatedKey}.png`);
        queued++;
      }
    }
    if (queued === 0) return;

    const onFileComplete = (key: string) => {
      if (this.textures.exists(key)) {
        this.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
      if (
        key.startsWith('selector_boss_ep') &&
        (this.hudState.screen === 'selector' || this.hudState.screen === 'level_clear')
      ) {
        this.renderOverlay();
      } else if (
        (key.startsWith('lc_blazzy_pose_') ||
          key.startsWith('lc_boss_defeat_pose_') ||
          key === 'lc_boss_victory_en') &&
        this.hudState.screen === 'level_clear'
      ) {
        this.renderOverlay();
      } else if (key.startsWith('lf_blazzy_pose_') && this.hudState.screen === 'gameover') {
        this.renderOverlay();

      }
    };
    this.load.on('filecomplete-image', onFileComplete);
    this.load.once('complete', () => {
      this.load.off('filecomplete-image', onFileComplete);
      if (
        this.hudState.screen === 'selector' ||
        this.hudState.screen === 'level_clear' ||
        this.hudState.screen === 'gameover'
      ) {
        this.renderOverlay();

      }
    });
    this.load.start();
  }

  private getOverlayTitleFontPx(vw: number, vh: number): number {
    return Math.round(Phaser.Math.Clamp(Math.min(vw, vh) * 0.092, 34, 60));
  }

  private createLevelIntro(): void {
    this.levelIntroDim = this.add
      .rectangle(0, 0, 1280, 720, SCREEN_DIM_COLOR, 1)
      .setOrigin(0.5, 0.5)
      .setAlpha(0)
      .setVisible(false)
      .setDepth(178);

    this.levelIntroContainer = this.add.container(0, 0).setDepth(180).setVisible(false);

    this.levelIntroLine1 = this.add
      .text(0, -24, '', {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '30px',
        color: '#ffe885',
        stroke: '#152820',
        strokeThickness: 6,
        align: 'center',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setShadow(0, 3, 'rgba(0, 0, 0, 0.55)', 6, false, true);

    this.levelIntroLine2 = this.add
      .text(0, 26, '', {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '44px',
        color: '#fffdf2',
        stroke: '#152820',
        strokeThickness: 7,
        align: 'center',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setShadow(0, 4, 'rgba(0, 0, 0, 0.6)', 8, false, true);

    this.levelIntroContainer.add([this.levelIntroLine1, this.levelIntroLine2]);
  }

  private getScaledSfxVolume(baseVolume: number): number {
    const sfxVol = this.hudState.sfxVolume ?? 0.15;
    if (sfxVol <= 0.001) return 0;
    return Phaser.Math.Clamp(baseVolume * (sfxVol / 0.5), 0, 1);
  }

  private playUiSfx(key: string, volume = 0.5): void {
    gameBus.emit('ui:unlock-audio');
    const eff = this.getScaledSfxVolume(volume);
    if (this.hudState.muted || eff <= 0.001) return;
    if (
      key === 'sfx_stone_place' ||
      key === 'sfx_sword_fanfare' ||
      key === 'sfx_stone_slab_drop'
    ) {
      const ctx = (this.sound as unknown as { context?: AudioContext }).context;
      if (ctx) {
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
        if (ctx.state === 'running') {
          try {
            if (key === 'sfx_sword_fanfare') {
              playProceduralSwordFanfare(ctx, eff);
            } else if (key === 'sfx_stone_slab_drop') {
              playProceduralStoneSlabDrop(ctx, eff);
            } else {
              playProceduralStonePlace(ctx, eff);
            }
          } catch {
            // Ignore audio synthesis errors before unlock
          }
        }
      }
      return;
    }
    if (this.cache.audio.exists(key)) {
      try {
        this.sound.play(key, { volume: eff });
      } catch {
        // Ignore before audio unlock
      }
    }
  }

  private createTopHud(): void {
    // Top-left frosted cyan-white pill + dark-slate inner slots matching the new Level UI mockup
    this.leftPlate = this.add
      .nineslice(0, 0, 'hud_pill_outer', undefined, 538, 82, 41, 41, 0, 0)
      .setOrigin(0, 0.5);

    this.heartSlot = this.add
      .nineslice(0, 0, 'hud_pill_slot', undefined, 94, 48, 22, 22, 0, 0)
      .setOrigin(0, 0.5);
    this.starSlot = this.add
      .nineslice(0, 0, 'hud_pill_slot', undefined, 121, 48, 22, 22, 0, 0)
      .setOrigin(0, 0.5);
    this.coinSlot = this.add
      .nineslice(0, 0, 'hud_pill_slot', undefined, 122, 48, 22, 22, 0, 0)
      .setOrigin(0, 0.5);
    this.keySlot = this.add
      .nineslice(0, 0, 'hud_pill_slot', undefined, 54, 48, 22, 22, 0, 0)
      .setOrigin(0, 0.5)
      .setVisible(false);

    const hudNumStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: "'Baloo Cyrillic', sans-serif",
      fontStyle: '400',
      fontSize: '18px',
      color: '#ffffff',
    };

    this.heartIcon = this.add.image(0, 0, 'hud_heart').setOrigin(0.5, 0.5);
    this.livesText = this.add
      .text(0, 0, '3', hudNumStyle)
      .setOrigin(0.5, 0.5)
      .setShadow(0, 1, 'rgba(0, 0, 0, 0.35)', 2, false, true);

    this.starIcon = this.add.image(0, 0, 'hud_star').setOrigin(0.5, 0.5);
    this.starsText = this.add
      .text(0, 0, '0/3', hudNumStyle)
      .setOrigin(0.5, 0.5)
      .setShadow(0, 1, 'rgba(0, 0, 0, 0.35)', 2, false, true);

    this.coinIcon = this.add.image(0, 0, 'hud_coin').setOrigin(0.5, 0.5);
    this.coinsText = this.add
      .text(0, 0, '0', hudNumStyle)
      .setOrigin(0.5, 0.5)
      .setShadow(0, 1, 'rgba(0, 0, 0, 0.35)', 2, false, true);

    this.keyBadgeIcon = this.add.image(0, 0, 'hud_key_empty').setOrigin(0.5, 0.5);

    // Interactive cheat zones (tap = +1/+1/+10, press & hold = -1/-1/-10)
    this.heartCheatZone = this.createCheatZone('heart');
    this.starCheatZone = this.createCheatZone('star');
    this.coinCheatZone = this.createCheatZone('coin');

    // Boss HP bar (single top row, 10 discrete segments on matching frosted pill)
    this.bossBarContainer = this.add.container(0, 0).setVisible(false);
    this.bossBarPlate = this.add
      .nineslice(0, 0, 'hud_pill_outer', undefined, 320, 82, 41, 41, 0, 0)
      .setOrigin(0, 0.5);
    this.bossBarFill = this.add.graphics();
    this.bossNameText = this.add
      .text(0, 0, 'Thunderhorn', {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '16px',
        color: '#2d3b44',
      })
      .setOrigin(0, 0.5);
    this.bossBarContainer.add([
      this.bossBarPlate,
      this.bossBarFill,
      this.bossNameText,
    ]);

    // Top-right circular frosted Settings gear button
    this.settingsBtn = this.createCircleIconButton(() => gameBus.emit('ui:open-level-settings'));

    this.hudContainer.add([
      this.leftPlate,
      this.heartSlot,
      this.starSlot,
      this.coinSlot,
      this.keySlot,
      this.heartIcon,
      this.livesText,
      this.starIcon,
      this.starsText,
      this.coinIcon,
      this.coinsText,
      this.keyBadgeIcon,
      this.heartCheatZone,
      this.starCheatZone,
      this.coinCheatZone,
      this.bossBarContainer,
      this.settingsBtn,
    ]);
  }

  private createCheatZone(kind: 'heart' | 'star' | 'coin'): Phaser.GameObjects.Zone {
    const zone = this.add.zone(0, 0, 48, 42).setOrigin(0.5, 0.5);
    zone.setInteractive({ useHandCursor: true });

    zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.hudState.screen !== 'playing') return;
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 300);
      this.startCheatPress(kind, pointer.id);
    });

    zone.on('pointerout', (pointer: Phaser.Input.Pointer) => {
      if (this.activeCheat && this.activeCheat.pointerId === pointer.id) {
        this.cancelActiveCheat();
      }
    });

    return zone;
  }

  private getCheatIcon(kind: 'heart' | 'star' | 'coin'): Phaser.GameObjects.Image {
    if (kind === 'heart') return this.heartIcon;
    if (kind === 'star') return this.starIcon;
    return this.coinIcon;
  }

  private pulseCheatIcon(kind: 'heart' | 'star' | 'coin', grow: boolean): void {
    const icon = this.getCheatIcon(kind);
    if (!icon?.active) return;
    this.tweens.killTweensOf(icon);
    const baseScale = (icon.getData('baseScale') as number) || icon.scaleX || 0.34;
    const mult = grow ? 1.28 : 0.84;
    icon.setScale(baseScale);
    this.tweens.add({
      targets: icon,
      scaleX: baseScale * mult,
      scaleY: baseScale * mult,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private startCheatPress(kind: 'heart' | 'star' | 'coin', pointerId: number): void {
    this.cancelActiveCheat();
    this.activeCheat = { kind, pointerId, heldTriggered: false };

    const icon = this.getCheatIcon(kind);
    if (icon?.active) {
      const baseScale = (icon.getData('baseScale') as number) || icon.scaleX || 0.34;
      this.tweens.killTweensOf(icon);
      icon.setScale(baseScale * 0.88);
    }

    const negDelta = kind === 'coin' ? -1000 : -1;
    this.cheatHoldTimer = this.time.delayedCall(400, () => {
      if (!this.activeCheat || this.activeCheat.kind !== kind || this.activeCheat.pointerId !== pointerId) {
        return;
      }
      if (this.hudState.screen !== 'playing') {
        this.cancelActiveCheat();
        return;
      }
      this.activeCheat.heldTriggered = true;
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
      gameBus.emit('ui:cheat-delta', kind, negDelta);
      this.pulseCheatIcon(kind, false);

      this.cheatRepeatTimer = this.time.addEvent({
        delay: 180,
        loop: true,
        callback: () => {
          if (
            !this.activeCheat ||
            this.activeCheat.kind !== kind ||
            this.activeCheat.pointerId !== pointerId ||
            this.hudState.screen !== 'playing'
          ) {
            this.cancelActiveCheat();
            return;
          }
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          gameBus.emit('ui:cheat-delta', kind, negDelta);
          this.pulseCheatIcon(kind, false);
        },
      });
    });
  }

  private onGlobalPointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (this.activeSliderDrag && this.activeSliderDrag.pointerId === pointer.id) {
      if (pointer.isDown) {
        this.activeSliderDrag.updateFromClientX(pointer.worldX);
      } else {
        this.activeSliderDrag = null;
      }
    }
  };

  private onGlobalPointerUp = (pointer: Phaser.Input.Pointer): void => {
    if (this.activeSliderDrag && this.activeSliderDrag.pointerId === pointer.id) {
      const kind = this.activeSliderDrag.kind;
      this.activeSliderDrag = null;
      if (kind === 'sfx') {
        this.playUiSfx('sfx_click', 0.45);
      }
    }
    if (this.selectorCoinCheat && this.selectorCoinCheat.pointerId === pointer.id) {
      const { heldTriggered } = this.selectorCoinCheat;
      this.cancelSelectorCoinCheat();
      if (
        !heldTriggered &&
        (this.hudState.screen === 'selector' || this.hudState.screen === 'character')
      ) {
        gameBus.emit('ui:cheat-delta', 'coin', 1000);
        this.pulseSelectorCoinHud(true);
      }
    }
    if (!this.activeCheat || this.activeCheat.pointerId !== pointer.id) return;
    const { kind, heldTriggered } = this.activeCheat;
    this.cancelActiveCheat();
    if (!heldTriggered && this.hudState.screen === 'playing') {
      const posDelta = kind === 'coin' ? 1000 : 1;
      gameBus.emit('ui:cheat-delta', kind, posDelta);
      this.pulseCheatIcon(kind, true);
    }
  };

  private cancelActiveCheat = (): void => {
    if (this.cheatHoldTimer) {
      this.cheatHoldTimer.remove(false);
      this.cheatHoldTimer = undefined;
    }
    if (this.cheatRepeatTimer) {
      this.cheatRepeatTimer.remove(false);
      this.cheatRepeatTimer = undefined;
    }
    if (this.activeCheat) {
      const icon = this.getCheatIcon(this.activeCheat.kind);
      if (icon?.active) {
        const baseScale = (icon.getData('baseScale') as number) || icon.scaleX || 0.34;
        this.tweens.killTweensOf(icon);
        icon.setScale(baseScale);
      }
      this.activeCheat = null;
    }
  };

  private pulseSelectorCoinHud(grow: boolean): void {
    const hud = this.selectorCoinHud;
    if (!hud || !hud.coinIcon.active) return;
    const baseScale = hud.coinBaseScale;
    this.tweens.killTweensOf(hud.coinIcon);
    hud.coinIcon.setScale(baseScale);
    const mult = grow ? 1.24 : 0.84;
    this.tweens.add({
      targets: hud.coinIcon,
      scaleX: baseScale * mult,
      scaleY: baseScale * mult,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private startSelectorCoinCheat(pointerId: number): void {
    this.cancelSelectorCoinCheat();
    this.selectorCoinCheat = { pointerId, heldTriggered: false };
    this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 300);

    const hud = this.selectorCoinHud;
    if (hud && hud.coinIcon.active) {
      this.tweens.killTweensOf(hud.coinIcon);
      hud.coinIcon.setScale(hud.coinBaseScale * 0.88);
    }

    this.selectorCoinHoldTimer = this.time.delayedCall(400, () => {
      if (!this.selectorCoinCheat || this.selectorCoinCheat.pointerId !== pointerId) {
        return;
      }
      if (this.hudState.screen !== 'selector' && this.hudState.screen !== 'character') {
        this.cancelSelectorCoinCheat();
        return;
      }
      this.selectorCoinCheat.heldTriggered = true;
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
      gameBus.emit('ui:cheat-delta', 'coin', -1000);
      this.pulseSelectorCoinHud(false);

      this.selectorCoinRepeatTimer = this.time.addEvent({
        delay: 180,
        loop: true,
        callback: () => {
          const activePtr = this.input.manager.pointers.find((p) => p.id === pointerId);
          if (
            !this.selectorCoinCheat ||
            this.selectorCoinCheat.pointerId !== pointerId ||
            (this.hudState.screen !== 'selector' && this.hudState.screen !== 'character') ||
            (activePtr && !activePtr.isDown)
          ) {
            this.cancelSelectorCoinCheat();
            return;
          }
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          gameBus.emit('ui:cheat-delta', 'coin', -1000);
          this.pulseSelectorCoinHud(false);
        },
      });
    });
  }

  private cancelSelectorCoinCheat = (): void => {
    if (this.selectorCoinHoldTimer) {
      this.selectorCoinHoldTimer.remove(false);
      this.selectorCoinHoldTimer = undefined;
    }
    if (this.selectorCoinRepeatTimer) {
      this.selectorCoinRepeatTimer.remove(false);
      this.selectorCoinRepeatTimer = undefined;
    }
    if (this.selectorCoinCheat) {
      const hud = this.selectorCoinHud;
      if (hud && hud.coinIcon.active) {
        this.tweens.killTweensOf(hud.coinIcon);
        hud.coinIcon.setScale(hud.coinBaseScale);
      }
      this.selectorCoinCheat = null;
    }
  };

  private updateSelectorCoinHud(coins: number): void {
    const hud = this.selectorCoinHud;
    if (!hud || !hud.container.active || !hud.countText.active || !hud.pillBg.active) return;
    hud.countText.setText(`${Math.max(0, Math.floor(coins))}`);
    const neededNativeW = Math.max(343, Math.ceil(152 + hud.countText.width / hud.pillScale + 58));
    hud.pillBg.setSize(neededNativeW, 147);
    const displayW = neededNativeW * hud.pillScale;
    hud.container.setPosition(hud.pillRightX - displayW * 0.5, hud.pillCy);
    const textCenterNativeX = (150 + (neededNativeW - 50)) * 0.5;
    hud.countText.setPosition((textCenterNativeX - neededNativeW * 0.5) * hud.pillScale, 0);
    const coinLocalX = (86.5 - neededNativeW * 0.5) * hud.pillScale;
    if (hud.coinIcon.active) {
      hud.coinIcon.setPosition(coinLocalX, 0);
    }
    hud.coinHitZone.setPosition(coinLocalX, 0);
  }

  private createCircleIconButton(
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const img = this.add.image(0, 0, 'hud_btn_settings').setOrigin(0.5, 0.5);
    this.settingsBtnImg = img;

    c.add([img]);
    c.setSize(this.topBtnSize, this.topBtnSize);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => {
      this.settingsBtnHovered = true;
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1.07, scaleY: 1.07, duration: 90, ease: 'Quad.easeOut' });
      this.redrawCircleButtons();
    });
    c.on('pointerout', () => {
      this.settingsBtnHovered = false;
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Quad.easeOut' });
      this.redrawCircleButtons();
    });
    c.on('pointerdown', () => {
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
      this.tweens.killTweensOf(c);
      c.setScale(0.86);
      this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 130, ease: 'Back.easeOut' });
      onClick();
    });
    return c;
  }

  private redrawCircleButtons(): void {
    // 112x112 centered textures where visual glass circle diameter is ~71px
    const drawSize = Math.round(this.topBtnSize * (112 / 71));
    if (this.settingsBtnImg?.active) {
      this.settingsBtnImg.setDisplaySize(drawSize, drawSize);
      if (this.settingsBtnHovered) {
        this.settingsBtnImg.setTint(0xf5fbff);
      } else {
        this.settingsBtnImg.clearTint();
      }
    }
  }

  private createDesktopFireButton(): void {
    this.desktopFireContainer = this.add.container(0, 0).setVisible(false);
    this.desktopFireImg = this.add
      .image(0, 0, 'touch_btn_fire')
      .setOrigin(0.5, 0.5)
      .setDisplaySize(this.desktopFireRadius * 2.08, this.desktopFireRadius * 2.08);
    this.desktopFireGfx = this.add.graphics();
    this.desktopFireLabel = this.add
      .text(0, 0, '', {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '18px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setShadow(0, 1, 'rgba(0, 0, 0, 0.45)', 3, false, true);
    const hit = this.add.circle(0, 0, this.desktopFireRadius, 0x000000, 0);
    this.desktopFireContainer.add([
      hit,
      this.desktopFireImg,
      this.desktopFireGfx,
      this.desktopFireLabel,
    ]);
    this.desktopFireContainer.setSize(this.desktopFireRadius * 2, this.desktopFireRadius * 2);
    this.desktopFireContainer.setInteractive({ useHandCursor: true });
    this.desktopFireContainer.on('pointerdown', () => {
      if (
        this.hudState.screen === 'playing' &&
        this.hudState.flameCooldown <= 0 &&
        performance.now() >= this.touchInputBlockUntil
      ) {
        this.tweens.killTweensOf(this.desktopFireContainer);
        this.desktopFireContainer.setScale(0.86);
        this.tweens.add({
          targets: this.desktopFireContainer,
          scaleX: 1,
          scaleY: 1,
          duration: 130,
          ease: 'Back.easeOut',
        });
        gameBus.emit('ui:fire-flame');
      }
    });
    this.hudContainer.add(this.desktopFireContainer);
  }

  private makePillButton(
    w: number,
    h: number,
    labelStr: string,
    onClick: () => void,
    fill = 0x2c4738,
    border = 0xe8c47c
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.graphics();
    const drawBg = (color: number) => {
      bg.clear();
      bg.fillStyle(0x1b120c, 0.7);
      bg.fillRoundedRect(-w * 0.5 + 2, -h * 0.5 + 3, w, h, 8);
      bg.fillStyle(color, 0.96);
      bg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 8);
      bg.lineStyle(2, border, 1);
      bg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 8);
    };
    drawBg(fill);

    const lbl = this.add
      .text(0, 1, labelStr, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: w > 130 ? '19px' : '15px',
        color: '#fff9e6',
      })
      .setOrigin(0.5)
      .setName('label');

    const hitRect = this.add.rectangle(0, 0, w, h, 0x000000, 0);

    c.add([hitRect, bg, lbl]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    let pressed = false;
    let actionPending = false;
    c.on('pointerover', () => {
      drawBg(Phaser.Display.Color.ValueToColor(fill).brighten(18).color);
      if (!pressed) {
        this.tweens.killTweensOf(c);
        this.tweens.add({ targets: c, scaleX: 1.04, scaleY: 1.04, duration: 90, ease: 'Quad.easeOut' });
      }
    });
    c.on('pointerout', () => {
      pressed = false;
      drawBg(fill);
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 95, ease: 'Quad.easeOut' });
    });
    c.on('pointerdown', () => {
      if (actionPending) return;
      pressed = true;
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 0.9, scaleY: 0.9, duration: 55, ease: 'Quad.easeOut' });
    });
    c.on('pointerup', () => {
      if (!pressed || actionPending) return;
      pressed = false;
      actionPending = true;
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 85, ease: 'Back.easeOut' });
      this.time.delayedCall(85, () => {
        actionPending = false;
        onClick();
      });
    });
    return c;
  }

  private detectTouchDevice(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      (navigator.maxTouchPoints ?? 0) > 0 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches)
    );
  }

  private createTouchControls(): void {
    this.touchZoneGfx = this.add.graphics();
    this.joyBaseImg = this.add.image(0, 0, 'touch_dpad_base').setOrigin(0.5, 0.5);
    this.joyKnobImg = this.add.image(0, 0, 'touch_dpad_knob').setOrigin(0.5, 0.5);
    this.fireBtnImg = this.add.image(0, 0, 'touch_btn_fire').setOrigin(0.5, 0.5);
    this.fireCdGfx = this.add.graphics();
    this.jumpBtnImg = this.add.image(0, 0, 'touch_btn_jump').setOrigin(0.5, 0.5);

    this.fireBtnLabel = this.add
      .text(0, 0, '', {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '20px',
        color: '#ffffff',
        padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5)
      .setShadow(0, 1, 'rgba(0, 0, 0, 0.45)', 3, false, true);

    this.touchContainer.add([
      this.touchZoneGfx,
      this.joyBaseImg,
      this.joyKnobImg,
      this.fireBtnImg,
      this.fireCdGfx,
      this.jumpBtnImg,
      this.fireBtnLabel,
    ]);
    this.touchContainer.setVisible(false);
  }

  private clearAllTouchPointers = (): void => {
    this.movePointerId = null;
    this.actionPointers.clear();
    resetTouchInput();
    this.redrawTouchControls();
  };

  private mapTouchCoords(touch: Touch): { x: number; y: number } {
    const canvas = this.game.canvas;
    if (!canvas) return { x: touch.clientX, y: touch.clientY };
    const rect = canvas.getBoundingClientRect();
    const { width: vw, height: vh } = getLogicalSize(this);
    const scaleX = vw / Math.max(1, rect.width);
    const scaleY = vh / Math.max(1, rect.height);
    return {
      x: (touch.clientX - rect.left) * scaleX,
      y: (touch.clientY - rect.top) * scaleY,
    };
  }

  private onDomTouchStart = (e: TouchEvent): void => {
    if (!this.touchModeActive) {
      this.touchModeActive = true;
      this.relayoutTouchControls();
    }
    if (this.hudState.screen !== 'playing') return;
    if (performance.now() < this.touchInputBlockUntil) {
      if (e.cancelable) e.preventDefault();
      return;
    }

    const { width: vw } = getLogicalSize(this);
    let handledAny = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const pos = this.mapTouchCoords(touch);
      if (pos.y < this.touchZoneTop) continue;

      handledAny = true;
      if (pos.x <= vw * 0.49) {
        if (this.movePointerId === null) {
          this.movePointerId = touch.identifier;
          this.joyOriginX = pos.x;
          this.joyOriginY = pos.y;
          this.joyKnobX = pos.x;
          this.joyKnobY = pos.y;
          this.updateMoveFromKnob();
        }
      } else {
        const action: 'fire' | 'jump' = pos.y < this.touchSplitY ? 'fire' : 'jump';
        this.actionPointers.set(touch.identifier, action);
        this.syncActionButtons();
      }
    }

    if (handledAny) {
      if (e.cancelable) e.preventDefault();
      this.redrawTouchControls();
    }
  };

  private onDomTouchMove = (e: TouchEvent): void => {
    if (this.hudState.screen !== 'playing' || this.movePointerId === null) return;

    let movedJoystick = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier !== this.movePointerId) continue;

      const pos = this.mapTouchCoords(touch);
      const dx = pos.x - this.joyOriginX;
      const dy = pos.y - this.joyOriginY;
      const dist = Math.hypot(dx, dy);
      if (dist > this.joyRadius && dist > 0) {
        const scale = this.joyRadius / dist;
        this.joyKnobX = this.joyOriginX + dx * scale;
        this.joyKnobY = this.joyOriginY + dy * scale;
      } else {
        this.joyKnobX = pos.x;
        this.joyKnobY = pos.y;
      }
      this.updateMoveFromKnob();
      movedJoystick = true;
    }

    if (movedJoystick) {
      if (e.cancelable) e.preventDefault();
      this.redrawTouchControls();
    }
  };

  private onDomTouchEnd = (e: TouchEvent): void => {
    let changed = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === this.movePointerId) {
        this.movePointerId = null;
        touchInputState.moveX = 0;
        changed = true;
      }
      if (this.actionPointers.has(touch.identifier)) {
        this.actionPointers.delete(touch.identifier);
        this.syncActionButtons();
        changed = true;
      }
    }

    if (changed) {
      if (e.cancelable) e.preventDefault();
      this.redrawTouchControls();
    }
  };

  private updateMoveFromKnob(): void {
    const dx = this.joyKnobX - this.joyOriginX;
    const deadzone = 8;
    if (Math.abs(dx) <= deadzone) {
      touchInputState.moveX = 0;
    } else {
      touchInputState.moveX = dx < 0 ? -1 : 1;
    }
  }

  private syncActionButtons(): void {
    let fire = false;
    let jump = false;
    for (const action of this.actionPointers.values()) {
      if (action === 'fire') fire = true;
      else jump = true;
    }
    touchInputState.flameDown = fire;
    touchInputState.jumpDown = jump;
  }

  private onHudUpdate(state: HudState): void {
    const prevState = this.hudState;
    const prevScreen = prevState.screen;
    const prevLives = prevState.lives;
    const prevLevel = prevState.levelIndex;
    this.hudState = state;
    if (state.screen === 'selector' && prevScreen !== 'selector') this.preloadExtraEpisodeBosses();
    if (state.screen !== 'playing') {
      this.clearAllTouchPointers();
      this.cancelActiveCheat();
      this.cancelLevelIntro();
    } else if (prevScreen !== 'playing' || prevLevel !== state.levelIndex) {
      this.clearAllTouchPointers();
      this.cancelActiveCheat();
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
    }
    if (state.screen !== 'selector' && state.screen !== 'character') {
      this.cancelSelectorCoinCheat();
    }
    if (prevScreen !== 'character' && state.screen === 'character') {
      this.characterActiveTab = 'flame';
      this.characterLastUpgradedId = null;
      this.characterAnimElapsed = 0;
    }
    if (
      !state.hasKey ||
      state.screen === 'selector' ||
      state.screen === 'title' ||
      state.screen === 'character' ||
      prevLevel !== state.levelIndex
    ) {
      this.cancelFlyingKey();
    }
    if (
      state.screen === 'selector' ||
      state.screen === 'title' ||
      state.screen === 'settings' ||
      state.screen === 'character' ||
      prevLevel !== state.levelIndex
    ) {
      this.cancelFlyingCoins();
    }
    this.refreshHudValues(prevLives);
    this.relayout();
    if (
      prevScreen === 'selector' &&
      state.screen === 'selector' &&
      this.selectorCoinHud &&
      prevState.episodeIndex === state.episodeIndex &&
      prevState.language === state.language &&
      prevState.unlockedLevel === state.unlockedLevel &&
      prevState.completedLevels.length === state.completedLevels.length &&
      prevState.episodeStars === state.episodeStars &&
      Boolean(prevState.shouldPlayChestOpen) === Boolean(state.shouldPlayChestOpen) &&
      Boolean(prevState.episodeChestOpened) === Boolean(state.episodeChestOpened)
    ) {
      this.updateSelectorCoinHud(state.coins);
      return;
    }
    if (
      prevScreen === 'character' &&
      state.screen === 'character' &&
      this.selectorCoinHud &&
      prevState.language === state.language
    ) {
      this.updateSelectorCoinHud(state.coins);
      const justUpgraded = this.characterLastUpgradedId;
      this.characterLastUpgradedId = null;
      this.characterPanelRebuildFn?.(justUpgraded);
      return;
    }
    if (prevScreen === 'dungeon' && state.screen === 'dungeon') {
      if (this.dungeonController?.syncState(state)) {
        return;
      }
    }
    if (prevScreen !== state.screen || state.screen !== 'playing') {
      this.renderOverlay();
    }
  }

  private onLevelIntro(levelId: number, episodeNum?: number): void {
    this.cancelLevelIntro();
    const epNum = episodeNum ?? this.hudState.episodeIndex + 1;
    const { line1, line2 } = getLevelIntroLines(levelId, this.hudState.language, epNum);
    this.levelIntroLine1.setText(line1);
    this.levelIntroLine2.setText(line2);
    this.levelIntroActive = true;

    const { width: vw, height: vh } = syncUiCamera(this);
    this.relayoutLevelIntro(vw, vh);

    this.levelIntroDim.setVisible(true).setAlpha(0);
    this.levelIntroContainer.setVisible(true).setScale(0.25).setAlpha(0);

    // Shared screen dim so text stands out clearly
    this.tweens.add({
      targets: this.levelIntroDim,
      alpha: SCREEN_DIM_ALPHA,
      duration: 280,
      ease: 'Quad.easeOut',
    });

    // Scale-in text
    this.tweens.add({
      targets: this.levelIntroContainer,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 360,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (!this.levelIntroActive) return;
        // Hold for 2 seconds, then scale-out and fade dim
        this.levelIntroHoldTimer = this.time.delayedCall(2000, () => {
          if (!this.levelIntroActive) return;
          this.levelIntroHoldTimer = undefined;
          this.tweens.add({
            targets: this.levelIntroDim,
            alpha: 0,
            duration: 300,
            ease: 'Quad.easeIn',
          });
          this.tweens.add({
            targets: this.levelIntroContainer,
            scaleX: 0.2,
            scaleY: 0.2,
            alpha: 0,
            duration: 320,
            ease: 'Back.easeIn',
            onComplete: () => {
              this.cancelLevelIntro();
            },
          });
        });
      },
    });
  }

  private cancelLevelIntro(): void {
    this.levelIntroActive = false;
    if (this.levelIntroHoldTimer) {
      this.levelIntroHoldTimer.remove(false);
      this.levelIntroHoldTimer = undefined;
    }
    if (this.levelIntroDim?.active) {
      this.tweens.killTweensOf(this.levelIntroDim);
      this.levelIntroDim.setAlpha(0).setVisible(false);
    }
    if (this.levelIntroContainer?.active) {
      this.tweens.killTweensOf(this.levelIntroContainer);
      this.levelIntroContainer.setAlpha(0).setScale(1).setVisible(false);
    }
  }

  private relayoutLevelIntro(vw: number, vh: number): void {
    if (!this.levelIntroDim?.active || !this.levelIntroContainer?.active) return;
    const titleFontPx = this.getOverlayTitleFontPx(vw, vh);
    const strokePx = Math.max(5, Math.round(titleFontPx * 0.16));

    this.levelIntroDim.setPosition(vw * 0.5, vh * 0.5).setSize(vw, vh);
    this.levelIntroContainer.setPosition(vw * 0.5, vh * 0.5);

    this.levelIntroLine1
      .setFontSize(`${titleFontPx}px`)
      .setStroke('#152820', strokePx)
      .setScale(1);
    this.levelIntroLine2
      .setFontSize(`${titleFontPx}px`)
      .setStroke('#152820', strokePx)
      .setScale(1);

    const maxW = Math.max(160, vw - 48);
    const scale1 =
      this.levelIntroLine1.width > maxW && this.levelIntroLine1.width > 0
        ? maxW / this.levelIntroLine1.width
        : 1;
    const scale2 =
      this.levelIntroLine2.width > maxW && this.levelIntroLine2.width > 0
        ? maxW / this.levelIntroLine2.width
        : 1;
    const uniformScale = Math.min(scale1, scale2);
    this.levelIntroLine1.setScale(uniformScale);
    this.levelIntroLine2.setScale(uniformScale);

    if (this.levelIntroLine2.text) {
      const l1H = this.levelIntroLine1.displayHeight;
      const l2H = this.levelIntroLine2.displayHeight;
      const spacing = Math.max(8, Math.round(titleFontPx * 0.12 * uniformScale));
      this.levelIntroLine1.setPosition(0, -(l2H + spacing) * 0.5);
      this.levelIntroLine2.setPosition(0, (l1H + spacing) * 0.5);
    } else {
      this.levelIntroLine1.setPosition(0, 0);
    }
  }

  private onHudCooldown(remaining: number, max: number): void {
    this.hudState.flameCooldown = remaining;
    this.hudState.flameCooldownMax = max;
    this.redrawDesktopFireButton();
    if (this.touchContainer?.visible) {
      this.redrawTouchControls();
    }
  }

  private cancelFlyingKey(): void {
    if (this.flyingKeyImg) {
      this.tweens.killTweensOf(this.flyingKeyImg);
      this.flyingKeyImg.destroy();
      this.flyingKeyImg = undefined;
    }
    this.keyFlying = false;
  }

  private cancelFlyingCoins(): void {
    for (const img of this.flyingCoinImgs) {
      if (img.active) {
        this.tweens.killTweensOf(img);
        img.destroy();
      }
    }
    this.flyingCoinImgs = [];
    this.pendingFlyCoins = 0;
  }

  private syncKeyIconVisual(): void {
    if (!this.keyBadgeIcon?.active) return;
    const collected = this.hudState.hasKey && !this.keyFlying;
    const targetTex = collected ? 'hud_key_gold' : 'hud_key_empty';
    if (this.keyBadgeIcon.texture.key !== targetTex) {
      this.keyBadgeIcon.setTexture(targetTex);
    }
    this.keyBadgeIcon.setDisplaySize(this.keyDisplayW, this.keyDisplayH);
    this.keyBadgeIcon.setData('baseScale', this.keyBadgeIcon.scaleX);
    this.keyBadgeIcon.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.keyBadgeIcon.setAlpha(1);
    if (this.keySlot?.active) {
      this.keySlot.setVisible(false);
    }
  }

  private onKeyFly(startX: number, startY: number): void {
    this.cancelFlyingKey();
    this.keyFlying = true;
    this.syncKeyIconVisual();

    const targetX = this.keyBadgeIcon.x;
    const targetY = this.keyBadgeIcon.y;
    const goldFrame = this.textures.getFrame('hud_key_gold');
    const targetScale =
      goldFrame && goldFrame.height > 0
        ? this.keyDisplayH / goldFrame.height
        : this.keyDisplayH / 65;

    const flyKey = this.add
      .image(startX, startY, 'hud_key_gold')
      .setOrigin(0.5, 0.5)
      .setScale(targetScale * 1.65)
      .setDepth(250);
    this.flyingKeyImg = flyKey;

    this.tweens.add({
      targets: flyKey,
      x: targetX,
      y: targetY,
      scale: targetScale,
      angle: 360,
      duration: 520,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        if (this.flyingKeyImg === flyKey) {
          flyKey.destroy();
          this.flyingKeyImg = undefined;
        }
        this.keyFlying = false;
        this.syncKeyIconVisual();
        if (this.keyBadgeIcon?.active) {
          this.tweens.killTweensOf(this.keyBadgeIcon);
          const baseScale = (this.keyBadgeIcon.getData('baseScale') as number) || targetScale;
          this.keyBadgeIcon.setScale(baseScale);
          this.tweens.add({
            targets: this.keyBadgeIcon,
            scaleX: baseScale * 1.28,
            scaleY: baseScale * 1.28,
            duration: 130,
            yoyo: true,
            ease: 'Back.easeOut',
          });
        }
      },
    });
  }

  private onCoinFly(startX: number, startY: number, amount: number): void {
    if (!this.coinIcon?.active) return;
    const addAmt = Math.max(1, Math.floor(amount));
    this.pendingFlyCoins += addAmt;
    this.updateCoinsText();

    const targetX = this.coinIcon.x;
    const targetY = this.coinIcon.y;
    const targetScale = (this.coinIcon.getData('baseScale') as number) || this.coinIcon.scaleX || 0.1;

    const flyCoin = this.add
      .image(startX, startY, 'hud_coin')
      .setOrigin(0.5, 0.5)
      .setScale(targetScale * 1.35)
      .setDepth(250);
    this.flyingCoinImgs.push(flyCoin);

    this.tweens.add({
      targets: flyCoin,
      x: targetX,
      y: targetY,
      scale: targetScale,
      angle: 360,
      duration: 460,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        this.flyingCoinImgs = this.flyingCoinImgs.filter((img) => img !== flyCoin);
        if (flyCoin.active) flyCoin.destroy();
        this.pendingFlyCoins = Math.max(0, this.pendingFlyCoins - addAmt);
        this.updateCoinsText();
        this.relayout();
        if (this.coinIcon?.active) {
          this.tweens.killTweensOf(this.coinIcon);
          const baseScale = (this.coinIcon.getData('baseScale') as number) || this.coinIcon.scaleX;
          this.coinIcon.setScale(baseScale);
          this.tweens.add({
            targets: this.coinIcon,
            scaleX: baseScale * 1.38,
            scaleY: baseScale * 1.38,
            duration: 120,
            yoyo: true,
            ease: 'Back.easeOut',
          });
        }
      },
    });
  }

  private updateCoinsText(): void {
    if (!this.coinsText?.active) return;
    const displayed = Math.max(0, this.hudState.coins - this.pendingFlyCoins);
    this.coinsText.setText(`${displayed}`);
  }

  private onHudToast(message: string, color = '#fff6d1'): void {
    this.toastText.setText(message);
    this.toastText.setColor(color);
    this.toastText.setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({
      targets: this.toastText,
      alpha: 0,
      delay: 1600,
      duration: 500,
      ease: 'Quad.easeOut',
    });
  }

  private refreshHudValues(prevLives?: number): void {
    const s = this.hudState;
    const t = getTranslations(s.language);

    this.livesText.setText(`${s.lives}`);
    if (prevLives !== undefined && s.lives !== prevLives && this.heartIcon?.active && !this.activeCheat) {
      this.tweens.killTweensOf(this.heartIcon);
      const baseScale = (this.heartIcon.getData('baseScale') as number) || this.heartIcon.scaleX || 0.5;
      this.heartIcon.setScale(baseScale);
      this.tweens.add({
        targets: this.heartIcon,
        scaleX: baseScale * 1.32,
        scaleY: baseScale * 1.32,
        duration: 120,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }

    this.starsText.setText(`${s.starsCollected}/${s.starsTotal}`);
    this.updateCoinsText();
    this.bossNameText.setText(s.bossName ?? t.bossName);
    this.syncKeyIconVisual();
    this.redrawCircleButtons();
  }

  private computeLevelUiScale(vw: number, vh: number): number {
    // Baseline is a landscape phone (~844x390) where scale = 1.0 gives ideal proportions.
    // Scale up proportionally on tablets (iPad) and desktop viewports so HUD and controls
    // maintain the same visual prominence without overflowing.
    return Phaser.Math.Clamp(Math.min(vh / 420, vw / 640), 1.0, 2.25);
  }

  private relayout(): void {
    const { width: vw, height: vh } = syncUiCamera(this);
    const narrow = vw < 480;
    const compact = vw < 860;
    const targetUiScale = this.computeLevelUiScale(vw, vh);
    const margin = narrow ? 8 : compact ? 10 : Math.round(12 * Math.min(1.6, targetUiScale));
    const t = getTranslations(this.hudState.language);

    const showHud =
      this.hudState.screen !== 'title' &&
      this.hudState.screen !== 'selector' &&
      this.hudState.screen !== 'settings' &&
      this.hudState.screen !== 'stories' &&
      this.hudState.screen !== 'character' &&
      this.hudState.screen !== 'paused' &&
      this.hudState.screen !== 'level_settings' &&
      this.hudState.screen !== 'level_clear' &&
      this.hudState.screen !== 'gameover';
    this.hudContainer.setVisible(showHud);

    const bossMax = this.hudState.bossMaxHp ?? 0;
    const bossHp = Math.max(0, this.hudState.bossHp ?? 0);
    const showBoss = showHud && bossMax > 0;
    this.bossBarContainer.setVisible(showBoss);

    // Top-left offset keeps mobile/tablet top-left system settings button clear
    const leftOffsetScale = Math.min(1.2, Math.max(1.0, targetUiScale * 0.72));
    const leftOffset = narrow
      ? 48
      : Math.round((this.touchModeActive || compact ? 62 : 60) * leftOffsetScale);
    const rightMargin = margin;
    const availW = Math.max(120, vw - leftOffset - rightMargin);

    // Base (scale = 1.0) top-HUD metrics calibrated to the new hud_pill_outer visual bounds
    // hud_pill_outer.png (538x82): frosted cyan-white body spans y=[2..70] (mid=36.0), x=[7..530]
    const OUTER_SRC_H = 82;
    const OUTER_VISUAL_MID_Y = 36.0;
    const OUTER_VISUAL_PAD_L = 7;
    const OUTER_VISUAL_PAD_R = 8;
    const SLOT_SRC_H = 48;
    const baseH = 56;
    const baseSlotH = 31;
    const baseFontPx = 18;
    const baseBossFontPx = 15;
    const baseHeartH = 30;
    const baseStarH = 33;
    const baseCoinH = 33;
    const baseKeyH = 32;
    const baseSlotGap = 10;
    const baseSlotPadR = 11;
    const baseKeySlotW = 38;
    const baseBtnGap = 10;
    const baseMinGroupGap = 12;

    // 10-segment boss bar base metrics (scale = 1.0)
    const BOSS_SEGMENTS = 10;
    const baseBossPadX = 18;
    const baseBossNameGap = 10;
    const baseSegW = 16;
    const baseSegGap = 3;
    const baseTrackPad = 4;

    if (showBoss) {
      this.bossNameText.setText(this.hudState.bossName ?? t.bossName);
    }

    const measureRow = (scale: number) => {
      const fontPx = Math.max(8, Math.round(baseFontPx * scale * 10) / 10);
      const fontStr = `${fontPx}px`;
      this.livesText.setFontSize(fontStr);
      this.starsText.setFontSize(fontStr);
      this.coinsText.setFontSize(fontStr);

      const bossFontPx = Math.max(7.5, Math.round(baseBossFontPx * scale * 10) / 10);
      this.bossNameText.setFontSize(`${bossFontPx}px`).setScale(1);

      const lh = Math.max(24, Math.round(baseH * scale));
      const outerScale = lh / OUTER_SRC_H;
      const outerPadL = OUTER_VISUAL_PAD_L * outerScale;
      const outerPadR = OUTER_VISUAL_PAD_R * outerScale;
      const slotH = Math.max(13, Math.round(baseSlotH * scale));
      const heartH = Math.max(13, baseHeartH * scale);
      const heartW = heartH * (64 / 56);
      const starH = Math.max(14, baseStarH * scale);
      const starW = starH * (62 / 60);
      const coinH = Math.max(14, baseCoinH * scale);
      const coinW = coinH * (62 / 63);
      const keyH = Math.max(14, baseKeyH * scale);
      const keyW = keyH * (61 / 65);
      const slotGap = Math.max(4, baseSlotGap * scale);
      const slotPadR = Math.max(5, baseSlotPadR * scale);
      const btnGap = Math.max(4, Math.round(baseBtnGap * scale));
      const minGroupGap = Math.max(4, Math.round(baseMinGroupGap * scale));

      const livesTextW = Math.max(14 * scale, Math.ceil(this.livesText.width));
      const starsTextW = Math.max(28 * scale, Math.ceil(this.starsText.width));
      const coinsTextW = Math.max(22 * scale, Math.ceil(this.coinsText.width));

      const heartSlotW = Math.max(66 * scale, Math.ceil(heartW + 6 * scale + livesTextW + slotPadR));
      const starSlotW = Math.max(86 * scale, Math.ceil(starW + 6 * scale + starsTextW + slotPadR));
      const coinSlotW = Math.max(84 * scale, Math.ceil(coinW + 6 * scale + coinsTextW + slotPadR));
      const keySlotW = Math.max(24, Math.round(baseKeySlotW * scale));

      const lw = Math.ceil(
        outerPadL +
          slotGap +
          heartSlotW +
          slotGap +
          starSlotW +
          slotGap +
          coinSlotW +
          slotGap +
          keySlotW +
          slotGap +
          outerPadR
      );

      const bossPadX = Math.max(8, baseBossPadX * scale);
      const bossNameGap = Math.max(4, baseBossNameGap * scale);
      const segW = Math.max(5, baseSegW * scale);
      const segGap = Math.max(1.5, baseSegGap * scale);
      const trackPad = Math.max(2, baseTrackPad * scale);
      const bossNameW = showBoss ? Math.ceil(this.bossNameText.width) : 0;
      const trackInnerW = BOSS_SEGMENTS * segW + (BOSS_SEGMENTS - 1) * segGap;
      const trackW = trackInnerW + trackPad * 2;
      const bossW = showBoss
        ? Math.ceil(bossPadX + bossNameW + bossNameGap + trackW + bossPadX)
        : 0;

      const btnSize = Math.round(lh * 0.90);
      const rightW = btnSize;
      const totalW = showBoss
        ? lw + bossW + rightW + minGroupGap * 2
        : lw + rightW + minGroupGap;

      return {
        scale,
        lh,
        outerScale,
        outerPadL,
        outerPadR,
        slotH,
        heartW,
        heartH,
        starW,
        starH,
        coinW,
        coinH,
        keyW,
        keyH,
        slotGap,
        slotPadR,
        btnGap,
        btnSize,
        minGroupGap,
        heartSlotW,
        starSlotW,
        coinSlotW,
        keySlotW,
        lw,
        bossPadX,
        bossNameGap,
        bossNameW,
        segW,
        segGap,
        trackPad,
        trackW,
        bossW,
        rightW,
        totalW,
      };
    };

    // Single-row proportional fit: start at viewport-responsive targetUiScale and shrink if needed
    let m = measureRow(targetUiScale);
    if (m.totalW > availW) {
      let hudScale = Math.max(0.32, targetUiScale * (availW / m.totalW));
      m = measureRow(hudScale);
      if (m.totalW > availW) {
        hudScale = Math.max(0.28, hudScale * (availW / m.totalW) * 0.99);
        m = measureRow(hudScale);
      }
    }

    const hudScale = m.scale;
    const lh = m.lh;
    this.topHudBottom = margin + lh;
    const midY = margin + lh * 0.5;
    const outerScale = m.outerScale;
    // Align content vertically with the exact center of the frosted pill body above its drop shadow
    const contentY = midY + (OUTER_VISUAL_MID_Y - OUTER_SRC_H * 0.5) * outerScale;
    const slotScale = m.slotH / SLOT_SRC_H;

    const placeSlot = (slot: Phaser.GameObjects.NineSlice, x: number, widthPx: number) => {
      const rawW = Math.max(48, Math.round(widthPx / slotScale));
      slot.setPosition(x, contentY);
      slot.setSize(rawW, SLOT_SRC_H);
      slot.setScale(slotScale);
    };

    // Lay out Left Stats Pill with uniform spacing:
    // left pill edge -> heart icon === heart slot -> star icon === star slot -> coin icon === coin slot -> key icon -> right pill edge
    let cursorX = leftOffset + m.outerPadL + m.slotGap;

    // Section 1: Heart + lives (inset slot left edge cleanly behind heart center so it never protrudes left)
    const heartSlotLeft = cursorX;
    const heartSlotInset = m.heartW * 0.42;
    placeSlot(this.heartSlot, heartSlotLeft + heartSlotInset, m.heartSlotW - heartSlotInset);
    const heartCx = heartSlotLeft + m.heartW * 0.5;
    this.heartIcon.setDisplaySize(m.heartW, m.heartH).setPosition(heartCx, contentY);
    this.heartIcon.setData('baseScale', this.heartIcon.scaleX);
    const livesAreaLeft = heartSlotLeft + m.heartW;
    const livesAreaRight = heartSlotLeft + m.heartSlotW - m.slotPadR * 0.45;
    this.livesText.setPosition((livesAreaLeft + livesAreaRight) * 0.5, contentY);
    cursorX += m.heartSlotW + m.slotGap;

    // Section 2: Star + stars (0/3) (shift star slightly right so the backing slot emerges cleanly from under the star)
    const starSlotLeft = cursorX;
    const starSlotInset = m.starW * 0.44;
    placeSlot(this.starSlot, starSlotLeft + starSlotInset, m.starSlotW - starSlotInset);
    const starIconShiftX = m.starW * 0.10;
    const starCx = starSlotLeft + m.starW * 0.5 + starIconShiftX;
    this.starIcon.setDisplaySize(m.starW, m.starH).setPosition(starCx, contentY);
    this.starIcon.setData('baseScale', this.starIcon.scaleX);
    const starsAreaLeft = starSlotLeft + m.starW + starIconShiftX * 0.5;
    const starsAreaRight = starSlotLeft + m.starSlotW - m.slotPadR * 0.45;
    this.starsText.setPosition((starsAreaLeft + starsAreaRight) * 0.5, contentY);
    cursorX += m.starSlotW + m.slotGap;

    // Section 3: Coin + coins (dynamically grows for 0..9999+ digits; inset slot behind coin like heart/star)
    const coinSlotLeft = cursorX;
    const coinSlotInset = m.coinW * 0.42;
    placeSlot(this.coinSlot, coinSlotLeft + coinSlotInset, m.coinSlotW - coinSlotInset);
    const coinCx = coinSlotLeft + m.coinW * 0.5;
    this.coinIcon.setDisplaySize(m.coinW, m.coinH).setPosition(coinCx, contentY);
    this.coinIcon.setData('baseScale', this.coinIcon.scaleX);
    const coinsAreaLeft = coinSlotLeft + m.coinW;
    const coinsAreaRight = coinSlotLeft + m.coinSlotW - m.slotPadR * 0.45;
    this.coinsText.setPosition((coinsAreaLeft + coinsAreaRight) * 0.5, contentY);
    cursorX += m.coinSlotW + m.slotGap;

    // Section 4: Key icon (golden when collected, dark silhouette when uncollected, directly on frosted pill)
    const keySlotLeft = cursorX;
    placeSlot(this.keySlot, keySlotLeft, m.keySlotW);
    const keyCx = keySlotLeft + m.keySlotW * 0.5;
    this.keyDisplayW = m.keyW;
    this.keyDisplayH = m.keyH;
    this.keyBadgeIcon.setPosition(keyCx, contentY);
    this.syncKeyIconVisual();
    cursorX += m.keySlotW + m.slotGap + m.outerPadR;

    const lw = Math.ceil(cursorX - leftOffset);
    this.leftPlate.setPosition(leftOffset, midY);
    this.leftPlate.setSize(Math.max(88, Math.round(lw / outerScale)), OUTER_SRC_H);
    this.leftPlate.setScale(outerScale);

    // Position interactive cheat hit zones cleanly over each section
    const zoneH = Math.max(32, lh + 6);
    const updateCheatZone = (zone: Phaser.GameObjects.Zone, left: number, right: number) => {
      const zw = Math.max(28, Math.ceil(right - left));
      zone.setPosition((left + right) * 0.5, midY);
      zone.setSize(zw, zoneH);
      zone.input?.hitArea?.setSize?.(zw, zoneH);
    };
    updateCheatZone(this.heartCheatZone, heartSlotLeft - 4, heartSlotLeft + m.heartSlotW + 4);
    updateCheatZone(this.starCheatZone, starSlotLeft - 4, starSlotLeft + m.starSlotW + 4);
    updateCheatZone(this.coinCheatZone, coinSlotLeft - 4, coinSlotLeft + m.coinSlotW + 4);

    // Top-right circular frosted Settings gear button
    this.topBtnSize = m.btnSize;
    const rightX = vw - rightMargin;
    const settingsCx = rightX - this.topBtnSize * 0.5;
    const btnHitSize = Math.max(36, this.topBtnSize);
    this.settingsBtnX = settingsCx;
    this.settingsBtnY = contentY;
    this.settingsBtn.setPosition(settingsCx, contentY);
    this.settingsBtn.setSize(btnHitSize, btnHitSize);
    this.settingsBtn.input?.hitArea?.setSize?.(btnHitSize, btnHitSize);
    this.redrawCircleButtons();

    // Top-center Boss HP Bar: ALWAYS on the exact same single horizontal row (y === margin)
    const toastY = showHud ? margin + lh + 10 : margin + 12;

    if (showBoss) {
      const freeLeft = leftOffset + lw;
      const freeRight = settingsCx - this.topBtnSize * 0.5;
      const maxBossAvail = Math.max(60, freeRight - freeLeft - m.minGroupGap * 2);
      const bossW = Math.min(m.bossW, maxBossAvail);
      const bossH = lh;

      const screenCenter = vw * 0.5;
      const comfortGap = Math.max(m.minGroupGap, Math.round(18 * hudScale));
      const canUseScreenCenter =
        screenCenter - bossW * 0.5 >= freeLeft + comfortGap &&
        screenCenter + bossW * 0.5 <= freeRight - comfortGap;
      const bossCx = canUseScreenCenter ? screenCenter : (freeLeft + freeRight) * 0.5;
      const bossX = bossCx - bossW * 0.5;

      this.bossBarPlate.setPosition(bossX, midY);
      this.bossBarPlate.setSize(Math.max(80, Math.round(bossW / outerScale)), OUTER_SRC_H);
      this.bossBarPlate.setScale(outerScale);

      // Boss name on left inside pill
      const nameX = bossX + m.bossPadX;
      this.bossNameText.setPosition(nameX, contentY);

      // 10-segment health bar track right of boss name
      const trackX = nameX + m.bossNameW + m.bossNameGap;
      const trackW = Math.max(40, bossX + bossW - m.bossPadX - trackX);
      const trackH = Math.max(12, Math.round(bossH * 0.48));
      const trackY = contentY - trackH * 0.5;
      const trackRadius = Math.max(4, Math.round(trackH * 0.46));

      this.bossBarFill.clear();
      // Dark-slate inner pill track matching the HUD inner slots
      this.bossBarFill.fillStyle(0x4b5861, 0.94);
      this.bossBarFill.fillRoundedRect(trackX, trackY, trackW, trackH, trackRadius);
      this.bossBarFill.lineStyle(Math.max(1, 1.2 * hudScale), 0x354047, 0.7);
      this.bossBarFill.strokeRoundedRect(trackX, trackY, trackW, trackH, trackRadius);

      const innerPad = Math.max(2, Math.round(3 * hudScale));
      const segGap = Math.max(1.5, 2.6 * hudScale);
      const usableW = Math.max(20, trackW - innerPad * 2 - segGap * (BOSS_SEGMENTS - 1));
      const segW = usableW / BOSS_SEGMENTS;
      const segH = Math.max(6, trackH - innerPad * 2);
      const segY = trackY + innerPad;
      const segR = Math.max(1.5, Math.min(3.5, segH * 0.28));

      const filledSegments =
        bossMax > 0
          ? Phaser.Math.Clamp(Math.ceil((bossHp / bossMax) * BOSS_SEGMENTS), 0, BOSS_SEGMENTS)
          : 0;

      for (let i = 0; i < BOSS_SEGMENTS; i++) {
        const sx = trackX + innerPad + i * (segW + segGap);
        if (i < filledSegments) {
          // Active health segment
          this.bossBarFill.fillStyle(0xef4444, 1);
          this.bossBarFill.fillRoundedRect(sx, segY, segW, segH, segR);
          // Warm glossy top highlight
          const hiH = Math.max(1.5, segH * 0.32);
          this.bossBarFill.fillStyle(0xffb4a2, 0.72);
          this.bossBarFill.fillRoundedRect(
            sx + Math.min(1, segW * 0.1),
            segY + Math.min(1, segH * 0.1),
            Math.max(1, segW - Math.min(2, segW * 0.2)),
            hiH,
            Math.max(1, segR * 0.6)
          );
        } else {
          // Empty segment slot
          this.bossBarFill.fillStyle(0x2f383f, 0.72);
          this.bossBarFill.fillRoundedRect(sx, segY, segW, segH, segR);
        }
      }
    }

    // Desktop Fire button & cooldown indicator (bottom-right, hidden when mobile touch controls are active)
    const showDesktopFire = this.hudState.screen === 'playing' && !this.touchModeActive;
    this.desktopFireContainer.setVisible(showDesktopFire);
    if (showDesktopFire) {
      this.desktopFireRadius = Math.round(38 * targetUiScale);
      const dfDiameter = this.desktopFireRadius * 2;
      this.desktopFireContainer.setSize(dfDiameter, dfDiameter);
      this.desktopFireContainer.input?.hitArea?.setSize?.(dfDiameter, dfDiameter);
      const dfMargin = compact ? 14 : Math.round(18 * Math.min(1.6, targetUiScale));
      this.desktopFireContainer.setPosition(
        vw - dfMargin - this.desktopFireRadius,
        vh - dfMargin - this.desktopFireRadius
      );
      this.redrawDesktopFireButton();
    }

    const toastFontPx = Math.round(18 * Math.min(1.5, targetUiScale));
    this.toastText.setFontSize(`${toastFontPx}px`);
    this.toastText.setPosition(
      vw * 0.5,
      this.hudState.screen === 'stories' ? vh - 56 : toastY
    );
    this.relayoutLevelIntro(vw, vh);
    this.relayoutTouchControls();
    if (this.overlayContainer.list.length > 0) {
      this.renderOverlay();
    }
  }

  private drawFireCooldownRing(
    gfx: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    cooldownRem: number,
    cooldownMax: number
  ): void {
    gfx.clear();
    if (cooldownRem <= 0.001 || cooldownMax <= 0) return;

    // Elapsed progress fraction: fills clockwise from 0.0 (just fired) to 1.0 (ready) in orange/amber
    const progress = Phaser.Math.Clamp(1 - cooldownRem / cooldownMax, 0, 1);
    const ringThickness = Math.max(7, Math.round(r * 0.22));
    const trackR = r - ringThickness * 0.5 - 1;
    const innerR = Math.max(6, r - ringThickness - 1.5);

    // Soft outer drop shadow
    gfx.fillStyle(0x0c1418, 0.26);
    gfx.fillCircle(cx, cy + 2, r + 1);

    // Translucent frosted white outer ring backdrop
    gfx.fillStyle(0xe8f1f5, 0.42);
    gfx.fillCircle(cx, cy, r);

    // Dark-slate inner translucent disc matching cooldown circle
    gfx.fillStyle(0x525d66, 0.84);
    gfx.fillCircle(cx, cy, innerR);

    // Subtle frosted glass sheen on upper-right inner quadrant
    gfx.fillStyle(0x9ec8d6, 0.22);
    gfx.beginPath();
    gfx.moveTo(cx, cy);
    gfx.arc(cx, cy, innerR, -Math.PI * 0.5, 0, false);
    gfx.closePath();
    gfx.fillPath();

    // Recessed neutral-grey track ring behind the orange fill
    gfx.lineStyle(ringThickness, 0xc8d4dc, 0.44);
    gfx.strokeCircle(cx, cy, trackR);

    // Vibrant orange/amber (рыжий) radial progress arc filling clockwise from 12 o'clock
    if (progress > 0.005) {
      const startAngle = -Math.PI * 0.5;
      const endAngle = startAngle + Math.PI * 2 * progress;
      // Bold orange/amber fill stroke
      gfx.lineStyle(ringThickness, 0xf26e16, 0.98);
      gfx.beginPath();
      gfx.arc(cx, cy, trackR, startAngle, endAngle, false);
      gfx.strokePath();
      // Warm amber-gold inner sheen along the arc
      gfx.lineStyle(Math.max(2.5, ringThickness * 0.42), 0xffad3b, 0.92);
      gfx.beginPath();
      gfx.arc(cx, cy, trackR, startAngle, endAngle, false);
      gfx.strokePath();
    }

    // Thin glossy rim highlight
    gfx.lineStyle(1.5, 0xffffff, 0.55);
    gfx.strokeCircle(cx, cy, r - 0.75);
  }

  private redrawDesktopFireButton(): void {
    if (!this.desktopFireContainer?.visible) return;
    const rem = this.hudState.flameCooldown;
    const max = this.hudState.flameCooldownMax;
    const onCooldown = rem > 0.001 && max > 0;
    const imgSize = this.desktopFireRadius * 2.08;

    this.desktopFireImg.setDisplaySize(imgSize, imgSize);
    this.desktopFireImg.setVisible(!onCooldown);

    if (onCooldown) {
      this.drawFireCooldownRing(this.desktopFireGfx, 0, 0, this.desktopFireRadius, rem, max);
      const formatted = this.hudState.language === 'ru'
        ? `${rem.toFixed(1).replace('.', ',')} s`
        : `${rem.toFixed(1)} s`;
      const labelFontPx = Math.max(15, Math.round(this.desktopFireRadius * 0.47));
      this.desktopFireLabel.setText(formatted);
      this.desktopFireLabel.setFontSize(`${labelFontPx}px`);
      this.desktopFireLabel.setPosition(0, 0);
      this.desktopFireLabel.setVisible(true);
    } else {
      this.desktopFireGfx.clear();
      this.desktopFireLabel.setVisible(false);
    }
  }

  private relayoutTouchControls(): void {
    if (!this.touchContainer) return;
    const visible = this.touchModeActive && this.hudState.screen === 'playing';
    this.touchContainer.setVisible(visible);
    if (!visible) return;

    const { width: vw, height: vh } = getLogicalSize(this);
    const touchScale = this.computeLevelUiScale(vw, vh);
    const margin = Math.round(12 * touchScale);

    this.joyRadius = Math.round(54 * touchScale);
    this.knobRadius = Math.round(25 * touchScale);
    this.joyRestX = margin + this.joyRadius + Math.round(14 * touchScale);
    this.joyRestY = vh - margin - this.joyRadius - Math.round(10 * touchScale);

    // Bottom-right vertical stack: Fire (top) directly above Jump (bottom)
    const maxAvailRightH = Math.max(150, vh - (this.topHudBottom + 24) - margin);
    const targetJumpR = Math.round(44 * touchScale);
    const targetFireR = Math.round(40 * touchScale);
    const jumpR = Math.min(targetJumpR, Math.max(34, Math.floor(maxAvailRightH * 0.23)));
    const fireR = Math.min(targetFireR, Math.max(32, Math.floor(maxAvailRightH * 0.21)));
    const verticalGap = Math.round(14 * touchScale);

    const btnX = vw - margin - Math.max(fireR, jumpR) - Math.round(10 * touchScale);
    const jumpY = vh - margin - jumpR - Math.round(8 * touchScale);
    const fireY = jumpY - jumpR - fireR - verticalGap;

    this.jumpBtnCenter = {
      x: Math.round(btnX),
      y: Math.round(jumpY),
      r: jumpR,
    };
    this.fireBtnCenter = {
      x: Math.round(btnX),
      y: Math.round(fireY),
      r: fireR,
    };

    // Invisible touch zones: right half splits vertically midway between Fire (top) and Jump (bottom)
    this.touchSplitY = Math.round((this.fireBtnCenter.y + this.jumpBtnCenter.y) * 0.5);
    this.touchZoneTop = Math.max(
      this.topHudBottom + 14,
      Math.min(Math.round(vh * 0.38), this.fireBtnCenter.y - fireR - Math.round(28 * touchScale))
    );

    const fireLabelPx = Math.max(16, Math.round(fireR * 0.43));
    this.fireBtnLabel.setFontSize(`${fireLabelPx}px`);
    this.fireBtnLabel.setPosition(this.fireBtnCenter.x, this.fireBtnCenter.y);

    this.redrawTouchControls();
  }

  private redrawTouchControls(): void {
    if (!this.touchContainer || !this.touchContainer.visible) return;

    const moveActive = this.movePointerId !== null;
    const firePressed = touchInputState.flameDown;
    const jumpPressed = touchInputState.jumpDown;

    // Touch zones remain active without any visible outlines, borders, or background highlights
    this.touchZoneGfx.clear();

    // Floating Joystick / D-pad in bottom-left using the new frosted glass D-pad sprites
    const jx = moveActive ? this.joyOriginX : this.joyRestX;
    const jy = moveActive ? this.joyOriginY : this.joyRestY;
    const kx = moveActive ? this.joyKnobX : this.joyRestX;
    const ky = moveActive ? this.joyKnobY : this.joyRestY;

    const dpadSize = this.joyRadius * 2.15;
    const knobSize = this.knobRadius * 2.15;
    this.joyBaseImg
      .setPosition(jx, jy)
      .setDisplaySize(dpadSize, dpadSize)
      .setAlpha(moveActive ? 1 : 0.88);
    this.joyKnobImg
      .setPosition(kx, ky)
      .setDisplaySize(knobSize, knobSize)
      .setAlpha(moveActive ? 1 : 0.92);

    // Fire Button (ready = glossy orange Fire PNG; cooldown = frosted dark-grey radial orange ring + countdown)
    const fx = this.fireBtnCenter.x;
    const fy = this.fireBtnCenter.y;
    const fr = this.fireBtnCenter.r;
    const rem = this.hudState.flameCooldown;
    const max = this.hudState.flameCooldownMax;
    const onCooldown = rem > 0.001 && max > 0;

    if (onCooldown) {
      this.fireBtnImg.setVisible(false);
      this.drawFireCooldownRing(this.fireCdGfx, fx, fy, fr, rem, max);
      const formatted = this.hudState.language === 'ru'
        ? `${rem.toFixed(1).replace('.', ',')} s`
        : `${rem.toFixed(1)} s`;
      this.fireBtnLabel.setText(formatted);
      this.fireBtnLabel.setPosition(fx, fy);
      this.fireBtnLabel.setVisible(true);
    } else {
      this.fireCdGfx.clear();
      this.fireBtnLabel.setVisible(false);
      const drawSize = fr * 2.08 * (firePressed ? 0.93 : 1);
      this.fireBtnImg
        .setVisible(true)
        .setPosition(fx, fy)
        .setDisplaySize(drawSize, drawSize)
        .setAlpha(firePressed ? 1 : 0.95);
      if (firePressed) this.fireBtnImg.setTint(0xfff0d8);
      else this.fireBtnImg.clearTint();
    }

    // Jump Button (bottom-right) using the new frosted glass Jump PNG
    const jpx = this.jumpBtnCenter.x;
    const jpy = this.jumpBtnCenter.y;
    const jumpSize = this.jumpBtnCenter.r * 2.08 * (jumpPressed ? 0.93 : 1);
    this.jumpBtnImg
      .setPosition(jpx, jpy)
      .setDisplaySize(jumpSize, jumpSize)
      .setAlpha(jumpPressed ? 1 : 0.94);
    if (jumpPressed) this.jumpBtnImg.setTint(0xe8fff0);
    else this.jumpBtnImg.clearTint();
  }

  private makeGlossyMenuButton(
    textureKey: string,
    w: number,
    h: number,
    labelStr: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.image(0, 0, textureKey).setDisplaySize(w, h);
    let fontSize = Math.max(16, Math.round(h * 0.35));
    if (labelStr.length >= 16) {
      fontSize = Math.max(14, Math.round(h * 0.27));
    } else if (labelStr.length >= 12) {
      fontSize = Math.max(15, Math.round(h * 0.31));
    }
    const lbl = this.add
      .text(0, -1, labelStr, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${fontSize}px`,
        color: '#ffffff',
        padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5)
      .setName('label');

    // Clamp label width cleanly inside button padding if needed
    const maxLblW = w - 28;
    if (lbl.width > maxLblW && lbl.width > 0) {
      lbl.setScale(maxLblW / lbl.width);
    }

    const hitRect = this.add.rectangle(0, 0, w, h, 0x000000, 0);
    c.add([hitRect, bg, lbl]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.setData('hovered', false);
    c.setData('pressed', false);

    let actionPending = false;
    c.on('pointerover', () => {
      c.setData('hovered', true);
      if (c.getData('pressed') || actionPending) return;
      bg.setTint(0xf4fff8);
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1.055, scaleY: 1.055, duration: 110, ease: 'Quad.easeOut' });
    });
    c.on('pointerout', () => {
      c.setData('hovered', false);
      c.setData('pressed', false);
      bg.clearTint();
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 130, ease: 'Quad.easeOut' });
    });
    c.on('pointerdown', () => {
      if (actionPending) return;
      c.setData('pressed', true);
      bg.setTint(0xdbeee4);
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 0.91, scaleY: 0.91, duration: 55, ease: 'Quad.easeOut' });
    });
    c.on('pointerup', () => {
      if (!c.getData('pressed') || actionPending) return;
      c.setData('pressed', false);
      actionPending = true;
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
      if (c.getData('hovered')) {
        bg.setTint(0xf4fff8);
      } else {
        bg.clearTint();
      }
      this.tweens.killTweensOf(c);
      this.tweens.add({
        targets: c,
        scaleX: c.getData('hovered') ? 1.055 : 1,
        scaleY: c.getData('hovered') ? 1.055 : 1,
        duration: 85,
        ease: 'Back.easeOut',
      });
      this.time.delayedCall(85, () => {
        actionPending = false;
        if (c.active) {
          onClick();
        }
      });
    });
    return c;
  }

  private computeSelectorTopHudMetrics(vw: number, vh: number, compact: boolean): {
    insets: ReturnType<typeof getViewportSafeInsets>;
    hudMarginTop: number;
    hudMarginRight: number;
    hudControlH: number;
    coinBarGap: number;
    backBtnX: number;
    hudRowY: number;
  } {
    const insets = getViewportSafeInsets();
    const hudMarginTop = compact
      ? Math.max(10, Math.round(vh * 0.024))
      : Math.max(16, Math.round(vh * 0.042));
    const hudMarginRight = compact
      ? Math.max(12, Math.round(vw * 0.024))
      : Math.max(18, Math.round(vw * 0.028));
    const hudControlH = compact
      ? Math.max(44, Math.min(58, Math.round(Math.min(vw, vh) * 0.12)))
      : Math.max(52, Math.min(160, Math.round(Math.min(vw, vh) * 0.1055)));
    const coinBarGap = Math.max(12, Math.round(hudControlH * 0.38));
    const backBtnX = vw - insets.right - hudMarginRight - hudControlH * 0.5;
    const hudRowY = insets.top + hudMarginTop + hudControlH * 0.5;
    return {
      insets,
      hudMarginTop,
      hudMarginRight,
      hudControlH,
      coinBarGap,
      backBtnX,
      hudRowY,
    };
  }

  private makeSelectorGlassBackButton(
    vw: number,
    vh: number,
    compact: boolean,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const { hudControlH, backBtnX, hudRowY } = this.computeSelectorTopHudMetrics(vw, vh, compact);
    const backContainer = this.add.container(backBtnX, hudRowY);
    const backHitDiam = Math.max(44, hudControlH);
    const backHit = this.add.circle(0, 0, backHitDiam * 0.5, 0x000000, 0);
    const backImg = this.textures.exists('selector_btn_back')
      ? this.add.image(0, 0, 'selector_btn_back').setScale(hudControlH / 143).setFlipX(true)
      : this.add.image(0, 0, 'btn_exit2').setDisplaySize(hudControlH, hudControlH).setFlipX(true);
    backContainer.add([backHit, backImg]);
    backContainer.setSize(backHitDiam, backHitDiam);
    backContainer.setInteractive({ useHandCursor: true });

    let navigating = false;
    backContainer.setData('pressed', false);
    backContainer.on('pointerover', () => {
      if (backContainer.getData('pressed') || navigating) return;
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({ targets: backContainer, scaleX: 1.06, scaleY: 1.06, duration: 85, ease: 'Quad.easeOut' });
    });
    backContainer.on('pointerout', () => {
      backContainer.setData('pressed', false);
      if (navigating) return;
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({ targets: backContainer, scaleX: 1, scaleY: 1, duration: 95, ease: 'Quad.easeOut' });
    });
    backContainer.on('pointerdown', () => {
      if (navigating) return;
      backContainer.setData('pressed', true);
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({
        targets: backContainer,
        scaleX: 0.86,
        scaleY: 0.86,
        duration: 55,
        ease: 'Quad.easeOut',
      });
    });
    backContainer.on('pointerup', () => {
      if (!backContainer.getData('pressed') || navigating) return;
      backContainer.setData('pressed', false);
      navigating = true;
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({
        targets: backContainer,
        scaleX: 1,
        scaleY: 1,
        duration: 85,
        ease: 'Back.easeOut',
      });
      this.time.delayedCall(90, () => {
        navigating = false;
        if (backContainer.active) {
          onClick();
        }
      });
    });
    return backContainer;
  }

  private makeRoundBlueBackButton(
    vw: number,
    vh: number,
    compact: boolean,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const insets = getViewportSafeInsets();
    const backMargin = compact ? 12 : 20;
    const backSize = compact ? 50 : Math.min(76, Math.round(Math.min(vw, vh) * 0.105));
    const backContainer = this.add.container(
      vw - insets.right - backMargin - backSize * 0.5,
      insets.top + backMargin + backSize * 0.5
    );
    const backImg = this.add.image(0, 0, 'btn_exit2').setDisplaySize(backSize, backSize);
    const backHit = this.add.circle(0, 0, backSize * 0.5, 0x000000, 0);
    backContainer.add([backHit, backImg]);
    backContainer.setSize(backSize, backSize);
    backContainer.setInteractive({ useHandCursor: true });
    let navigating = false;
    backContainer.setData('pressed', false);
    backContainer.on('pointerover', () => {
      if (backContainer.getData('pressed') || navigating) return;
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({ targets: backContainer, scaleX: 1.08, scaleY: 1.08, duration: 90, ease: 'Quad.easeOut' });
    });
    backContainer.on('pointerout', () => {
      backContainer.setData('pressed', false);
      if (navigating) return;
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({ targets: backContainer, scaleX: 1, scaleY: 1, duration: 90, ease: 'Quad.easeOut' });
    });
    backContainer.on('pointerdown', () => {
      if (navigating) return;
      backContainer.setData('pressed', true);
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({ targets: backContainer, scaleX: 0.88, scaleY: 0.88, duration: 55, ease: 'Quad.easeOut' });
    });
    backContainer.on('pointerup', () => {
      if (!backContainer.getData('pressed') || navigating) return;
      backContainer.setData('pressed', false);
      navigating = true;
      this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({ targets: backContainer, scaleX: 1, scaleY: 1, duration: 85, ease: 'Back.easeOut' });
      this.time.delayedCall(90, () => {
        navigating = false;
        if (backContainer.active) {
          onClick();
        }
      });
    });
    return backContainer;
  }

  private playUiClickOnly(): void {
    gameBus.emit('ui:unlock-audio');
    if (!this.hudState.muted && this.cache.audio.exists('sfx_click')) {
      try {
        this.sound.play('sfx_click', { volume: 0.45 });
      } catch {
        // Ignore before first audio unlock if browser blocks
      }
    }
  }

  private isFullscreenActive(): boolean {
    if (typeof document === 'undefined') return false;
    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
  }

  private toggleFullscreen(): void {
    this.playUiClickOnly();
    if (typeof document === 'undefined') return;
    try {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
        webkitExitFullscreen?: () => Promise<void> | void;
      };
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      let result: Promise<void> | void | undefined;
      if (this.isFullscreenActive()) {
        if (typeof doc.exitFullscreen === 'function') {
          result = doc.exitFullscreen();
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          result = doc.webkitExitFullscreen();
        }
      } else {
        if (typeof el.requestFullscreen === 'function') {
          result = el.requestFullscreen();
        } else if (typeof el.webkitRequestFullscreen === 'function') {
          result = el.webkitRequestFullscreen();
        }
      }
      if (result && typeof (result as Promise<void>).catch === 'function') {
        void (result as Promise<void>).catch(() => {
          // Ignore fullscreen rejection on restricted devices/browsers
        });
      }
    } catch {
      // Ignore fullscreen errors on restricted devices/browsers
    }
  }

  private readonly onFullscreenChange = (): void => {
    if (this.hudState.screen === 'settings') {
      this.renderOverlay();
    }
  };

  private measureCanvasCtx?: CanvasRenderingContext2D | null;

  private computeUniformFontSize(
    texts: string[],
    maxWidth: number,
    maxFontPx: number,
    minFontPx = 10,
    paddingX = 4
  ): number {
    const upper = Math.max(minFontPx, Math.floor(maxFontPx * 2) / 2);
    if (texts.length === 0 || maxWidth <= 0) return upper;
    if (this.measureCanvasCtx === undefined) {
      const c = document.createElement('canvas');
      this.measureCanvasCtx = c.getContext('2d');
    }
    const ctx = this.measureCanvasCtx;
    const availW = Math.max(16, maxWidth - paddingX * 2);
    if (!ctx) return upper;

    const maxWidthAt = (px: number): number => {
      ctx.font = `400 ${px}px 'Baloo Cyrillic', sans-serif`;
      let widest = 0;
      for (const str of texts) {
        const w = ctx.measureText(str).width;
        if (w > widest) widest = w;
      }
      return widest;
    };

    const widestAtUpper = maxWidthAt(upper);
    if (widestAtUpper <= availW || widestAtUpper <= 0) {
      return upper;
    }

    let lo = minFontPx;
    let hi = upper;
    while (hi - lo > 0.5) {
      const mid = (lo + hi) * 0.5;
      if (maxWidthAt(mid) <= availW) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return Math.max(minFontPx, Math.floor(lo * 2) / 2);
  }

  private ensureSelectorDizzyTextures(): void {
    if (!this.textures.exists('selector_dizzy_star')) {
      const size = 128;
      const tex = this.textures.createCanvas('selector_dizzy_star', size, size);
      if (tex) {
        const ctx = tex.getContext();
        const cx = size * 0.5;
        const cy = size * 0.5;
        const outerR = 49;
        const innerR = 23;
        const pts: Array<{ x: number; y: number }> = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
          pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
        }

        const traceRoundedStar = (): void => {
          ctx.beginPath();
          for (let i = 0; i < pts.length; i++) {
            const prev = pts[(i - 1 + pts.length) % pts.length];
            const curr = pts[i];
            const next = pts[(i + 1) % pts.length];
            const blend = i % 2 === 0 ? 0.16 : 0.22;
            const p1x = curr.x + (prev.x - curr.x) * blend;
            const p1y = curr.y + (prev.y - curr.y) * blend;
            const p2x = curr.x + (next.x - curr.x) * blend;
            const p2y = curr.y + (next.y - curr.y) * blend;
            if (i === 0) ctx.moveTo(p1x, p1y);
            else ctx.lineTo(p1x, p1y);
            ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
          }
          ctx.closePath();
        };

        // Warm sunny golden-yellow gradient matching the bull's hand-inked style
        const grad = ctx.createLinearGradient(cx - 20, cy - outerR, cx + 22, cy + outerR);
        grad.addColorStop(0, '#fff9a8');
        grad.addColorStop(0.45, '#ffdf44');
        grad.addColorStop(1, '#f4a322');

        traceRoundedStar();
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp dark warm-brown cartoon outline
        ctx.lineWidth = 7.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#3b1f14';
        ctx.stroke();

        // Soft top-left specular gleam
        ctx.save();
        traceRoundedStar();
        ctx.clip();
        const spec = ctx.createRadialGradient(cx - 12, cy - 16, 2, cx - 10, cy - 12, 34);
        spec.addColorStop(0, 'rgba(255, 255, 245, 0.85)');
        spec.addColorStop(0.55, 'rgba(255, 250, 200, 0.28)');
        spec.addColorStop(1, 'rgba(255, 245, 180, 0)');
        ctx.fillStyle = spec;
        ctx.fillRect(0, 0, size, size);
        ctx.restore();

        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    if (!this.textures.exists('selector_dizzy_dot')) {
      const size = 40;
      const tex = this.textures.createCanvas('selector_dizzy_dot', size, size);
      if (tex) {
        const ctx = tex.getContext();
        const cx = size * 0.5;
        const cy = size * 0.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 11, 0, Math.PI * 2);
        const grad = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 11);
        grad.addColorStop(0, '#fffce0');
        grad.addColorStop(0.65, '#ffe055');
        grad.addColorStop(1, '#f0a224');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 4.2;
        ctx.strokeStyle = '#3b1f14';
        ctx.stroke();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    if (!this.textures.exists('selector_dizzy_glow')) {
      const size = 64;
      const tex = this.textures.createCanvas('selector_dizzy_glow', size, size);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 248, 175, 0.92)');
        grad.addColorStop(0.45, 'rgba(255, 214, 72, 0.44)');
        grad.addColorStop(1, 'rgba(255, 188, 40, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }
  }

  private getDefeatedBossCleanTextureKey(baseKey: string): string {
    const cfg = DEFEATED_BOSS_DIZZY_CONFIG[baseKey];
    if (!cfg || !this.textures.exists(baseKey)) return baseKey;
    const cleanKey = `${baseKey}__nostars`;
    if (this.textures.exists(cleanKey)) return cleanKey;

    const srcTex = this.textures.get(baseKey);
    const srcImg = srcTex.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
    if (!srcImg) return baseKey;
    const w = srcImg.width || 0;
    const h = srcImg.height || 0;
    if (w <= 0 || h <= 0) return baseKey;

    const canvasTex = this.textures.createCanvas(cleanKey, w, h);
    if (!canvasTex) return baseKey;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(srcImg, 0, 0, w, h);
    ctx.clearRect(cfg.clearRect.x, cfg.clearRect.y, cfg.clearRect.w, cfg.clearRect.h);
    canvasTex.refresh();
    canvasTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    return cleanKey;
  }

  private attachDefeatedBossDizzyStars(
    bossTexKey: string,
    bossW: number,
    bossH: number,
    bossX: number,
    bossY: number,
    bossScale: number,
    children: Phaser.GameObjects.GameObject[]
  ): void {
    const cfg = DEFEATED_BOSS_DIZZY_CONFIG[bossTexKey];
    if (!cfg) return;

    this.ensureSelectorDizzyTextures();

    const leftX = bossX - bossW * 0.5 * bossScale;
    const topY = bossY - bossH * bossScale;
    const orbitCx = leftX + cfg.cx * bossScale;
    const orbitCy = topY + cfg.cy * bossScale;
    const rx = cfg.rx * bossScale;
    const ry = cfg.ry * bossScale;
    const starDisplaySize = cfg.starSize * bossScale;
    const dotDisplaySize = Math.max(5, starDisplaySize * 0.25);

    const container = this.add.container(orbitCx, orbitCy);
    const swirlBackGfx = this.add.graphics();
    const swirlFrontGfx = this.add.graphics();
    container.add([swirlBackGfx, swirlFrontGfx]);

    const items: SelectorDizzyStarItem[] = [];
    const starCount = 3;
    for (let i = 0; i < starCount; i++) {
      const baseAngle = (i * Math.PI * 2) / starCount - 0.35;
      const glow = this.add
        .image(0, 0, 'selector_dizzy_glow')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.5);
      const sprite = this.add.image(0, 0, 'selector_dizzy_star');
      container.add([glow, sprite]);
      items.push({
        kind: 'star',
        sprite,
        glow,
        baseAngle,
        baseDisplaySize: starDisplaySize * (i === 0 ? 1.06 : i === 1 ? 0.96 : 1.0),
        spinSpeed: i % 2 === 0 ? 2.4 : -2.15,
        spinOffset: i * 1.15,
        radiusMult: 1.0,
        yOffset: 0,
      });
    }

    // 3 tiny orbiting cartoon dizzy dots interleaved between the stars
    for (let i = 0; i < 3; i++) {
      const baseAngle = ((i + 0.5) * Math.PI * 2) / 3 - 0.35;
      const sprite = this.add.image(0, 0, 'selector_dizzy_dot');
      container.add(sprite);
      items.push({
        kind: 'dot',
        sprite,
        baseAngle,
        baseDisplaySize: dotDisplaySize * (i === 1 ? 0.85 : 1.05),
        spinSpeed: 0,
        spinOffset: 0,
        radiusMult: i % 2 === 0 ? 1.12 : 0.86,
        yOffset: (i - 1) * 1.5 * bossScale,
      });
    }

    children.push(container);
    this.selectorDizzyAnim = {
      container,
      swirlBackGfx,
      swirlFrontGfx,
      items,
      baseX: orbitCx,
      baseY: orbitCy,
      rx,
      ry,
      tiltRad: cfg.tiltRad,
      bobAmp: bossH * bossScale * 0.0085,
      lineWidth: Math.max(1.2, 2.2 * bossScale),
      elapsed: 0,
    };
    this.updateSelectorDizzyStars(0);
  }

  private updateSelectorDizzyStars(dt: number): void {
    const anim = this.selectorDizzyAnim;
    if (!anim || !anim.container.active) return;

    anim.elapsed += dt;
    const t = anim.elapsed;
    const orbitSpeed = 2.45; // smooth cartoon revolution (~2.56s/turn)
    const cosT = Math.cos(anim.tiltRad);
    const sinT = Math.sin(anim.tiltRad);

    // Sync gentle vertical float with defeated boss's 1900ms breathing tween
    const breathPhase = (t * Math.PI) / 1.9;
    anim.container.setPosition(anim.baseX, anim.baseY - Math.sin(breathPhase) * anim.bobAmp);

    // Draw animated cartoon elliptical dizzy swirl arcs (split into back & front halves)
    const drawSwirlArc = (
      gfx: Phaser.GameObjects.Graphics,
      startA: number,
      spanA: number,
      rScale: number,
      alpha: number,
      widthMult: number
    ): void => {
      const steps = 14;
      gfx.lineStyle(anim.lineWidth * widthMult, 0x3b1f14, alpha);
      gfx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const a = startA + (spanA * s) / steps;
        const lx = Math.cos(a) * anim.rx * rScale;
        const ly = Math.sin(a) * anim.ry * rScale;
        const px = lx * cosT - ly * sinT;
        const py = lx * sinT + ly * cosT;
        if (s === 0) gfx.moveTo(px, py);
        else gfx.lineTo(px, py);
      }
      gfx.strokePath();
    };

    anim.swirlBackGfx.clear();
    anim.swirlFrontGfx.clear();
    const trailAngle = t * orbitSpeed;
    // Two concentric thin cartoon swirl arcs rotating gently behind/around the stars
    const arcs = [
      { a0: trailAngle + 0.35, span: 1.55, rScale: 0.94, w: 0.85 },
      { a0: trailAngle + 2.55, span: 1.35, rScale: 1.07, w: 0.72 },
      { a0: trailAngle + 4.45, span: 1.2, rScale: 0.84, w: 0.65 },
    ];
    for (const arc of arcs) {
      const midA = arc.a0 + arc.span * 0.5;
      const inFront = Math.sin(midA) >= 0;
      const targetGfx = inFront ? anim.swirlFrontGfx : anim.swirlBackGfx;
      const alpha = inFront ? 0.54 : 0.32;
      drawSwirlArc(targetGfx, arc.a0, arc.span, arc.rScale, alpha, arc.w);
    }

    // Update each orbiting star & dot with 3D-like elliptical perspective
    const depthEntries: Array<{ z: number; objs: Phaser.GameObjects.GameObject[] }> = [
      { z: -0.05, objs: [anim.swirlBackGfx] },
      { z: 0.05, objs: [anim.swirlFrontGfx] },
    ];

    for (const item of anim.items) {
      const a = item.baseAngle + t * orbitSpeed;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a); // -1 = back, +1 = front

      const lx = cosA * anim.rx * item.radiusMult;
      const ly = sinA * anim.ry * item.radiusMult + item.yOffset;
      const px = lx * cosT - ly * sinT;
      const py = lx * sinT + ly * cosT;

      // 3D depth factor: 0.0 at back of orbit -> 1.0 at front of orbit
      const depth01 = 0.5 + 0.5 * sinA;
      const perspScale = Phaser.Math.Linear(0.78, 1.18, depth01);
      const twinkle = item.kind === 'star' ? 1 + 0.06 * Math.sin(t * 6.5 + item.spinOffset * 2.1) : 1;
      const dispSize = item.baseDisplaySize * perspScale * twinkle;
      const alpha = Phaser.Math.Linear(0.82, 1.0, depth01);

      item.sprite.setPosition(px, py);
      item.sprite.setDisplaySize(dispSize, dispSize);
      item.sprite.setAlpha(alpha);

      if (item.kind === 'star') {
        // Smooth self-rotation + gentle tilt wobble
        const wobble = Math.sin(t * 3.8 + item.spinOffset) * 0.14;
        item.sprite.setRotation(t * item.spinSpeed + item.spinOffset + wobble);
        // Subtle warm shading in the back, crisp bright gold in front
        if (depth01 < 0.45) {
          item.sprite.setTint(0xf2d99b);
        } else {
          item.sprite.clearTint();
        }
      }

      const objs: Phaser.GameObjects.GameObject[] = [];
      if (item.glow) {
        const glowSize = dispSize * (1.55 + 0.25 * depth01);
        item.glow.setPosition(px, py);
        item.glow.setDisplaySize(glowSize, glowSize);
        item.glow.setAlpha(Phaser.Math.Linear(0.18, 0.52, depth01) * twinkle);
        objs.push(item.glow);
      }
      objs.push(item.sprite);
      depthEntries.push({ z: sinA, objs });
    }

    // Depth-sort back-to-front inside dizzyContainer
    depthEntries.sort((a, b) => a.z - b.z);
    for (const entry of depthEntries) {
      for (const obj of entry.objs) {
        anim.container.bringToTop(obj);
      }
    }
  }

  private applyCharacterAnimFrame(
    ca: NonNullable<HudScene['characterAnimState']>
  ): void {
    const t = ca.elapsed;

    // Subtle grounded breathing on dragon boy (feet stay locked at origin 0.5, 1.0)
    if (ca.dragonBoyImg?.active) {
      const breath = Math.sin(t * 2.1);
      ca.dragonBoyImg.setScale(
        ca.dragonBaseScale * (1 - breath * 0.003),
        ca.dragonBaseScale * (1 + breath * 0.006)
      );
    }

    // Gentle multi-frequency fire flicker & warm aura over palm flame
    const flicker =
      Math.sin(t * 7.3) * 0.45 +
      Math.sin(t * 13.7 + 1.1) * 0.35 +
      Math.cos(t * 4.1 + 0.6) * 0.2;
    if (ca.flameAura?.active) {
      ca.flameAura.setAlpha(0.34 + flicker * 0.08);
      ca.flameAura.setScale(ca.flameAuraBaseScale * (1 + flicker * 0.06));
    }
    if (ca.flameCore?.active) {
      ca.flameCore.setAlpha(0.28 + flicker * 0.09);
      ca.flameCore.setScale(ca.flameCoreBaseScale * (1 + flicker * 0.08));
    }

    // Soft rising embers drifting gently above the palm flame
    for (const e of ca.embers) {
      if (!e.img.active) continue;
      const p = (t * e.speed + e.phase) % 1;
      const ease = 1 - (1 - p) * (1 - p);
      const ex = e.originX + Math.sin(t * e.driftFreq + e.phase * 6.28) * e.driftAmp * p;
      const ey = e.originY - ease * e.riseDist;
      const fadeIn = Math.min(1, p / 0.18);
      const fadeOut = Math.max(0, 1 - Math.max(0, (p - 0.45) / 0.55));
      e.img.setPosition(ex, ey);
      e.img.setAlpha(fadeIn * fadeOut * 0.72);
      e.img.setScale(e.baseScale * (1 - p * 0.45));
    }
  }

  private renderOverlay(): void {
    this.titleAnimState = null;
    this.levelCompleteAnimState = null;
    this.selectorDizzyAnim = null;
    this.characterPanelRebuildFn = null;
    this.characterAnimState = null;
    this.cancelSelectorCoinCheat();
    this.selectorCoinHud = null;
    if (this.hudState.screen !== 'stories') {
      this.storiesController?.destroy();
    }
    if (this.hudState.screen !== 'dungeon') {
      this.dungeonController?.resetSessionOnExit();
    }
    if (this.hudState.screen !== 'editor') {
      this.editorController?.resetViewOnClose();
    }
    this.overlayContainer.removeAll(true);
    const s = this.hudState;
    if (s.screen === 'playing') return;

    const t = getTranslations(s.language);
    const { width: vw, height: vh } = syncUiCamera(this);
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;

    if (s.screen === 'stories') {
      this.storiesController?.setLanguage(s.language);
      this.storiesController?.render(s, vw, vh);
      return;
    }

    if (s.screen === 'dungeon') {
      this.dungeonController?.render(s, vw, vh);
      return;
    }

    if (s.screen === 'editor') {
      this.editorController?.render(vw, vh, compact, s);
      return;
    }

    if (s.screen === 'title') {
      const portrait = vw < vh;
      const baseBg = this.add.rectangle(cx, cy, vw, vh, 0x08181e, 1);
      const children: Phaser.GameObjects.GameObject[] = [baseBg];

      const hasSeparatedLogo =
        this.textures.exists('title_bg_nologo') && this.textures.exists('title_logo');
      const bgKey = hasSeparatedLogo ? 'title_bg_nologo' : 'title_bg';

      const sceneContainer = this.add.container(cx, cy);
      let sceneBaseX = cx;
      let sceneBaseY = cy;
      let bgScale = 1;
      let dispW = vw;
      let dispH = vh;
      let mistFar: Phaser.GameObjects.TileSprite | undefined;
      let mistNear: Phaser.GameObjects.TileSprite | undefined;
      const windowGlows: Array<{
        img: Phaser.GameObjects.Image;
        dimOverlay?: Phaser.GameObjects.Graphics;
        blinkable: boolean;
        baseAlpha: number;
        baseScale: number;
        phase: number;
        speed1: number;
        speed2: number;
      }> = [];
      let swordSheenImg: Phaser.GameObjects.Image | undefined;
      let swordFlashImg: Phaser.GameObjects.Image | undefined;
      let swordFlashBaseScale = 0.7;

      if (this.textures.exists(bgKey)) {
        const bgImg = this.add.image(0, 0, bgKey);
        const imgW = bgImg.width || 2600;
        const imgH = bgImg.height || 1440;

        if (portrait) {
          const baseScale = Math.max(vw / BG_SAFE_WIDTH, (vh * 0.55) / BG_SAFE_HEIGHT);
          bgScale = Math.max(baseScale, vw / imgW, (vh * 0.55) / imgH);
          dispW = imgW * bgScale;
          dispH = imgH * bgScale;
          const safeW = imgW > BG_SAFE_WIDTH ? BG_SAFE_WIDTH * bgScale : dispW;
          const desiredX = cx + (0.5 - 0.36) * safeW;
          const minX = vw - dispW * 0.5;
          const maxX = dispW * 0.5;
          sceneBaseX = Phaser.Math.Clamp(desiredX, minX, maxX);
          sceneBaseY = Math.min(dispH * 0.5, vh * 0.32);
        } else {
          bgScale = computeSafeZoneCoverScale(vw, vh, imgW, imgH);
          dispW = imgW * bgScale;
          dispH = imgH * bgScale;
          sceneBaseX = cx;
          sceneBaseY = cy;
        }

        bgImg.setScale(bgScale);
        sceneContainer.setPosition(sceneBaseX, sceneBaseY);
        sceneContainer.add(bgImg);

        // Subtle warm candlelit flickering/pulsing glows on the castle's lit windows & archway,
        // plus dark arched overlays so any individual window can blink off/dim cleanly
        if (this.textures.exists('checkpoint_glow')) {
          const castleLights: Array<{
            nx: number;
            ny: number;
            radiusPx: number;
            alpha: number;
            tint: number;
            blinkable: boolean;
            winW?: number;
            winH?: number;
          }> = [
            // Main central arched window (brightest warm hearth glow)
            { nx: 0.5858, ny: 0.4428, radiusPx: 92, alpha: 0.58, tint: 0xffdf7d, blinkable: true, winW: 28, winH: 42 },
            // Lower castle gate archway (soft inviting warm pulse - not a window)
            { nx: 0.5855, ny: 0.502, radiusPx: 72, alpha: 0.24, tint: 0xffb85c, blinkable: false },
            // Top spire window
            { nx: 0.5857, ny: 0.3025, radiusPx: 42, alpha: 0.48, tint: 0xffe48a, blinkable: true, winW: 12, winH: 18 },
            // Upper center tower window
            { nx: 0.5878, ny: 0.3765, radiusPx: 40, alpha: 0.46, tint: 0xffdf7d, blinkable: true, winW: 11, winH: 15 },
            // Mid-left tower window
            { nx: 0.5639, ny: 0.3987, radiusPx: 34, alpha: 0.42, tint: 0xffdb75, blinkable: true, winW: 8, winH: 12 },
            // Mid-right tower window
            { nx: 0.6072, ny: 0.4013, radiusPx: 34, alpha: 0.42, tint: 0xffdb75, blinkable: true, winW: 7, winH: 13 },
            // Far-left turret window
            { nx: 0.5323, ny: 0.4049, radiusPx: 32, alpha: 0.4, tint: 0xffd56b, blinkable: true, winW: 9, winH: 13 },
            // Inner-left & inner-right flanking windows
            { nx: 0.5784, ny: 0.4101, radiusPx: 26, alpha: 0.34, tint: 0xffdf7d, blinkable: true, winW: 6, winH: 8 },
            { nx: 0.5938, ny: 0.4099, radiusPx: 26, alpha: 0.34, tint: 0xffdf7d, blinkable: true, winW: 6, winH: 10 },
          ];

          castleLights.forEach((light, idx) => {
            const lx = (light.nx - 0.5) * dispW;
            const ly = (light.ny - 0.5) * dispH;

            let dimOverlay: Phaser.GameObjects.Graphics | undefined;
            if (light.blinkable && light.winW && light.winH) {
              const ow = light.winW * bgScale;
              const oh = light.winH * bgScale;
              dimOverlay = this.add.graphics();
              dimOverlay.fillStyle(0x164f5c, 1);
              dimOverlay.fillRoundedRect(
                lx - ow * 0.5,
                ly - oh * 0.5,
                ow,
                oh,
                { tl: ow * 0.5, tr: ow * 0.5, bl: ow * 0.12, br: ow * 0.12 }
              );
              dimOverlay.setAlpha(0);
              sceneContainer.add(dimOverlay);
            }

            const baseGlowScale = (light.radiusPx * bgScale) / 128;
            const glowImg = this.add
              .image(lx, ly, 'checkpoint_glow')
              .setScale(baseGlowScale)
              .setTint(light.tint)
              .setAlpha(light.alpha)
              .setBlendMode(Phaser.BlendModes.ADD);
            sceneContainer.add(glowImg);
            windowGlows.push({
              img: glowImg,
              dimOverlay,
              blinkable: light.blinkable,
              baseAlpha: light.alpha,
              baseScale: baseGlowScale,
              phase: idx * 1.37,
              speed1: 2.1 + (idx % 4) * 0.45,
              speed2: 4.3 + (idx % 3) * 0.65,
            });
          });
        }

        // Soft drifting forest mist/fog layers moving gently across valley and castle base
        if (this.textures.exists('title_mist_tex')) {
          const mistW = dispW * 1.15;
          const farMistH = Math.max(110, Math.round(dispH * 0.3));
          mistFar = this.add
            .tileSprite(0, dispH * 0.11, mistW, farMistH, 'title_mist_tex')
            .setTint(0x9cf7eb)
            .setAlpha(0.25)
            .setBlendMode(Phaser.BlendModes.SCREEN);
          mistFar.tileScaleX = Math.max(0.75, dispW / 1280);
          mistFar.tileScaleY = farMistH / 256;
          sceneContainer.add(mistFar);

          const nearMistH = Math.max(100, Math.round(dispH * 0.24));
          mistNear = this.add
            .tileSprite(0, dispH * 0.22, mistW, nearMistH, 'title_mist_tex')
            .setTint(0xc8fff5)
            .setAlpha(0.17)
            .setBlendMode(Phaser.BlendModes.SCREEN);
          mistNear.tileScaleX = Math.max(0.95, dispW / 1024);
          mistNear.tileScaleY = nearMistH / 256;
          mistNear.tilePositionX = 180;
          sceneContainer.add(mistNear);
        }

        // Sword blade sheen overlay (256x128 POT CanvasTexture) + tip star flash
        if (!this.textures.exists('title_sword_sheen')) {
          const swordTex = this.textures.createCanvas('title_sword_sheen', 256, 128);
          if (swordTex) {
            swordTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
          }
        }
        if (this.textures.exists('title_sword_sheen')) {
          // Matches new sword blade bounding box [1154..1414] x [777..911] in 2600x1440 image space
          const swCenterNx = 1284 / 2600;
          const swCenterNy = 844 / 1440;
          swordSheenImg = this.add
            .image(
              (swCenterNx - 0.5) * dispW,
              (swCenterNy - 0.5) * dispH,
              'title_sword_sheen'
            )
            .setOrigin(0.5)
            .setDisplaySize((260 / 2600) * dispW, (134 / 1440) * dispH)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setAlpha(0)
            .setVisible(false);
          sceneContainer.add(swordSheenImg);
        }

        const swordFlashKey = this.textures.exists('title_star_flash')
          ? 'title_star_flash'
          : this.textures.exists('sparkle_px')
            ? 'sparkle_px'
            : '';
        if (swordFlashKey) {
          const isStarTex = swordFlashKey === 'title_star_flash';
          swordFlashBaseScale = (isStarTex ? 0.88 : 1.35) * bgScale;
          const tipNx = 1413 / 2600;
          const tipNy = 779 / 1440;
          swordFlashImg = this.add
            .image((tipNx - 0.5) * dispW, (tipNy - 0.5) * dispH, swordFlashKey)
            .setTint(0xf2ffff)
            .setAlpha(0)
            .setScale(swordFlashBaseScale)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setVisible(false);
          sceneContainer.add(swordFlashImg);
        }

        children.push(sceneContainer);

        if (portrait) {
          const fadeH = Math.round(vh * 0.14);
          const fadeTop = sceneBaseY + dispH * 0.5 - fadeH;
          const fadeGfx = this.add.graphics();
          const steps = 12;
          for (let i = 0; i < steps; i++) {
            const frac = (i + 1) / steps;
            const y0 = fadeTop + (i / steps) * fadeH;
            fadeGfx.fillStyle(0x08181e, frac * frac);
            fadeGfx.fillRect(0, y0, vw, Math.ceil(fadeH / steps) + 1);
          }
          children.push(fadeGfx);
        }
      }

      // Stationary "BLAZZY TALES" wooden logo anchored to the central 1920x1080 safe zone
      const safeDispW = dispW > BG_SAFE_WIDTH * bgScale ? BG_SAFE_WIDTH * bgScale : dispW;
      const safeDispH = dispH > BG_SAFE_HEIGHT * bgScale ? BG_SAFE_HEIGHT * bgScale : dispH;
      let logoContainer: Phaser.GameObjects.Container | undefined;
      const logoBaseX = sceneBaseX + (0.320312 - 0.5) * safeDispW;
      const logoBaseY = sceneBaseY + (0.218981 - 0.5) * safeDispH;
      let logoGlow: Phaser.GameObjects.Image | undefined;
      let logoSheenImg: Phaser.GameObjects.Image | undefined;
      const logoSparkles: Array<{
        img: Phaser.GameObjects.Image;
        active: boolean;
        elapsed: number;
        duration: number;
        baseScale: number;
        rotDir: number;
      }> = [];

      if (hasSeparatedLogo) {
        logoContainer = this.add.container(logoBaseX, logoBaseY).setScale(bgScale);

        if (this.textures.exists('checkpoint_glow')) {
          logoGlow = this.add
            .image(0, 12, 'checkpoint_glow')
            .setDisplaySize(760, 420)
            .setTint(0xffe17d)
            .setAlpha(0.11)
            .setBlendMode(Phaser.BlendModes.ADD);
          logoContainer.add(logoGlow);
        }

        const logoImg = this.add.image(0, 0, 'title_logo').setOrigin(0.5);
        logoContainer.add(logoImg);

        // Diagonal light sheen overlay clipped strictly to the title_logo silhouette (256x256 POT)
        if (!this.textures.exists('title_logo_sheen')) {
          const sheenTex = this.textures.createCanvas('title_logo_sheen', 256, 256);
          if (sheenTex) {
            sheenTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
          }
        }
        if (this.textures.exists('title_logo_sheen')) {
          const logoW = logoImg.width || 638;
          const logoH = logoImg.height || 361;
          logoSheenImg = this.add
            .image(0, 0, 'title_logo_sheen')
            .setOrigin(0.5)
            .setDisplaySize(logoW, logoH)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setAlpha(0)
            .setVisible(false);
          logoContainer.add(logoSheenImg);
        }

        // Occasional bright star-like glints/flashes on the logo letters and metal rivets
        const flashKey = this.textures.exists('title_star_flash')
          ? 'title_star_flash'
          : this.textures.exists('sparkle_px')
            ? 'sparkle_px'
            : '';
        if (flashKey) {
          const isStarTex = flashKey === 'title_star_flash';
          const scaleUnit = isStarTex ? 0.72 : 1.15;
          const flashSpots: Array<{
            x: number;
            y: number;
            scale: number;
            duration: number;
            tint: number;
            rotDir: number;
          }> = [
            // Top-left edge of "B"
            { x: -206, y: -74, scale: 1.05 * scaleUnit, duration: 0.72, tint: 0xfffdf0, rotDir: 1 },
            // Upper crown of "A" / "Z" in "BLAZZY"
            { x: -28, y: -82, scale: 0.92 * scaleUnit, duration: 0.78, tint: 0xfff4b8, rotDir: -1 },
            // Upper-right edge of "Y"
            { x: 214, y: -64, scale: 1.12 * scaleUnit, duration: 0.75, tint: 0xffffff, rotDir: 1 },
            // Golden "T" corner in "TALES"
            { x: -124, y: 34, scale: 0.88 * scaleUnit, duration: 0.74, tint: 0xffe994, rotDir: -1 },
            // Center-right of "E" / "S" in "TALES"
            { x: 112, y: 66, scale: 0.96 * scaleUnit, duration: 0.8, tint: 0xfff7cc, rotDir: 1 },
            // Top-right corner rivet gleam
            { x: 268, y: -88, scale: 0.78 * scaleUnit, duration: 0.68, tint: 0xffffff, rotDir: -1 },
          ];
          for (const spot of flashSpots) {
            const sp = this.add
              .image(spot.x, spot.y, flashKey)
              .setTint(spot.tint)
              .setAlpha(0)
              .setScale(spot.scale)
              .setBlendMode(Phaser.BlendModes.ADD)
              .setVisible(false);
            logoContainer.add(sp);
            logoSparkles.push({
              img: sp,
              active: false,
              elapsed: 0,
              duration: spot.duration,
              baseScale: spot.scale,
              rotDir: spot.rotDir,
            });
          }
        }

        children.push(logoContainer);
      }

      // Floating magical fireflies / golden-cyan forest particles drifting upward and swaying
      const fireflies: Array<{
        img: Phaser.GameObjects.Image;
        x: number;
        y: number;
        baseX: number;
        vy: number;
        swayAmp: number;
        swaySpeed: number;
        phase: number;
        pulseSpeed: number;
        pulsePhase: number;
        baseScale: number;
        maxAlpha: number;
        minY: number;
        maxY: number;
      }> = [];

      if (this.textures.exists('title_firefly_tex')) {
        const fireflyCount = portrait ? 20 : 28;
        const maxY = portrait ? Math.min(vh * 0.62, dispH) : vh + 18;
        const minY = -18;
        const palette = [0xffe97d, 0x7fffe8, 0xffd25a, 0xa8fff6, 0xfff3ad];
        for (let i = 0; i < fireflyCount; i++) {
          // Deterministic golden-ratio distribution so fireflies look balanced immediately on frame 1
          const fracX = ((i * 0.6180339887 + 0.07) % 1);
          const fracY = ((i * 0.3819660113 + 0.13) % 1);
          const baseX = vw * (0.04 + fracX * 0.92);
          const y = minY + fracY * (maxY - minY);
          const baseScale = (compact ? 0.24 : 0.3) + (i % 5) * 0.095;
          const tint = palette[i % palette.length];
          const maxAlpha = 0.52 + (i % 4) * 0.11;
          const img = this.add
            .image(baseX, y, 'title_firefly_tex')
            .setTint(tint)
            .setScale(baseScale)
            .setAlpha(maxAlpha * 0.7)
            .setBlendMode(Phaser.BlendModes.ADD);
          children.push(img);
          fireflies.push({
            img,
            x: baseX,
            y,
            baseX,
            vy: 14 + (i % 6) * 4.5,
            swayAmp: 10 + (i % 5) * 5.5,
            swaySpeed: 0.75 + (i % 4) * 0.28,
            phase: i * 1.7,
            pulseSpeed: 1.5 + (i % 5) * 0.42,
            pulsePhase: i * 2.1,
            baseScale,
            maxAlpha,
            minY,
            maxY,
          });
        }
      }

      let playBtn: Phaser.GameObjects.Container | undefined;
      let playGlow: Phaser.GameObjects.Image | undefined;
      let playGlowBaseW = 0;
      let playGlowBaseH = 0;

      if (portrait) {
        const panelW = Math.min(vw - 24, 384);
        const panelH = Math.min(vh * 0.52, 412);
        const panelLeft = (vw - panelW) * 0.5;
        const panelTop = vh - panelH - 28;
        const panelCx = vw * 0.5;

        const panel = this.add.graphics();
        panel.fillStyle(0xeef8f6, 0.34);
        panel.fillRoundedRect(panelLeft, panelTop, panelW, panelH, 20);
        panel.lineStyle(1.5, 0xffffff, 0.45);
        panel.strokeRoundedRect(panelLeft, panelTop, panelW, panelH, 20);
        children.push(panel);

        const btnW = Math.min(panelW - 56, 232);
        const btnH = Math.min(Math.round(btnW * (160 / 431)), Math.floor((panelH - 64) / 5));
        const adjW = Math.round(btnH * (431 / 160));
        const gap = Math.max(7, Math.floor((panelH - 28 - btnH * 5) / 4.4));
        const startY = panelTop + 14 + btnH * 0.5;

        const settingsBtn = this.makeGlossyMenuButton('btn_menu_settings', adjW, btnH, t.menuSettings, () => {
          gameBus.emit('ui:open-settings');
        });
        settingsBtn.setPosition(panelCx, startY);

        const storiesBtn = this.makeGlossyMenuButton('btn_menu_shop', adjW, btnH, t.menuStories, () => {
          gameBus.emit('ui:open-stories');
        });
        storiesBtn.setPosition(panelCx, startY + (btnH + gap));

        const dungeonBtn = this.makeGlossyMenuButton('btn_menu_shop', adjW, btnH, t.menuDungeon, () => {
          gameBus.emit('ui:open-dungeon');
        });
        dungeonBtn.setPosition(panelCx, startY + 2 * (btnH + gap));

        const charBtn = this.makeGlossyMenuButton('btn_menu_map', adjW, btnH, t.menuCharacter, () => {
          gameBus.emit('ui:open-character');
        });
        charBtn.setPosition(panelCx, startY + 3 * (btnH + gap));

        const playY = panelTop + panelH - 14 - btnH * 0.5;
        if (this.textures.exists('title_play_glow')) {
          playGlowBaseW = adjW * 1.24;
          playGlowBaseH = btnH * 1.68;
          playGlow = this.add
            .image(panelCx, playY, 'title_play_glow')
            .setDisplaySize(playGlowBaseW, playGlowBaseH)
            .setAlpha(0.36)
            .setBlendMode(Phaser.BlendModes.ADD);
          children.push(playGlow);
        }

        playBtn = this.makeGlossyMenuButton('btn_menu_play', adjW, btnH, t.menuPlay, () => {
          gameBus.emit('ui:open-selector');
        });
        playBtn.setPosition(panelCx, playY);

        children.push(settingsBtn, storiesBtn, dungeonBtn, charBtn, playBtn);
      } else {
        // Landscape layout matching reference image: tall semi-transparent vertical panel on right side
        const panelW = Phaser.Math.Clamp(Math.round(vw * 0.325), 236, 406);
        const rightMargin = Math.max(14, Math.round(vw * 0.044));
        const panelLeft = vw - rightMargin - panelW;
        const panelCx = panelLeft + panelW * 0.5;

        const panel = this.add.graphics();
        panel.fillStyle(0xf2fbfa, 0.36);
        panel.fillRect(panelLeft, 0, panelW, vh);
        panel.lineStyle(1.5, 0xffffff, 0.32);
        panel.lineBetween(panelLeft, 0, panelLeft, vh);
        panel.lineBetween(panelLeft + panelW, 0, panelLeft + panelW, vh);
        children.push(panel);

        const btnW = Math.min(panelW - 56, 276);
        const btnH = Math.min(Math.round(btnW * (160 / 431)), Math.floor(vh * 0.125));
        const adjW = Math.round(btnH * (431 / 160));
        const topPad = Math.max(20, Math.round(vh * 0.058));
        const gap = Math.max(10, Math.min(22, Math.round(vh * 0.026)));

        const settingsBtn = this.makeGlossyMenuButton('btn_menu_settings', adjW, btnH, t.menuSettings, () => {
          gameBus.emit('ui:open-settings');
        });
        settingsBtn.setPosition(panelCx, topPad + btnH * 0.5);

        const storiesBtn = this.makeGlossyMenuButton('btn_menu_shop', adjW, btnH, t.menuStories, () => {
          gameBus.emit('ui:open-stories');
        });
        storiesBtn.setPosition(panelCx, topPad + btnH * 0.5 + (btnH + gap));

        const dungeonBtn = this.makeGlossyMenuButton('btn_menu_shop', adjW, btnH, t.menuDungeon, () => {
          gameBus.emit('ui:open-dungeon');
        });
        dungeonBtn.setPosition(panelCx, topPad + btnH * 0.5 + 2 * (btnH + gap));

        const charBtn = this.makeGlossyMenuButton('btn_menu_map', adjW, btnH, t.menuCharacter, () => {
          gameBus.emit('ui:open-character');
        });
        charBtn.setPosition(panelCx, topPad + btnH * 0.5 + 3 * (btnH + gap));

        const playY = Math.max(
          topPad + btnH * 0.5 + 3 * (btnH + gap) + btnH + 18,
          vh - Math.max(22, Math.round(vh * 0.062)) - btnH * 0.5
        );
        if (this.textures.exists('title_play_glow')) {
          playGlowBaseW = adjW * 1.24;
          playGlowBaseH = btnH * 1.68;
          playGlow = this.add
            .image(panelCx, playY, 'title_play_glow')
            .setDisplaySize(playGlowBaseW, playGlowBaseH)
            .setAlpha(0.36)
            .setBlendMode(Phaser.BlendModes.ADD);
          children.push(playGlow);
        }

        playBtn = this.makeGlossyMenuButton('btn_menu_play', adjW, btnH, t.menuPlay, () => {
          gameBus.emit('ui:open-selector');
        });
        playBtn.setPosition(panelCx, playY);

        children.push(settingsBtn, storiesBtn, dungeonBtn, charBtn, playBtn);
      }

      const verFontSize = compact ? 13 : 15;
      const versionLabel = this.add
        .text(compact ? 14 : 20, vh - (compact ? 8 : 14), 'ver 1.15', {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${verFontSize}px`,
          color: '#eef9f4',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0, 1)
        .setAlpha(0.92);
      children.push(versionLabel);

      this.titleAnimState = {
        elapsed: 0,
        vw,
        vh,
        portrait,
        mistFar,
        mistNear,
        windowGlows,
        windowBlink: {
          active: false,
          windowIdx: -1,
          lastWindowIdx: -1,
          blinksRemaining: 0,
          cycleElapsed: 0,
          cycleDuration: 0.36,
          cooldown: Phaser.Math.FloatBetween(7, 20),
        },
        swordSheenImg,
        swordFlashImg,
        swordFlashBaseScale,
        swordSheen: {
          active: false,
          elapsed: 0,
          duration: 0.78,
          cooldown: Phaser.Math.FloatBetween(4, 10),
          flashTriggered: false,
        },
        swordFlash: {
          active: false,
          elapsed: 0,
          duration: 0.66,
        },
        logoContainer,
        logoGlow,
        logoSheenImg,
        logoSheen: {
          active: false,
          elapsed: 0,
          duration: 1.15,
          cooldown: Phaser.Math.FloatBetween(4, 10),
        },
        logoSparkles,
        logoSparkleCooldown: Phaser.Math.FloatBetween(3.0, 7.0),
        lastLogoSparkleIdx: -1,
        fireflies,
        playBtn,
        playGlow,
        playGlowBaseW,
        playGlowBaseH,
      };

      this.overlayContainer.add(children);
      return;
    }

    if (s.screen === 'character') {
      const baseBg = this.add.rectangle(cx, cy, vw, vh, 0x082026, 1);
      const children: Phaser.GameObjects.GameObject[] = [baseBg];

      let bgScale = computeSafeZoneCoverScale(vw, vh, 2600, 1440);
      if (this.textures.exists('character_bg')) {
        const bgImg = this.add.image(cx, cy, 'character_bg');
        const imgW = bgImg.width || 2600;
        const imgH = bgImg.height || 1440;
        bgScale = computeSafeZoneCoverScale(vw, vh, imgW, imgH);
        bgImg.setScale(bgScale).setPosition(cx, cy);
        children.push(bgImg);
      }

      // 1920x1080 safe-zone layout matching character_win_example.jpg (sprites cropped from 2688x1512 = 1.4x safe)
      const portrait = vh > vw;
      const safeScale = Math.min(bgScale, vw / BG_SAFE_WIDTH, vh / BG_SAFE_HEIGHT);
      const safeToSpriteScale = 1 / 1.4;
      let layoutScale = safeScale;
      let toScreenX = (sx: number): number => cx + (sx - BG_SAFE_WIDTH * 0.5) * safeScale;
      let toScreenY = (sy: number): number => cy + (sy - BG_SAFE_HEIGHT * 0.5) * safeScale;

      if (portrait) {
        layoutScale = Math.min((vw * 0.52) / 737.14, (vh * 0.27) / 970);
        const anchorCenterX = 459.29;
        const anchorBottomY = 1050.0;
        const targetBottomY = Math.round(vh * 0.365);
        toScreenX = (sx: number): number => cx + (sx - anchorCenterX) * layoutScale;
        toScreenY = (sy: number): number => targetBottomY + (sy - anchorBottomY) * layoutScale;
      }

      const spriteScale = layoutScale * safeToSpriteScale;

      // 1. Stone pedestal on left side of the 1920x1080 safe zone
      if (this.textures.exists('char_pedestal')) {
        const pedImg = this.add
          .image(toScreenX(459.29), toScreenY(865.71), 'char_pedestal')
          .setOrigin(0.5, 0.5)
          .setScale(spriteScale);
        children.push(pedImg);
      }

      // 2. Soft additive fire aura behind the palm flame
      const flameX = toScreenX(280.48);
      const flameY = toScreenY(432.43);
      let flameAura: Phaser.GameObjects.Image | undefined;
      const flameAuraBaseScale = (195 / 128) * layoutScale;
      if (this.textures.exists('flame_aura_glow')) {
        flameAura = this.add
          .image(flameX, flameY, 'flame_aura_glow')
          .setOrigin(0.5, 0.5)
          .setScale(flameAuraBaseScale)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(0.34);
        children.push(flameAura);
      }

      // 3. Dragon boy standing grounded on the stone pedestal (anchored at bottom-center)
      let dragonBoyImg: Phaser.GameObjects.Image | undefined;
      if (this.textures.exists('char_dragon_boy')) {
        dragonBoyImg = this.add
          .image(toScreenX(412.5), toScreenY(759.29), 'char_dragon_boy')
          .setOrigin(0.5, 1.0)
          .setScale(spriteScale);
        children.push(dragonBoyImg);
      }

      // 4. Subtle flickering core highlight & rising embers over his palm flame
      let flameCore: Phaser.GameObjects.Image | undefined;
      const flameCoreBaseScale = (88 / 64) * layoutScale;
      if (this.textures.exists('flame_core_tex')) {
        flameCore = this.add
          .image(flameX, flameY + 8 * layoutScale, 'flame_core_tex')
          .setOrigin(0.5, 0.5)
          .setScale(flameCoreBaseScale)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(0.28);
        children.push(flameCore);
      }

      const embers: NonNullable<HudScene['characterAnimState']>['embers'] = [];
      if (this.textures.exists('flame_core_tex')) {
        const emberSpecs = [
          { dx: -14, dy: -22, rise: 68, amp: 10, freq: 2.3, phase: 0.0, speed: 0.42, scale: 0.24, tint: 0xffc84a },
          { dx: 10, dy: -28, rise: 82, amp: 13, freq: 1.9, phase: 0.34, speed: 0.36, scale: 0.2, tint: 0xff8a2a },
          { dx: -4, dy: -16, rise: 60, amp: 8, freq: 2.7, phase: 0.67, speed: 0.48, scale: 0.18, tint: 0xffe484 },
        ];
        for (const spec of emberSpecs) {
          const ox = flameX + spec.dx * layoutScale;
          const oy = flameY + spec.dy * layoutScale;
          const baseScale = spec.scale * layoutScale;
          const img = this.add
            .image(ox, oy, 'flame_core_tex')
            .setOrigin(0.5, 0.5)
            .setScale(baseScale)
            .setTint(spec.tint)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setAlpha(0);
          children.push(img);
          embers.push({
            img,
            originX: ox,
            originY: oy,
            riseDist: spec.rise * layoutScale,
            driftAmp: spec.amp * layoutScale,
            driftFreq: spec.freq,
            phase: spec.phase,
            speed: spec.speed,
            baseScale,
          });
        }
      }

      this.characterAnimState = {
        elapsed: this.characterAnimElapsed,
        dragonBoyImg,
        dragonBaseScale: spriteScale,
        flameAura,
        flameAuraBaseScale,
        flameCore,
        flameCoreBaseScale,
        embers,
      };
      this.applyCharacterAnimFrame(this.characterAnimState);

      // Top-right HUD (same height, style, and gap as Level Selector)
      const {
        hudControlH,
        coinBarGap,
        backBtnX,
        hudRowY,
      } = this.computeSelectorTopHudMetrics(vw, vh, compact);

      const backContainer = this.makeSelectorGlassBackButton(vw, vh, compact, () => {
        if (this.hudState.screen === 'character') {
          gameBus.emit('ui:back-to-title');
        }
      });

      const coinPillRight = backBtnX - hudControlH * 0.5 - coinBarGap;
      const pillScale = hudControlH / 143;
      const coinFontPx = Math.max(15, Math.round(hudControlH * 0.43));

      const coinHudContainer = this.add.container(coinPillRight, hudRowY);
      const pillTexKey = this.textures.exists('selector_coin_pill_bg')
        ? 'selector_coin_pill_bg'
        : 'selector_coin_pill';
      const pillBg = this.add
        .nineslice(0, 0, pillTexKey, undefined, 343, 147, 152, 78, 0, 0)
        .setOrigin(0.5, 0.5)
        .setScale(pillScale);
      const coinIconKey = this.textures.exists('selector_coin_icon')
        ? 'selector_coin_icon'
        : 'hud_coin';
      const coinBaseScale =
        coinIconKey === 'selector_coin_icon' ? pillScale : (106 * pillScale) / 62;
      const coinIcon = this.add
        .image(0, 0, coinIconKey)
        .setOrigin(0.5, 0.5)
        .setScale(coinBaseScale);
      const coinCountText = this.add
        .text(0, 0, `${s.coins}`, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${coinFontPx}px`,
          color: '#ffffff',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setShadow(0, 1, 'rgba(0, 0, 0, 0.45)', 3, false, true);
      const coinHitSize = Math.max(44, Math.round(hudControlH * 0.96));
      const coinHitZone = this.add
        .zone(0, 0, coinHitSize, coinHitSize)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });
      coinHitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.startSelectorCoinCheat(pointer.id);
      });

      coinHudContainer.add([pillBg, coinIcon, coinCountText, coinHitZone]);
      this.selectorCoinHud = {
        container: coinHudContainer,
        pillBg,
        coinIcon,
        coinBaseScale,
        countText: coinCountText,
        coinHitZone,
        pillScale,
        hudControlH,
        pillRightX: coinPillRight,
        pillCy: hudRowY,
      };
      this.updateSelectorCoinHud(s.coins);
      const coinPillDisplayW = pillBg.width * pillScale;
      const coinPillLeftX = coinPillRight - coinPillDisplayW;

      // Tabbed Character Upgrade Window + Top Title inside an isolated container
      // so switching tabs never interrupts or resets the dragon boy animation.
      const characterPanelContainer = this.add.container(0, 0);
      const rebuildCharacterPanel = (justUpgraded: FlameUpgradeId | null): void => {
        if (!characterPanelContainer.active) return;
        characterPanelContainer.removeAll(true);
        const curr = this.hudState;
        const liveCoinPillLeftX = coinPillRight - pillBg.width * pillScale;
        const panelElements = buildCharacterUpgradePanel({
          scene: this,
          vw,
          vh,
          portrait,
          compact,
          safeScale,
          toScreenX,
          toScreenY,
          hudRowY,
          hudControlH,
          coinPillLeftX: liveCoinPillLeftX,
          language: curr.language,
          coins: curr.coins,
          flameUpgrades: curr.flameUpgrades,
          activeTab: this.characterActiveTab,
          justUpgradedId: justUpgraded,
          onSelectTab: (tab) => {
            if (this.characterActiveTab === tab) return;
            this.characterActiveTab = tab;
            rebuildCharacterPanel(null);
          },
          onBuyFlameUpgrade: (id) => {
            this.characterLastUpgradedId = id;
            gameBus.emit('ui:buy-flame-upgrade', id);
          },
          onPlayClick: () => {
            this.playUiSfx('sfx_click', 0.45);
          },
          onPlayWarning: () => {
            this.playUiSfx('sfx_warning', 0.62);
          },
        });
        characterPanelContainer.add(panelElements);
      };
      this.characterPanelRebuildFn = rebuildCharacterPanel;

      const justUpgraded = this.characterLastUpgradedId;
      this.characterLastUpgradedId = null;
      rebuildCharacterPanel(justUpgraded);
      children.push(characterPanelContainer, coinHudContainer, backContainer);

      this.overlayContainer.add(children);
      return;
    }

    if (s.screen === 'settings') {
      const baseBg = this.add.rectangle(cx, cy, vw, vh, 0x082026, 1);
      const children: Phaser.GameObjects.GameObject[] = [baseBg];

      if (this.textures.exists('settings_bg')) {
        const bgImg = this.add.image(cx, cy, 'settings_bg');
        const imgW = bgImg.width || 2600;
        const imgH = bgImg.height || 1440;
        const scale = computeSafeZoneCoverScale(vw, vh, imgW, imgH);
        bgImg.setScale(scale).setPosition(cx, cy);
        children.push(bgImg);
      }

      // Top-right round blue back button (matching Selector style) -> returns to Start Screen
      const backContainer = this.makeRoundBlueBackButton(vw, vh, compact, () => {
        gameBus.emit('ui:back-to-title');
      });
      children.push(backContainer);

      // Wooden parchment frame with golden ribbon & leaves matching reference layout
      const portrait = vw < vh * 0.92;
      const frameTex = this.textures.exists('settings_panel_frame')
        ? this.textures.get('settings_panel_frame').getSourceImage()
        : null;
      const frameNatW = frameTex && frameTex.width > 0 ? frameTex.width : 1400;
      const frameNatH = frameTex && frameTex.height > 0 ? frameTex.height : 559;
      const frameAspect = frameNatW / frameNatH;

      const maxFrameW = Math.min(vw - (compact ? 24 : 72), portrait ? vw - 20 : 1080);
      const maxFrameH = Math.min(vh - (compact ? 64 : 110), 500);
      let frameW = maxFrameW;
      let frameH = frameW / frameAspect;
      if (frameH > maxFrameH) {
        frameH = maxFrameH;
        frameW = frameH * frameAspect;
      }
      const frameCx = cx;
      const frameCy = cy + Math.round(frameH * 0.02);
      const frameTop = frameCy - frameH * 0.5;

      if (this.textures.exists('settings_panel_frame')) {
        const frameImg = this.add
          .image(frameCx, frameCy, 'settings_panel_frame')
          .setOrigin(0.5)
          .setDisplaySize(frameW, frameH);
        children.push(frameImg);
      } else {
        const fallbackGfx = this.add.graphics();
        fallbackGfx.fillStyle(0xfdf0d5, 0.96);
        fallbackGfx.fillRoundedRect(frameCx - frameW * 0.5, frameTop, frameW, frameH, 24);
        fallbackGfx.lineStyle(6, 0x8b4c24, 1);
        fallbackGfx.strokeRoundedRect(frameCx - frameW * 0.5, frameTop, frameW, frameH, 24);
        children.push(fallbackGfx);
      }

      // Title centered on the golden ribbon at top of the frame
      const ribbonTitleY = frameTop + frameH * 0.145;
      const ribbonMaxW = frameW * 0.34;
      const titleFontPx = this.computeUniformFontSize(
        [t.settingsTitle],
        ribbonMaxW,
        Math.round(frameH * 0.108),
        16,
        6
      );
      const headerTitle = this.add
        .text(frameCx, ribbonTitleY, t.settingsTitle, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${titleFontPx}px`,
          color: '#ffdf5c',
          stroke: '#6e3208',
          strokeThickness: Math.max(4, Math.round(titleFontPx * 0.16)),
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0.5)
        .setShadow(0, 2, 'rgba(62, 24, 4, 0.45)', 3, true, true);
      children.push(headerTitle);

      // 6 Glossy Buttons arranged in a 3-row x 2-column grid (2 buttons per horizontal row) inside the parchment area
      const fullscreenLabel = this.isFullscreenActive()
        ? t.settingsFullscreenOn
        : t.settingsFullscreenOff;

      const btnDefs: Array<{ tex: string; label: string; onClick: () => void }> = [
        // Row 1
        {
          tex: 'settings_btn_red',
          label: t.settingsReset,
          onClick: () => gameBus.emit('ui:reset-progress'),
        },
        {
          tex: 'settings_btn_green',
          label: t.settingsUnlockAll,
          onClick: () => gameBus.emit('ui:unlock-all-levels'),
        },
        // Row 2
        {
          tex: 'settings_btn_green',
          label: t.settingsCompleteAll,
          onClick: () => gameBus.emit('ui:complete-all-levels'),
        },
        {
          tex: 'settings_btn_green',
          label: t.settingsUnlockAllOrbs,
          onClick: () => gameBus.emit('ui:unlock-all-orbs'),
        },
        // Row 3
        {
          tex: 'settings_btn_orange',
          label: t.settingsLanguageBtn,
          onClick: () => gameBus.emit('ui:toggle-language'),
        },
        {
          tex: 'settings_btn_orange',
          label: fullscreenLabel,
          onClick: () => this.toggleFullscreen(),
        },
      ];

      const cols = 2;
      const rows = Math.ceil(btnDefs.length / cols);
      const colGap = frameW * 0.042;
      const maxGridW = frameW * 0.80;
      const btnH = frameH * 0.152;
      const btnW = Math.min((maxGridW - colGap * (cols - 1)) / cols, btnH * 4.75);
      const rowGap = frameH * 0.025;
      const rowStep = btnH + rowGap;
      const gridCenterY = frameTop + frameH * 0.605;
      const firstRowY = gridCenterY - ((rows - 1) * rowStep) * 0.5;
      const startColX = frameCx - ((cols - 1) * (btnW + colGap)) * 0.5;

      const btnFontPx = this.computeUniformFontSize(
        btnDefs.map((b) => b.label),
        btnW - Math.max(18, Math.round(btnW * 0.12)),
        Math.round(btnH * 0.39),
        10,
        4
      );
      const btnStrokePx = Math.max(2.5, Math.round(btnFontPx * 0.17));

      btnDefs.forEach((def, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const bx = startColX + col * (btnW + colGap);
        const by = firstRowY + row * rowStep;
        const texKey = this.textures.exists(def.tex) ? def.tex : 'btn_menu_settings';
        const btn = this.makeGlossyMenuButton(texKey, btnW, btnH, def.label, def.onClick);
        btn.setPosition(bx, by);
        const lbl = btn.getByName('label') as Phaser.GameObjects.Text | null;
        if (lbl) {
          lbl.setScale(1);
          lbl.setStyle({
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${btnFontPx}px`,
            color: '#ffffff',
            stroke: '#3a1a08',
            strokeThickness: btnStrokePx,
            padding: { x: 4, y: 4 },
          });
          lbl.setShadow(0, 1.5, 'rgba(30, 10, 0, 0.5)', 2, true, true);
          const maxLblW = btnW - Math.max(16, Math.round(btnW * 0.1));
          if (lbl.width > maxLblW && lbl.width > 0) {
            lbl.setScale(maxLblW / lbl.width);
          }
        }
        children.push(btn);
      });

      this.overlayContainer.add(children);
      return;
    }

    if (s.screen === 'selector') {
      const portrait = vw < vh * 0.92;
      const epDef = getEpisodeDef(s.episodeIndex);
      const epCount = Math.max(1, s.episodeCount || EPISODE_COUNT);
      const baseBg = this.add.rectangle(cx, cy, vw, vh, 0x082026, 1);
      const children: Phaser.GameObjects.GameObject[] = [baseBg];

      let bgScale = Math.min(vw / BG_SAFE_WIDTH, vh / BG_SAFE_HEIGHT);
      if (this.textures.exists('selector_bg')) {
        const bgImg = this.add.image(cx, cy, 'selector_bg');
        const imgW = bgImg.width || 2600;
        const imgH = bgImg.height || 1440;
        bgScale = computeSafeZoneCoverScale(vw, vh, imgW, imgH);
        bgImg.setScale(bgScale).setPosition(cx, cy);
        children.push(bgImg);
      }

      // Safe-zone 1920x1080 coordinate helpers (pixel-for-pixel aligned with selector_bg in landscape)
      const safeScale = Math.min(bgScale, vw / BG_SAFE_WIDTH, vh / BG_SAFE_HEIGHT);
      const safeLeft = cx - BG_SAFE_WIDTH * 0.5 * safeScale;
      const safeTop = cy - BG_SAFE_HEIGHT * 0.5 * safeScale;
      const sx = (px: number): number => safeLeft + px * safeScale;
      const sy = (py: number): number => safeTop + py * safeScale;
      const sz = (dim: number): number => dim * safeScale;

      // Top-right HUD (edge-anchored to viewport corner, matching selector_HUD_example.jpg proportions)
      const {
        insets,
        hudMarginTop,
        hudControlH,
        coinBarGap,
        backBtnX,
        hudRowY,
      } = this.computeSelectorTopHudMetrics(vw, vh, compact);
      const backMargin = hudMarginTop;
      const backSize = hudControlH;

      // Top-right glassy back button (flipped horizontally so arrow points right, exact visible height = hudControlH)
      const backContainer = this.makeSelectorGlassBackButton(vw, vh, compact, () => {
        if (this.hudState.screen === 'selector') {
          gameBus.emit('ui:back-to-title');
        }
      });

      // Coin counter pill to the left of Back button with clear breathing gap (same height = hudControlH)
      const coinPillRight = backBtnX - hudControlH * 0.5 - coinBarGap;
      const pillScale = hudControlH / 143;
      const coinFontPx = Math.max(15, Math.round(hudControlH * 0.43));

      const coinHudContainer = this.add.container(coinPillRight, hudRowY);
      const pillTexKey = this.textures.exists('selector_coin_pill_bg')
        ? 'selector_coin_pill_bg'
        : 'selector_coin_pill';
      const pillBg = this.add
        .nineslice(0, 0, pillTexKey, undefined, 343, 147, 152, 78, 0, 0)
        .setOrigin(0.5, 0.5)
        .setScale(pillScale);
      const coinIconKey = this.textures.exists('selector_coin_icon')
        ? 'selector_coin_icon'
        : 'hud_coin';
      const coinBaseScale =
        coinIconKey === 'selector_coin_icon' ? pillScale : (106 * pillScale) / 62;
      const coinIcon = this.add
        .image(0, 0, coinIconKey)
        .setOrigin(0.5, 0.5)
        .setScale(coinBaseScale);
      const coinCountText = this.add
        .text(0, 0, `${s.coins}`, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${coinFontPx}px`,
          color: '#ffffff',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setShadow(0, 1, 'rgba(0, 0, 0, 0.45)', 3, false, true);
      const coinHitSize = Math.max(44, Math.round(hudControlH * 0.96));
      const coinHitZone = this.add
        .zone(0, 0, coinHitSize, coinHitSize)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });
      coinHitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.startSelectorCoinCheat(pointer.id);
      });

      coinHudContainer.add([pillBg, coinIcon, coinCountText, coinHitZone]);
      this.selectorCoinHud = {
        container: coinHudContainer,
        pillBg,
        coinIcon,
        coinBaseScale,
        countText: coinCountText,
        coinHitZone,
        pillScale,
        hudControlH,
        pillRightX: coinPillRight,
        pillCy: hudRowY,
      };
      this.updateSelectorCoinHud(s.coins);

      // Shared asset keys & gameplay state
      const bossLevelNum = LEVELS.find((lvl) => Boolean(lvl.boss))?.id ?? 15;
      const isBossDefeated = s.completedLevels.includes(bossLevelNum);
      const bossTexKey =
        isBossDefeated && this.textures.exists(epDef.bossDefeatedKey)
          ? epDef.bossDefeatedKey
          : epDef.bossNormalKey;

      const lockedTex = this.textures.exists('lvl_btn_locked') ? 'lvl_btn_locked' : 'lvl_button_03';
      const openTex = this.textures.exists('lvl_btn_open') ? 'lvl_btn_open' : 'lvl_button_02';
      const goldTex = this.textures.exists('lvl_btn_gold') ? 'lvl_btn_gold' : 'lvl_button_01';
      const padlockTex = this.textures.exists('lvl_btn_padlock') ? 'lvl_btn_padlock' : 'lvl_button_lock';
      const starGoldTex = this.textures.exists('selector_star_gold') ? 'selector_star_gold' : 'ui_star_filled';
      const starGrayTex = this.textures.exists('selector_star_gray') ? 'selector_star_gray' : 'ui_star_empty';
      const chestClosedKey = this.textures.exists('selector_chest_closed')
        ? 'selector_chest_closed'
        : 'hud_star';
      const chestOpenKey = this.textures.exists('selector_chest_open')
        ? 'selector_chest_open'
        : chestClosedKey;

      const epStars = Math.min(s.episodeStarsTotal || 45, Math.max(0, s.episodeStars ?? 0));
      const epStarsTotal = s.episodeStarsTotal || 45;
      const playChestAnimNow = Boolean(s.shouldPlayChestOpen);
      const chestAlreadyOpen = Boolean(s.episodeChestOpened) && !playChestAnimNow;

      const allEpisodeTitles = EPISODES.map((ep) => ep.title[s.language]);
      const allBossNames = EPISODES.map((ep) => ep.bossName[s.language]);
      let levelSelecting = false;

      // Helper to build a single interactive level tile at (tx, ty) with scale uScale (relative to 1920x1080 art)
      const buildLevelTile = (idx: number, tx: number, ty: number, uScale: number): Phaser.GameObjects.Container => {
        const levelNum = idx + 1;
        const isUnlocked = levelNum <= s.unlockedLevel;
        const starsEarned = Math.min(3, Math.max(0, s.levelStars[String(levelNum)] ?? 0));
        const tileW = 162 * uScale;
        const tileH = 164 * uScale;

        const tile = this.add.container(tx, ty);
        if (!isUnlocked) {
          const bg = this.add.image(0, 0, lockedTex).setDisplaySize(tileW, tileH);
          const lockIcon = this.add
            .image(0, 0, padlockTex)
            .setDisplaySize(80 * uScale, 103 * uScale);
          tile.add([bg, lockIcon]);
          tile.setSize(tileW, tileH);
          tile.setInteractive({ useHandCursor: true });
          let lockShakeTween: Phaser.Tweens.Tween | undefined;
          tile.on('pointerdown', () => {
            this.playUiClickOnly();
            if (lockShakeTween) {
              lockShakeTween.stop();
              lockShakeTween = undefined;
            }
            this.tweens.killTweensOf(lockIcon);
            this.tweens.killTweensOf(tile);
            lockIcon.setPosition(0, 0).setAngle(0);
            tile.setPosition(tx, ty).setScale(0.93);
            this.tweens.add({
              targets: tile,
              scaleX: 1,
              scaleY: 1,
              duration: 120,
              ease: 'Back.easeOut',
            });
            const shakeAmpX = Math.max(5, Math.round(tileW * 0.075));
            const tileAmpX = Math.max(2, Math.round(tileW * 0.024));
            lockShakeTween = this.tweens.addCounter({
              from: 0,
              to: 1,
              duration: 340,
              ease: 'Linear',
              onUpdate: (tw) => {
                if (!lockIcon.active || !tile.active) return;
                const p = tw.getValue() ?? 0;
                const osc = Math.sin(p * Math.PI * 6) * (1 - p);
                lockIcon.setPosition(osc * shakeAmpX, 0).setAngle(osc * 14);
                tile.setPosition(tx + osc * tileAmpX, ty);
              },
              onComplete: () => {
                lockShakeTween = undefined;
                if (lockIcon.active) lockIcon.setPosition(0, 0).setAngle(0);
                if (tile.active) tile.setPosition(tx, ty);
              },
            });
          });
        } else {
          const isThreeStar = starsEarned >= 3;
          const texKey = isThreeStar ? goldTex : openTex;
          const bg = this.add.image(0, 0, texKey).setDisplaySize(tileW, tileH);
          const numFontPx = Math.max(14, Math.round(64 * uScale));
          const numText = this.add
            .text(0, -25 * uScale, `${levelNum}`, {
              fontFamily: "'Baloo Cyrillic', sans-serif",
              fontStyle: '400',
              fontSize: `${numFontPx}px`,
              color: '#4a1c15',
              padding: { x: 2, y: 2 },
            })
            .setOrigin(0.5);

          tile.add([bg, numText]);

          // 3 stars aligned to exact 1920x1080 offsets (dx = -40.5, 0, +40.5; dy = +36)
          const starOffsetsX = [-40.5, 0, 40.5];
          const starY = 36 * uScale;
          for (let st = 0; st < 3; st++) {
            const isGold = st < starsEarned;
            const starTex = isGold ? starGoldTex : starGrayTex;
            const starW = (isGold ? 42 : 38) * uScale;
            const starH = (isGold ? 43 : 38) * uScale;
            const starImg = this.add
              .image(starOffsetsX[st] * uScale, starY, starTex)
              .setDisplaySize(starW, starH);
            tile.add(starImg);
          }

          tile.setSize(tileW, tileH);
          tile.setInteractive({ useHandCursor: true });
          tile.setData('hovered', false);
          tile.setData('pressed', false);

          tile.on('pointerover', () => {
            tile.setData('hovered', true);
            if (tile.getData('pressed') || levelSelecting) return;
            this.tweens.killTweensOf(tile);
            this.tweens.add({ targets: tile, scaleX: 1.06, scaleY: 1.06, duration: 85, ease: 'Quad.easeOut' });
          });
          tile.on('pointerout', () => {
            tile.setData('hovered', false);
            tile.setData('pressed', false);
            if (levelSelecting) return;
            this.tweens.killTweensOf(tile);
            this.tweens.add({ targets: tile, scaleX: 1, scaleY: 1, duration: 95, ease: 'Quad.easeOut' });
          });
          tile.on('pointerdown', () => {
            if (levelSelecting) return;
            tile.setData('pressed', true);
            this.tweens.killTweensOf(tile);
            this.tweens.add({
              targets: tile,
              scaleX: 0.88,
              scaleY: 0.88,
              duration: 55,
              ease: 'Quad.easeOut',
            });
          });
          tile.on('pointerup', () => {
            if (!tile.getData('pressed') || levelSelecting) return;
            tile.setData('pressed', false);
            levelSelecting = true;
            this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
            this.tweens.killTweensOf(tile);
            this.tweens.add({
              targets: tile,
              scaleX: 1,
              scaleY: 1,
              duration: 85,
              ease: 'Back.easeOut',
            });
            this.time.delayedCall(90, () => {
              if (this.hudState.screen === 'selector') {
                gameBus.emit('ui:select-level', idx);
              }
            });
          });
        }
        return tile;
      };

      // Helper to build episode dot at (dx, dy) with scale uScale
      const buildEpisodeDot = (epIdx: number, dx: number, dy: number, uScale: number): Phaser.GameObjects.Container => {
        const isCurrent = epIdx === s.episodeIndex;
        const dotContainer = this.add.container(dx, dy);
        const dotKey = isCurrent ? 'selector_dot_active' : 'selector_dot_inactive';
        const dotW = (isCurrent ? 51 : 43) * uScale;
        const dotH = (isCurrent ? 53 : 45) * uScale;

        if (this.textures.exists(dotKey)) {
          const dotImg = this.add.image(0, 0, dotKey).setDisplaySize(dotW, dotH);
          dotContainer.add(dotImg);
        } else {
          const r = dotW * 0.5;
          const dotGfx = this.add.graphics();
          dotGfx.fillStyle(isCurrent ? 0xffffff : 0x3b4852, 1);
          dotGfx.fillCircle(0, 0, r);
          dotContainer.add(dotGfx);
        }

        const hitSize = Math.max(28, Math.round(58 * uScale));
        const dotHit = this.add.circle(0, 0, hitSize * 0.5, 0x000000, 0);
        dotContainer.addAt(dotHit, 0);
        dotContainer.setSize(hitSize, hitSize);
        dotContainer.setInteractive({ useHandCursor: true });
        let dotPressed = false;
        let dotNavigating = false;
        dotContainer.on('pointerover', () => {
          if (!isCurrent && !dotPressed && !dotNavigating) {
            this.tweens.killTweensOf(dotContainer);
            this.tweens.add({ targets: dotContainer, scaleX: 1.2, scaleY: 1.2, duration: 85, ease: 'Quad.easeOut' });
          }
        });
        dotContainer.on('pointerout', () => {
          dotPressed = false;
          if (dotNavigating) return;
          this.tweens.killTweensOf(dotContainer);
          this.tweens.add({ targets: dotContainer, scaleX: 1, scaleY: 1, duration: 85, ease: 'Quad.easeOut' });
        });
        dotContainer.on('pointerdown', () => {
          if (dotNavigating) return;
          dotPressed = true;
          this.tweens.killTweensOf(dotContainer);
          this.tweens.add({ targets: dotContainer, scaleX: 0.82, scaleY: 0.82, duration: 55, ease: 'Quad.easeOut' });
        });
        dotContainer.on('pointerup', () => {
          if (!dotPressed || dotNavigating) return;
          dotPressed = false;
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          this.tweens.killTweensOf(dotContainer);
          this.tweens.add({ targets: dotContainer, scaleX: 1, scaleY: 1, duration: 85, ease: 'Back.easeOut' });
          if (isCurrent) {
            this.playUiClickOnly();
          } else {
            dotNavigating = true;
            this.time.delayedCall(90, () => {
              if (this.hudState.screen === 'selector') {
                gameBus.emit('ui:select-episode', epIdx);
              }
            });
          }
        });
        return dotContainer;
      };

      // Helper to build episode left/right navigation arrows
      const ARROW_ASPECT = 152 / 264;
      let episodeArrowNavigating = false;
      const makeEpisodeArrow = (dir: -1 | 1, ax: number, ay: number, arrowH: number) => {
        const arrowTexKey = dir < 0 ? 'selector_arrow_left' : 'selector_arrow_right';
        const arrowW = Math.round(arrowH * ARROW_ASPECT);
        const hitW = Math.max(48, arrowW + 22);
        const hitH = Math.max(70, arrowH + 24);

        const arrowContainer = this.add.container(ax, ay);
        const hitRect = this.add.rectangle(0, 0, hitW, hitH, 0x000000, 0);
        arrowContainer.add(hitRect);

        if (this.textures.exists(arrowTexKey)) {
          const arrowImg = this.add.image(0, 0, arrowTexKey).setDisplaySize(arrowW, arrowH);
          arrowContainer.add(arrowImg);
        } else {
          const gfx = this.add.graphics();
          const halfH = arrowH * 0.44;
          const halfW = arrowW * 0.36;
          gfx.lineStyle(Math.max(7, Math.round(arrowH * 0.12)), 0xfff8dc, 0.98);
          gfx.beginPath();
          if (dir < 0) {
            gfx.moveTo(halfW, -halfH);
            gfx.lineTo(-halfW, 0);
            gfx.lineTo(halfW, halfH);
          } else {
            gfx.moveTo(-halfW, -halfH);
            gfx.lineTo(halfW, 0);
            gfx.lineTo(-halfW, halfH);
          }
          gfx.strokePath();
          arrowContainer.add(gfx);
        }

        arrowContainer.setSize(hitW, hitH);
        arrowContainer.setInteractive({ useHandCursor: true });
        let arrowPressed = false;
        arrowContainer.on('pointerover', () => {
          if (arrowPressed || episodeArrowNavigating) return;
          this.tweens.killTweensOf(arrowContainer);
          this.tweens.add({ targets: arrowContainer, scaleX: 1.08, scaleY: 1.08, duration: 90, ease: 'Quad.easeOut' });
        });
        arrowContainer.on('pointerout', () => {
          arrowPressed = false;
          if (episodeArrowNavigating) return;
          this.tweens.killTweensOf(arrowContainer);
          this.tweens.add({ targets: arrowContainer, scaleX: 1, scaleY: 1, duration: 90, ease: 'Quad.easeOut' });
        });
        arrowContainer.on('pointerdown', () => {
          if (episodeArrowNavigating) return;
          arrowPressed = true;
          this.tweens.killTweensOf(arrowContainer);
          this.tweens.add({
            targets: arrowContainer,
            scaleX: 0.82,
            scaleY: 0.82,
            duration: 55,
            ease: 'Quad.easeOut',
          });
        });
        arrowContainer.on('pointerup', () => {
          if (!arrowPressed || episodeArrowNavigating) return;
          arrowPressed = false;
          episodeArrowNavigating = true;
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          this.tweens.killTweensOf(arrowContainer);
          this.tweens.add({
            targets: arrowContainer,
            scaleX: 1,
            scaleY: 1,
            duration: 85,
            ease: 'Back.easeOut',
          });
          this.time.delayedCall(90, () => {
            if (this.hudState.screen === 'selector') {
              gameBus.emit('ui:change-episode', dir);
            }
          });
        });
        return arrowContainer;
      };

      // Chest animation target references populated by landscape or portrait layout
      let chestImg!: Phaser.GameObjects.Image;
      let chestCx = 0;
      let chestBottomY = 0;
      let chestDisplayW = 0;
      let chestTargetH = 0;

      // Helper to build the reward chest (with interactive lock-shake when locked)
      const addRewardChest = (cxPos: number, bottomY: number, cScale: number, showOpenGlow: boolean): void => {
        chestCx = cxPos;
        chestBottomY = bottomY;
        chestTargetH = 122 * cScale;

        if (chestAlreadyOpen && showOpenGlow && this.textures.exists('checkpoint_glow')) {
          const openGlow = this.add
            .image(chestCx, chestBottomY - chestTargetH * 0.52, 'checkpoint_glow')
            .setOrigin(0.5, 0.5)
            .setDisplaySize(chestTargetH * 1.9, chestTargetH * 1.6)
            .setTint(0xffe178)
            .setAlpha(0.32)
            .setBlendMode(Phaser.BlendModes.ADD);
          this.tweens.add({
            targets: openGlow,
            alpha: { from: 0.24, to: 0.44 },
            scaleX: { from: openGlow.scaleX * 0.94, to: openGlow.scaleX * 1.06 },
            scaleY: { from: openGlow.scaleY * 0.94, to: openGlow.scaleY * 1.06 },
            duration: 1600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
          children.push(openGlow);
        }

        if (chestAlreadyOpen) {
          chestImg = this.add.image(chestCx, chestBottomY, chestOpenKey).setOrigin(0.5, 1);
          const openH = chestImg.height || 298;
          const openW = chestImg.width || 326;
          const openScale = (128 * cScale) / openH;
          chestImg.setScale(openScale);
          chestDisplayW = openW * openScale;
          children.push(chestImg);
          return;
        }

        if (playChestAnimNow) {
          chestImg = this.add.image(chestCx, chestBottomY, chestClosedKey).setOrigin(0.5, 1);
          chestImg.setScale(cScale);
          chestDisplayW = (chestImg.width || 143) * cScale;
          children.push(chestImg);
          return;
        }

        // Locked chest: separated body + hanging padlock so the lock shakes like locked level buttons
        const hasSplitLock =
          this.textures.exists('selector_chest_closed_body') &&
          this.textures.exists('selector_chest_lock');
        const bodyKey = hasSplitLock ? 'selector_chest_closed_body' : chestClosedKey;
        chestImg = this.add.image(chestCx, chestBottomY, bodyKey).setOrigin(0.5, 1);
        chestImg.setScale(cScale);
        chestDisplayW = (chestImg.width || 143) * cScale;
        children.push(chestImg);

        const lockBaseX = chestCx - 28.5 * cScale;
        const lockBaseY = chestBottomY - 61.0 * cScale;
        let chestLockImg: Phaser.GameObjects.Image | undefined;
        if (hasSplitLock) {
          chestLockImg = this.add
            .image(lockBaseX, lockBaseY, 'selector_chest_lock')
            .setOrigin(0.5357, 0.1286)
            .setScale(cScale);
          children.push(chestLockImg);
        }

        let chestShakeTween: Phaser.Tweens.Tween | undefined;
        const triggerChestLockShake = (): void => {
          this.playUiClickOnly();
          if (chestShakeTween) {
            chestShakeTween.stop();
            chestShakeTween = undefined;
          }
          this.tweens.killTweensOf(chestImg);
          chestImg.setPosition(chestCx, chestBottomY).setAngle(0).setScale(cScale * 0.93);
          this.tweens.add({
            targets: chestImg,
            scaleX: cScale,
            scaleY: cScale,
            duration: 120,
            ease: 'Back.easeOut',
          });
          if (chestLockImg?.active) {
            chestLockImg.setPosition(lockBaseX, lockBaseY).setAngle(0);
          }

          const lockAmpX = Math.max(4, Math.round(chestDisplayW * 0.055));
          const bodyAmpX = Math.max(1.5, Math.round(chestDisplayW * 0.018));

          chestShakeTween = this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: 340,
            ease: 'Linear',
            onUpdate: (tw) => {
              if (!chestImg.active) return;
              const p = tw.getValue() ?? 0;
              const osc = Math.sin(p * Math.PI * 6) * (1 - p);
              if (chestLockImg?.active) {
                chestLockImg.setPosition(lockBaseX + osc * lockAmpX, lockBaseY).setAngle(osc * 18);
                chestImg.setPosition(chestCx + osc * bodyAmpX, chestBottomY);
              } else {
                chestImg.setPosition(chestCx + osc * lockAmpX, chestBottomY).setAngle(osc * 8);
              }
            },
            onComplete: () => {
              chestShakeTween = undefined;
              if (chestImg.active) chestImg.setPosition(chestCx, chestBottomY).setAngle(0);
              if (chestLockImg?.active) chestLockImg.setPosition(lockBaseX, lockBaseY).setAngle(0);
            },
          });
        };

        chestImg.setInteractive({ useHandCursor: true });
        chestImg.on('pointerdown', triggerChestLockShake);
        if (chestLockImg) {
          chestLockImg.setInteractive({ useHandCursor: true });
          chestLockImg.on('pointerdown', triggerChestLockShake);
        }
      };

      if (!portrait) {
        // =========================================================================
        // LANDSCAPE: Pixel-accurate 1920x1080 safe-zone placement
        // =========================================================================

        // 1. Stone Pedestal (postament.png cropped from 1122,840..1865,1074)
        if (this.textures.exists('selector_pedestal')) {
          const pedImg = this.add
            .image(sx(1122), sy(840), 'selector_pedestal')
            .setOrigin(0, 0)
            .setScale(safeScale);
          children.push(pedImg);
        }

        // 2. Boss character standing on the pedestal
        if (this.textures.exists(bossTexKey)) {
          const isExactEp1Normal = bossTexKey === 'selector_guardian';
          const isExactEp1Defeated = bossTexKey === 'selector_guardian_defeated';
          const renderBossTexKey = isBossDefeated
            ? this.getDefeatedBossCleanTextureKey(bossTexKey)
            : bossTexKey;

          if (isExactEp1Normal || isExactEp1Defeated) {
            // Exact 1920x1080 anchor from boss_01.png (1223,394..1693,925) & boss_02.png (1273,379..1708,940)
            const bossCx1920 = isExactEp1Defeated ? 1490.5 : 1458;
            const bossBot1920 = isExactEp1Defeated ? 940 : 925;
            const bossX = sx(bossCx1920);
            const bossY = sy(bossBot1920);
            const bossImg = this.add
              .image(bossX, bossY, renderBossTexKey)
              .setOrigin(0.5, 1)
              .setScale(safeScale);
            this.tweens.add({
              targets: bossImg,
              scaleY: safeScale * (isBossDefeated ? 1.014 : 1.022),
              scaleX: safeScale * (isBossDefeated ? 0.992 : 0.988),
              duration: isBossDefeated ? 1900 : 1400,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut',
            });
            children.push(bossImg);
            if (isBossDefeated) {
              this.attachDefeatedBossDizzyStars(
                bossTexKey,
                bossImg.width || 435,
                bossImg.height || 561,
                bossX,
                bossY,
                safeScale,
                children
              );
            }
          } else {
            // Episodes 2-7 bosses: stand on pedestal top surface (cx=1480, feetY=912) matching boss_01 scale
            const metrics = BOSS_SPRITE_METRICS[bossTexKey] ?? DEFAULT_BOSS_METRICS;
            const bossImg = this.add.image(0, 0, renderBossTexKey).setOrigin(0.5, 1);
            const bW = bossImg.width || 440;
            const bH = bossImg.height || 584;
            const contentW = Math.max(1, bW * metrics.contentWidthRatio);
            const contentH = Math.max(1, bH * metrics.contentHeightRatio);

            const targetVisibleH = sz(470) * metrics.visualHeightMult;
            const maxVisibleW = sz(435) * (metrics.maxWidthMult ?? 1);
            const bScale = Math.min(targetVisibleH / contentH, maxVisibleW / contentW);
            const renderedVisibleW = contentW * bScale;

            const pedestalTopCx = sx(1480);
            const feetY = sy(912);
            const bossY = feetY + bH * bScale * metrics.feetBottomPadRatio;
            const bossX = pedestalTopCx + bW * bScale * (metrics.offsetXRatio ?? 0);

            const shadowW = Math.min(sz(340), Math.max(sz(150), renderedVisibleW * metrics.shadowWidthRatio));
            const shadowH = Math.max(10, Math.round(sz(34)));
            const shadowGfx = this.add.graphics();
            shadowGfx.fillStyle(0x072118, metrics.hasBakedShadow ? 0.14 : 0.24);
            shadowGfx.fillEllipse(pedestalTopCx, feetY + 1, shadowW, shadowH);
            shadowGfx.fillStyle(0x051812, metrics.hasBakedShadow ? 0.24 : 0.38);
            shadowGfx.fillEllipse(pedestalTopCx, feetY + 1, shadowW * 0.72, shadowH * 0.66);
            children.push(shadowGfx);

            bossImg.setScale(bScale).setPosition(bossX, bossY);
            this.tweens.add({
              targets: bossImg,
              scaleY: bScale * (isBossDefeated ? 1.014 : 1.022),
              scaleX: bScale * (isBossDefeated ? 0.992 : 0.988),
              duration: isBossDefeated ? 1900 : 1400,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut',
            });
            children.push(bossImg);
            if (isBossDefeated) {
              this.attachDefeatedBossDizzyStars(bossTexKey, bW, bH, bossX, bossY, bScale, children);
            }
          }
        }

        // 3. Boss name centered on the pedestal's stone plaque (x=1360..1600, y=955..1015 -> cx=1480, cy=985)
        // Uniform font size across all bosses in the active language based on the widest boss name
        const maxPlaqueW = sz(225);
        const plaqueFontPx = this.computeUniformFontSize(allBossNames, maxPlaqueW, sz(40), 10, 4);
        const bossPlaqueLabel = this.add
          .text(sx(1480), sy(985), epDef.bossName[s.language], {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${plaqueFontPx}px`,
            color: '#3b2a18',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5);
        children.push(bossPlaqueLabel);

        // 4. Main frosted panel (window_back.png cropped from 185,75..1182,1020)
        if (this.textures.exists('selector_panel')) {
          const panelImg = this.add
            .image(sx(185), sy(75), 'selector_panel')
            .setOrigin(0, 0)
            .setScale(safeScale);
          children.push(panelImg);
        }

        // 5. Episode Title Plate (window_title_back.png cropped from 305,91..1059,217)
        if (this.textures.exists('selector_title_back')) {
          const titleBackImg = this.add
            .image(sx(305), sy(91), 'selector_title_back')
            .setOrigin(0, 0)
            .setScale(safeScale);
          children.push(titleBackImg);
        }

        // Episode Title text centered inside window_title_back (cx=682, cy=149)
        // Uniform font size across all episodes in the active language based on the widest title
        const maxHeaderW = sz(670);
        const headerFontPx = this.computeUniformFontSize(allEpisodeTitles, maxHeaderW, sz(60), 12, 4);
        const headerTitle = this.add
          .text(sx(682), sy(149), epDef.title[s.language], {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${headerFontPx}px`,
            color: '#6e1b1b',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5);
        children.push(headerTitle);

        // 6. 15 Level Buttons (exact 5x3 centers in 1920x1080)
        const colCentersX = [326.5, 504.25, 682.0, 859.75, 1037.5];
        const rowCentersY = [316.5, 494.25, 672.0];
        for (let idx = 0; idx < LEVELS.length; idx++) {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          children.push(buildLevelTile(idx, sx(colCentersX[col]), sy(rowCentersY[row]), safeScale));
        }

        // 7. Episode Page Indicator Dots (7 dots centered on panel cx=682.5, y=805.5, spacing=72.5)
        const dotSpacing1920 = 72.5;
        for (let epIdx = 0; epIdx < epCount; epIdx++) {
          const dx1920 = 682.5 + (epIdx - (epCount - 1) * 0.5) * dotSpacing1920;
          children.push(buildEpisodeDot(epIdx, sx(dx1920), sy(805.5), safeScale));
        }

        // 8. 45-Star Counter Pill (star_counter_back.png cropped from 475,855..828,949; includes gold star)
        if (this.textures.exists('selector_star_counter_back')) {
          const starCounterBg = this.add
            .image(sx(475), sy(855), 'selector_star_counter_back')
            .setOrigin(0, 0)
            .setScale(safeScale);
          children.push(starCounterBg);
        }

        const starCountFontPx = Math.max(14, Math.round(sz(48)));
        const starCountText = this.add
          .text(sx(654), sy(902), `${epStars}/${epStarsTotal}`, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${starCountFontPx}px`,
            color: '#ffffff',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5, 0.5)
          .setShadow(0, 2, 'rgba(0, 0, 0, 0.55)', 3, false, true);
        const maxStarTextW = sz(172);
        if (starCountText.width > maxStarTextW && starCountText.width > 0) {
          starCountText.setScale(maxStarTextW / starCountText.width);
        }
        children.push(starCountText);

        // 9. Reward Chest (chest.png cropped from 746,843..889,965 -> bottom-center 817.5, 965)
        addRewardChest(sx(817.5), sy(965), safeScale, true);

        // 10. Left & Right Episode Navigation Arrows (anchored proportionally to viewport edges, outside safe zone)
        const arrowH = compact
          ? Math.max(54, Math.min(92, Math.round(vh * 0.195)))
          : Math.max(72, Math.min(180, Math.round(Math.min(vh * 0.19, vw * 0.11))));
        const arrowW = Math.round(arrowH * ARROW_ASPECT);
        const arrowEdgePad = compact
          ? Math.max(10, Math.round(vw * 0.02))
          : Math.max(16, Math.round(vw * 0.024));
        const leftArrowX = insets.left + arrowEdgePad + arrowW * 0.5;
        const rightArrowX = vw - insets.right - arrowEdgePad - arrowW * 0.5;
        const arrowY = cy;
        children.push(makeEpisodeArrow(-1, leftArrowX, arrowY, arrowH));
        children.push(makeEpisodeArrow(1, rightArrowX, arrowY, arrowH));
      } else {
        // =========================================================================
        // PORTRAIT FALLBACK: Stacked vertical layout using the exact same new assets
        // =========================================================================
        const arrowGutter = Math.max(34, Math.round(vw * 0.095));
        const maxPanelW = Math.min(vw - arrowGutter * 2 - 4, 430);
        const maxPanelH = Math.min(Math.round(vh * 0.54), 420);
        const uScale = Math.min(maxPanelW / 968, maxPanelH / 896);

        const panelCx = vw * 0.5;
        const panelTopY = Math.max(insets.top + backMargin + backSize + 8, Math.round(vh * 0.09));
        // Panel visual body starts at (199, 93) in 1920x1080 (center x=683, top y=93)
        const pOriginX = panelCx - 683 * uScale;
        const pOriginY = panelTopY - 93 * uScale;
        const px = (x1920: number): number => pOriginX + x1920 * uScale;
        const py = (y1920: number): number => pOriginY + y1920 * uScale;

        const panelBottomY = py(989);
        const availBottomH = Math.max(120, vh - panelBottomY - 8);
        const pedScale = Math.min((vw * 0.68) / 743, (availBottomH * 0.42) / 234);
        const pedCx = vw * 0.5;
        const pedBottomY = vh - 6;

        if (this.textures.exists('selector_pedestal')) {
          const pedImg = this.add
            .image(pedCx, pedBottomY, 'selector_pedestal')
            .setOrigin(0.5, 1)
            .setScale(pedScale);
          children.push(pedImg);
        }

        if (this.textures.exists(bossTexKey)) {
          const isExactEp1Normal = bossTexKey === 'selector_guardian';
          const isExactEp1Defeated = bossTexKey === 'selector_guardian_defeated';
          const renderBossTexKey = isBossDefeated
            ? this.getDefeatedBossCleanTextureKey(bossTexKey)
            : bossTexKey;
          const bossImg = this.add.image(0, 0, renderBossTexKey).setOrigin(0.5, 1);
          const pedFeetY = pedBottomY - 162 * pedScale;
          let bScale: number;
          let bossX = pedCx;
          let bossY = pedFeetY;
          if (isExactEp1Normal || isExactEp1Defeated) {
            const availBossH = Math.max(84, availBottomH - 130 * pedScale);
            bScale = Math.min(pedScale, availBossH / (bossImg.height || 531));
            bossY = pedFeetY + (isExactEp1Defeated ? 28 : 13) * bScale;
          } else {
            const metrics = BOSS_SPRITE_METRICS[bossTexKey] ?? DEFAULT_BOSS_METRICS;
            const bW = bossImg.width || 440;
            const bH = bossImg.height || 584;
            const contentW = Math.max(1, bW * metrics.contentWidthRatio);
            const contentH = Math.max(1, bH * metrics.contentHeightRatio);
            const targetH = Math.max(80, availBottomH - 130 * pedScale) * metrics.visualHeightMult;
            const maxW = Math.max(100, vw * 0.52) * (metrics.maxWidthMult ?? 1);
            bScale = Math.min(targetH / contentH, maxW / contentW);
            bossY = pedFeetY + bH * bScale * metrics.feetBottomPadRatio;
            bossX = pedCx + bW * bScale * (metrics.offsetXRatio ?? 0);
          }
          bossImg.setScale(bScale).setPosition(bossX, bossY);
          this.tweens.add({
            targets: bossImg,
            scaleY: bScale * (isBossDefeated ? 1.014 : 1.022),
            scaleX: bScale * (isBossDefeated ? 0.992 : 0.988),
            duration: isBossDefeated ? 1900 : 1400,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
          children.push(bossImg);
          if (isBossDefeated) {
            this.attachDefeatedBossDizzyStars(
              bossTexKey,
              bossImg.width || 435,
              bossImg.height || 561,
              bossX,
              bossY,
              bScale,
              children
            );
          }
        }

        const maxPlaqueW = 225 * pedScale;
        const plaqueFontPx = this.computeUniformFontSize(allBossNames, maxPlaqueW, 40 * pedScale, 9, 4);
        const bossPlaqueLabel = this.add
          .text(pedCx - 13 * pedScale, pedBottomY - 89 * pedScale, epDef.bossName[s.language], {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${plaqueFontPx}px`,
            color: '#3b2a18',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5);
        children.push(bossPlaqueLabel);

        if (this.textures.exists('selector_panel')) {
          children.push(this.add.image(px(185), py(75), 'selector_panel').setOrigin(0, 0).setScale(uScale));
        }
        if (this.textures.exists('selector_title_back')) {
          children.push(this.add.image(px(305), py(91), 'selector_title_back').setOrigin(0, 0).setScale(uScale));
        }

        const maxHeaderW = 670 * uScale;
        const headerFontPx = this.computeUniformFontSize(allEpisodeTitles, maxHeaderW, 60 * uScale, 10, 4);
        const headerTitle = this.add
          .text(px(682), py(149), epDef.title[s.language], {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${headerFontPx}px`,
            color: '#6e1b1b',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5);
        children.push(headerTitle);

        const colCentersX = [326.5, 504.25, 682.0, 859.75, 1037.5];
        const rowCentersY = [316.5, 494.25, 672.0];
        for (let idx = 0; idx < LEVELS.length; idx++) {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          children.push(buildLevelTile(idx, px(colCentersX[col]), py(rowCentersY[row]), uScale));
        }

        for (let epIdx = 0; epIdx < epCount; epIdx++) {
          const dx1920 = 682.5 + (epIdx - (epCount - 1) * 0.5) * 72.5;
          children.push(buildEpisodeDot(epIdx, px(dx1920), py(805.5), uScale));
        }

        if (this.textures.exists('selector_star_counter_back')) {
          children.push(
            this.add.image(px(475), py(855), 'selector_star_counter_back').setOrigin(0, 0).setScale(uScale)
          );
        }

        const starCountText = this.add
          .text(px(654), py(902), `${epStars}/${epStarsTotal}`, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${Math.max(13, Math.round(48 * uScale))}px`,
            color: '#ffffff',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5, 0.5)
          .setShadow(0, 1, 'rgba(0, 0, 0, 0.55)', 2, false, true);
        children.push(starCountText);

        addRewardChest(px(817.5), py(965), uScale, false);

        const arrowH = 56;
        const arrowW = Math.round(arrowH * ARROW_ASPECT);
        const arrowEdgePad = 8;
        const leftArrowX = insets.left + arrowEdgePad + arrowW * 0.5;
        const rightArrowX = vw - insets.right - arrowEdgePad - arrowW * 0.5;
        const arrowY = py(541);
        children.push(makeEpisodeArrow(-1, leftArrowX, arrowY, arrowH));
        children.push(makeEpisodeArrow(1, rightArrowX, arrowY, arrowH));
      }

      // Level Editor button ("Редактор" / "Editor") anchored cleanly to the top HUD row
      const editorBtnH = Math.max(44, Math.round(hudControlH * 0.88));
      const coinPillActualW = Math.max(Math.round(220 * pillScale), Math.round((pillBg.width || 343) * pillScale));
      const coinPillLeftX = coinPillRight - coinPillActualW;
      const editorGap = Math.max(10, Math.round(coinBarGap * 0.8));
      let editorBtnW = Math.max(108, Math.min(compact ? 132 : 186, Math.round(editorBtnH * 2.55)));
      let editorBtnX: number;
      if (!portrait) {
        const minClearLeft = sx(1182) + 10;
        const maxRight = coinPillLeftX - editorGap;
        const availSlotW = maxRight - minClearLeft;
        if (availSlotW >= 96) {
          editorBtnW = Math.min(editorBtnW, Math.floor(availSlotW));
          editorBtnX = Math.round(maxRight - editorBtnW * 0.5);
        } else {
          editorBtnX = Math.round(insets.left + Math.max(12, Math.round(vw * 0.02)) + editorBtnW * 0.5);
        }
      } else {
        const leftEdge = insets.left + Math.max(10, Math.round(vw * 0.024));
        const maxAvailW = Math.max(96, coinPillLeftX - editorGap - leftEdge);
        editorBtnW = Math.min(editorBtnW, Math.floor(maxAvailW));
        editorBtnX = Math.round(leftEdge + editorBtnW * 0.5);
      }

      const editorBtn = this.add.container(editorBtnX, hudRowY);
      if (this.textures.exists('settings_btn_orange')) {
        const btnImg = this.add
          .image(0, 0, 'settings_btn_orange')
          .setOrigin(0.5)
          .setDisplaySize(editorBtnW, editorBtnH);
        editorBtn.add(btnImg);
      } else {
        const btnGfx = this.add.graphics();
        btnGfx.fillStyle(0xd97b1e, 0.96);
        btnGfx.fillRoundedRect(-editorBtnW * 0.5, -editorBtnH * 0.5, editorBtnW, editorBtnH, Math.round(editorBtnH * 0.32));
        btnGfx.lineStyle(2, 0xffe49e, 1);
        btnGfx.strokeRoundedRect(-editorBtnW * 0.5, -editorBtnH * 0.5, editorBtnW, editorBtnH, Math.round(editorBtnH * 0.32));
        editorBtn.add(btnGfx);
      }
      const editorFontPx = Math.max(14, Math.min(24, Math.round(editorBtnH * 0.42)));
      const editorLbl = this.add
        .text(0, -1, t.selectorEditorBtn, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${editorFontPx}px`,
          color: '#ffffff',
          stroke: '#4e2208',
          strokeThickness: Math.max(2, Math.round(editorFontPx * 0.16)),
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setShadow(0, 2, 'rgba(0, 0, 0, 0.48)', 3, false, true);
      if (editorLbl.width > editorBtnW - 18 && editorLbl.width > 0) {
        editorLbl.setScale((editorBtnW - 18) / editorLbl.width);
      }
      editorBtn.add(editorLbl);
      editorBtn.setSize(Math.max(44, editorBtnW), Math.max(44, editorBtnH));
      editorBtn.setInteractive({ useHandCursor: true });

      let editorPressed = false;
      let editorNavigating = false;
      editorBtn.on('pointerover', () => {
        if (editorPressed || editorNavigating) return;
        this.tweens.killTweensOf(editorBtn);
        this.tweens.add({ targets: editorBtn, scaleX: 1.06, scaleY: 1.06, duration: 85, ease: 'Quad.easeOut' });
      });
      editorBtn.on('pointerout', () => {
        editorPressed = false;
        if (editorNavigating) return;
        this.tweens.killTweensOf(editorBtn);
        this.tweens.add({ targets: editorBtn, scaleX: 1, scaleY: 1, duration: 95, ease: 'Quad.easeOut' });
      });
      editorBtn.on('pointerdown', () => {
        if (editorNavigating) return;
        editorPressed = true;
        this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
        this.tweens.killTweensOf(editorBtn);
        this.tweens.add({ targets: editorBtn, scaleX: 0.88, scaleY: 0.88, duration: 55, ease: 'Quad.easeOut' });
      });
      editorBtn.on('pointerup', () => {
        if (!editorPressed || editorNavigating) return;
        editorPressed = false;
        editorNavigating = true;
        this.tweens.killTweensOf(editorBtn);
        this.tweens.add({ targets: editorBtn, scaleX: 1, scaleY: 1, duration: 85, ease: 'Back.easeOut' });
        this.time.delayedCall(80, () => {
          if (this.hudState.screen === 'selector') {
            gameBus.emit('ui:open-editor');
          }
        });
      });

      // Top-right HUD (editor button + coin pill + back button) added last so it stays above everything
      children.push(editorBtn, coinHudContainer, backContainer);

      this.overlayContainer.add(children);

      // Trigger high-quality chest opening animation when returning with 45/45 stars!
      if (playChestAnimNow) {
        this.hudState.shouldPlayChestOpen = false;
        this.hudState.episodeChestOpened = true;
        gameBus.emit('ui:chest-opened', s.episodeIndex);
        this.playChestOpenAnimation(
          chestImg,
          chestCx,
          chestBottomY,
          chestDisplayW,
          chestTargetH,
          chestOpenKey,
          undefined,
          t.selectorChestOpened
        );
      }
      return;
    }

    // Unified Pause / Level Settings screen matching setting_window_example.jpg:
    // Full-screen 70% black dim, top-right Settings gear button above dim (toggle/resume),
    // large higher "Pause"/"Пауза" title, icon-only Sound & Music glassy sliders with
    // lime-green fill, and 3 large circular glassy buttons (Selector, Restart, Resume).
    if (s.screen === 'paused' || s.screen === 'level_settings') {
      const dim = this.add.rectangle(cx, cy, vw, vh, 0x000000, 0.7).setInteractive();

      // Exact 1920x1080 safe-zone scaling matching setting_window_example.jpg 1:1
      const uiScale = Math.min(vw / 1920, vh / 1080);
      const sx = (refX: number) => cx + (refX - 960) * uiScale;
      const sy = (refY: number) => cy + (refY - 540) * uiScale;

      // Larger "Pause" / "Пауза" title centered higher at (960, 210) in 1920x1080
      const pauseFontPx = Math.max(32, Math.round(156 * uiScale));
      const titleY = Math.round(sy(210));
      const pauseWord = this.add
        .text(cx, titleY, t.pauseWord, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${pauseFontPx}px`,
          color: '#fff6da',
          stroke: '#352010',
          strokeThickness: Math.max(4, Math.round(22 * uiScale)),
          padding: { x: 14, y: 8 },
        })
        .setOrigin(0.5)
        .setShadow(
          0,
          Math.max(2, Math.round(5 * uiScale)),
          'rgba(0, 0, 0, 0.5)',
          Math.max(4, Math.round(9 * uiScale)),
          true,
          true
        );

      // Top-right Settings gear button rendered ABOVE the dim overlay, duplicating Resume logic
      const topSettingsBtn = this.add.container(this.settingsBtnX, this.settingsBtnY);
      const gearDrawSize = Math.round(this.topBtnSize * (112 / 71));
      const gearImg = this.add
        .image(0, 0, 'hud_btn_settings')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(gearDrawSize, gearDrawSize);
      const gearHitSize = Math.max(44, this.topBtnSize);
      topSettingsBtn.add([gearImg]);
      topSettingsBtn.setSize(gearHitSize, gearHitSize);
      topSettingsBtn.setInteractive({ useHandCursor: true });

      let gearPressed = false;
      topSettingsBtn.setScale(0.88);
      this.tweens.add({
        targets: topSettingsBtn,
        scaleX: 1,
        scaleY: 1,
        duration: 130,
        ease: 'Back.easeOut',
      });
      topSettingsBtn.on('pointerover', () => {
        gearImg.setTint(0xf5fbff);
        if (!gearPressed) {
          this.tweens.killTweensOf(topSettingsBtn);
          this.tweens.add({
            targets: topSettingsBtn,
            scaleX: 1.07,
            scaleY: 1.07,
            duration: 90,
            ease: 'Quad.easeOut',
          });
        }
      });
      topSettingsBtn.on('pointerout', () => {
        gearPressed = false;
        gearImg.clearTint();
        this.tweens.killTweensOf(topSettingsBtn);
        this.tweens.add({
          targets: topSettingsBtn,
          scaleX: 1,
          scaleY: 1,
          duration: 90,
          ease: 'Quad.easeOut',
        });
      });
      topSettingsBtn.on('pointerdown', () => {
        gearPressed = true;
        this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
        this.tweens.killTweensOf(topSettingsBtn);
        this.tweens.add({ targets: topSettingsBtn, scaleX: 0.86, scaleY: 0.86, duration: 55, ease: 'Quad.easeOut' });
      });
      topSettingsBtn.on('pointerup', () => {
        if (!gearPressed) return;
        gearPressed = false;
        this.tweens.killTweensOf(topSettingsBtn);
        this.tweens.add({
          targets: topSettingsBtn,
          scaleX: 1,
          scaleY: 1,
          duration: 85,
          ease: 'Back.easeOut',
        });
        this.time.delayedCall(80, () => {
          if (this.hudState.screen === 'paused' || this.hudState.screen === 'level_settings') {
            gameBus.emit('ui:open-level-settings');
          }
        });
      });

      const children: Phaser.GameObjects.GameObject[] = [dim, pauseWord, topSettingsBtn];

      // Exact icon-only Sound & Music sliders matching setting_window_example.jpg (1920x1080):
      // Sound row y=440, Music row y=570; Icon x=646; Track x=713..1313 (w=600, h=62)
      const iconX = sx(646);
      const trackLeft = sx(713);
      const trackW = 600 * uiScale;
      const trackH = 62 * uiScale;
      const knobInset = 26 * uiScale;
      const fillLeft = trackLeft + knobInset;
      const fillRight = trackLeft + trackW - knobInset;
      // pause_slider_knob.png is 128x128 with core circle 84px; match 72px core in 1920x1080
      const knobDisplaySize = (72 * (128 / 84)) * uiScale;

      const slider1Y = sy(440);
      const slider2Y = sy(570);
      const fillTexW = 600;
      const fillTexH = 62;

      const buildGlassySlider = (
        kind: 'sfx' | 'music',
        iconKey: string,
        iconDisplaySize: number,
        initialValue: number,
        rowY: number
      ) => {
        let value = Phaser.Math.Clamp(initialValue, 0, 1);

        const iconImg = this.add
          .image(iconX, rowY, iconKey)
          .setOrigin(0.5, 0.5)
          .setDisplaySize(iconDisplaySize, iconDisplaySize);

        const trackImg = this.add
          .image(trackLeft, rowY, 'pause_slider_track')
          .setOrigin(0, 0.5)
          .setDisplaySize(trackW, trackH);

        const fillImg = this.add
          .image(trackLeft, rowY, 'pause_slider_fill')
          .setOrigin(0, 0.5)
          .setDisplaySize(trackW, trackH);

        const knobImg = this.add
          .image(fillLeft + (fillRight - fillLeft) * value, rowY, 'pause_slider_knob')
          .setOrigin(0.5, 0.5)
          .setDisplaySize(knobDisplaySize, knobDisplaySize);

        const syncSliderVisuals = () => {
          const thumbX = fillLeft + (fillRight - fillLeft) * value;
          knobImg.setPosition(thumbX, rowY);
          if (value <= 0.005) {
            fillImg.setVisible(false);
          } else {
            fillImg.setVisible(true);
            const relRatio = Phaser.Math.Clamp((thumbX - trackLeft) / Math.max(1, trackW), 0, 1);
            const cropW = Math.max(20, Math.min(fillTexW, Math.round(fillTexW * relRatio)));
            fillImg.setCrop(0, 0, cropW, fillTexH);
          }
        };
        syncSliderVisuals();

        const updateFromWorldX = (worldX: number) => {
          const next = Phaser.Math.Clamp((worldX - fillLeft) / Math.max(1, fillRight - fillLeft), 0, 1);
          const snapped = Math.round(next * 100) / 100;
          if (Math.abs(snapped - value) < 0.005) return;
          value = snapped;
          if (kind === 'music') {
            this.hudState.musicVolume = value;
            gameBus.emit('ui:set-music-volume', value);
          } else {
            this.hudState.sfxVolume = value;
            gameBus.emit('ui:set-sfx-volume', value);
          }
          if (knobImg.active && fillImg.active) {
            syncSliderVisuals();
          }
        };

        const hitPad = Math.max(14, Math.round(28 * uiScale));
        const hitZone = this.add
          .zone(trackLeft + trackW * 0.5, rowY, trackW + hitPad * 2, Math.max(44, Math.round(78 * uiScale)))
          .setOrigin(0.5)
          .setInteractive({ useHandCursor: true });

        hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          updateFromWorldX(pointer.worldX);
          this.activeSliderDrag = {
            pointerId: pointer.id,
            kind,
            updateFromClientX: updateFromWorldX,
          };
        });

        children.push(iconImg, trackImg, fillImg, knobImg, hitZone);
      };

      buildGlassySlider('sfx', 'pause_icon_sound', 68 * uiScale, s.sfxVolume ?? 0.15, slider1Y);
      buildGlassySlider('music', 'pause_icon_music', 64 * uiScale, s.musicVolume ?? 0.15, slider2Y);

      // Three large circular glossy buttons matching setting_window_example.jpg (1920x1080):
      // Left-to-right: Selector (red), Restart (blue), Resume (green)
      // Centers at x = 556, 960, 1364 (spacing 404), y = 827; core circle diameter = 228px
      // Extracted 256x256 sprites have core circle = 201px (+ outer glow), so displaySize = 228 * (256/201) = 290.4px
      const btnDisplaySize = Math.round(228 * (256 / 201) * uiScale);
      const btnCoreSize = Math.round(228 * uiScale);
      const btnSpacing = Math.round(404 * uiScale);
      const btnRowY = sy(827);
      const btnLabelY = sy(1012);
      const btnLabelFontPx = Math.max(14, Math.round(44 * uiScale));
      const maxBtnLabelW = Math.round(360 * uiScale);

      const buildCircularActionBtn = (
        x: number,
        y: number,
        texKey: string,
        labelStr: string,
        onClick: () => void
      ) => {
        const btn = this.add.container(x, y);
        const img = this.add
          .image(0, 0, texKey)
          .setOrigin(0.5, 0.5)
          .setDisplaySize(btnDisplaySize, btnDisplaySize);
        btn.add([img]);

        const hitD = Math.max(44, btnCoreSize);
        btn.setSize(hitD, hitD);
        btn.setInteractive({ useHandCursor: true });

        let pressed = false;
        btn.on('pointerover', () => {
          img.setTint(0xf5fbff);
          if (!pressed) {
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: 1.07,
              scaleY: 1.07,
              duration: 90,
              ease: 'Quad.easeOut',
            });
          }
        });
        btn.on('pointerout', () => {
          pressed = false;
          img.clearTint();
          this.tweens.killTweensOf(btn);
          this.tweens.add({
            targets: btn,
            scaleX: 1,
            scaleY: 1,
            duration: 90,
            ease: 'Quad.easeOut',
          });
        });
        let actionPending = false;
        btn.on('pointerdown', () => {
          if (actionPending) return;
          pressed = true;
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          this.tweens.killTweensOf(btn);
          this.tweens.add({ targets: btn, scaleX: 0.86, scaleY: 0.86, duration: 55, ease: 'Quad.easeOut' });
        });
        btn.on('pointerup', () => {
          if (!pressed || actionPending) return;
          pressed = false;
          actionPending = true;
          this.tweens.killTweensOf(btn);
          this.tweens.add({
            targets: btn,
            scaleX: 1,
            scaleY: 1,
            duration: 85,
            ease: 'Back.easeOut',
          });
          this.time.delayedCall(80, () => {
            actionPending = false;
            if (btn.active) {
              onClick();
            }
          });
        });

        const lbl = this.add
          .text(x, btnLabelY, labelStr, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${btnLabelFontPx}px`,
            color: '#ffffff',
            align: 'center',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5, 0.5)
          .setShadow(
            0,
            Math.max(1, Math.round(3 * uiScale)),
            'rgba(0, 0, 0, 0.65)',
            Math.max(4, Math.round(6 * uiScale)),
            false,
            true
          );

        if (lbl.width > maxBtnLabelW && lbl.width > 0) {
          lbl.setScale(maxBtnLabelW / lbl.width);
        }

        children.push(btn, lbl);
      };

      buildCircularActionBtn(
        cx - btnSpacing,
        btnRowY,
        'pause_btn_selector',
        s.isCustomLevel ? t.editorReturnBtn : t.levelSettingsSelector,
        () => gameBus.emit(s.isCustomLevel ? 'ui:return-to-editor' : 'ui:exit-to-selector')
      );
      buildCircularActionBtn(
        cx,
        btnRowY,
        'pause_btn_restart',
        t.levelSettingsRestart,
        () => gameBus.emit('ui:restart-game')
      );
      buildCircularActionBtn(
        cx + btnSpacing,
        btnRowY,
        'pause_btn_resume',
        t.levelSettingsResume,
        () => gameBus.emit('ui:resume')
      );

      this.overlayContainer.add(children);
      return;
    }

    // Level Complete window (1-to-1 with lvl_complete_window_example_01..10.jpg):
    // All level HUD elements are hidden; 70% black dim covers the level background,
    // with confetti/tinsel, red ribbon, 3 stars, 1-of-10 Blazzy pose, and Selector / Next Level buttons above it.
    if (s.screen === 'level_clear') {
      this.ensureLevelCompleteEffectTextures();

      const isBossLevel =
        !s.isCustomLevel && (Boolean(getLevelDef(s.episodeIndex, s.levelIndex)?.boss) || s.levelIndex + 1 === 15);

      const dim = this.add
        .rectangle(cx, cy, vw, vh, LEVEL_COMPLETE_DIM_COLOR, LEVEL_COMPLETE_DIM_ALPHA)
        .setInteractive();

      const runId = s.levelClearRunId ?? 0;
      const isFreshOpen = runId !== this.lastLevelClearAnimatedRunId;
      if (isFreshOpen) {
        this.lastLevelClearAnimatedRunId = runId;
        if (isBossLevel && this.cache.audio.exists('sfx_boss_victory')) {
          this.playUiSfx('sfx_boss_victory', 0.88);
        } else {
          this.playUiSfx('sfx_level_complete', 0.8);
        }
      }

      // Exact 1920x1080 safe-zone scaling matching lvl_complete_window_example_01..10.jpg 1:1
      const uiScale = Math.min(vw / 1920, vh / 1080);
      const sx = (refX: number) => cx + (refX - 960) * uiScale;
      const sy = (refY: number) => cy + (refY - 540) * uiScale;

      const confettiContainer = this.add.container(0, 0);
      const windowContainer = this.add.container(0, 0);

      // Initialize continuous celebration animation state (confetti, tinsel, star glints & sparkles)
      const confettiPalette = isBossLevel
        ? [
            0xffd740,
            0xffe57f,
            0xff5252,
            0xe040fb,
            0x7c4dff,
            0x40c4ff,
            0x69f0ae,
            0xff80ab,
            0xffab40,
            0xffffff,
          ]
        : [
            0xffd740,
            0xff5252,
            0x40c4ff,
            0x69f0ae,
            0xff80ab,
            0xffab40,
            0xb388ff,
            0xfff59d,
          ];
      const tinselPalette = isBossLevel
        ? [0xffe066, 0xfff8dc, 0xffd740, 0xea80fc, 0xff80ab, 0x80d8ff, 0xa7ffeb, 0xffcc80]
        : [0xffe066, 0xfff8dc, 0xff80ab, 0x80d8ff, 0xa7ffeb, 0xffcc80];

      const confettiList: LevelCompleteAnimState['confetti'] = [];
      const confettiCount = isBossLevel ? (compact ? 76 : 118) : compact ? 34 : 52;
      for (let i = 0; i < confettiCount; i++) {
        const startX = Phaser.Math.FloatBetween(0, vw);
        // On fresh open, start confetti cascading from top & upper band; on resize, spread across screen
        const startY = isFreshOpen
          ? Phaser.Math.FloatBetween(-vh * (isBossLevel ? 0.72 : 0.65), vh * (isBossLevel ? 0.35 : 0.25))
          : Phaser.Math.FloatBetween(-40, vh);
        const sc =
          Phaser.Math.FloatBetween(0.55, isBossLevel ? 1.32 : 1.18) * Math.max(0.65, uiScale * 1.15);
        const cImg = this.add
          .image(startX, startY, 'lc_confetti_rect')
          .setOrigin(0.5, 0.5)
          .setTint(confettiPalette[i % confettiPalette.length])
          .setAlpha(Phaser.Math.FloatBetween(0.8, 0.98))
          .setAngle(Phaser.Math.FloatBetween(0, 360))
          .setScale(sc, sc);
        confettiContainer.add(cImg);
        confettiList.push({
          img: cImg,
          x: startX,
          y: startY,
          vy: Phaser.Math.FloatBetween(110, isBossLevel ? 265 : 235) * Math.max(0.75, uiScale * 1.25),
          vx: Phaser.Math.FloatBetween(-28, 28),
          swayAmp: Phaser.Math.FloatBetween(14, isBossLevel ? 48 : 42) * Math.max(0.7, uiScale * 1.2),
          swaySpeed: Phaser.Math.FloatBetween(1.6, 3.6),
          phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
          rotSpeed: Phaser.Math.FloatBetween(-180, 180),
          flipSpeed: Phaser.Math.FloatBetween(3.2, 7.2),
          flipPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
          baseScaleX: sc,
          baseScaleY: sc,
        });
      }

      const tinselList: LevelCompleteAnimState['tinsel'] = [];
      const tinselCount = isBossLevel ? (compact ? 30 : 48) : compact ? 14 : 22;
      for (let i = 0; i < tinselCount; i++) {
        const startX = Phaser.Math.FloatBetween(0, vw);
        const startY = isFreshOpen
          ? Phaser.Math.FloatBetween(-vh * 0.78, vh * (isBossLevel ? 0.25 : 0.15))
          : Phaser.Math.FloatBetween(-60, vh);
        const scX = Phaser.Math.FloatBetween(0.55, isBossLevel ? 1.05 : 0.95) * Math.max(0.65, uiScale * 1.15);
        const scY = Phaser.Math.FloatBetween(0.72, isBossLevel ? 1.48 : 1.35) * Math.max(0.65, uiScale * 1.15);
        const baseAlpha = Phaser.Math.FloatBetween(0.65, 0.95);
        const tImg = this.add
          .image(startX, startY, 'lc_tinsel_strip')
          .setOrigin(0.5, 0.5)
          .setTint(tinselPalette[i % tinselPalette.length])
          .setAlpha(baseAlpha)
          .setScale(scX, scY)
          .setBlendMode(Phaser.BlendModes.ADD);
        confettiContainer.add(tImg);
        tinselList.push({
          img: tImg,
          x: startX,
          y: startY,
          vy: Phaser.Math.FloatBetween(82, isBossLevel ? 190 : 168) * Math.max(0.75, uiScale * 1.25),
          swayAmp: Phaser.Math.FloatBetween(18, 56) * Math.max(0.7, uiScale * 1.2),
          swaySpeed: Phaser.Math.FloatBetween(1.2, 2.6),
          phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
          rotAmp: Phaser.Math.FloatBetween(14, 36),
          rotSpeed: Phaser.Math.FloatBetween(1.5, 3.2),
          shimmerSpeed: Phaser.Math.FloatBetween(4.0, 8.0),
          baseAlpha,
        });
      }

      const starAnimList: LevelCompleteStarAnim[] = [];
      this.levelCompleteAnimState = {
        elapsed: 0,
        vw,
        vh,
        confetti: confettiList,
        tinsel: tinselList,
        stars: starAnimList,
      };

      // 1. Ribbon banner: ornate red & gold victory banner on boss levels, red ribbon on regular levels
      const useBossRibbon = isBossLevel && this.textures.exists('lc_boss_ribbon');
      const ribbonW = (useBossRibbon ? 1190 : 1206) * uiScale;
      const ribbonH = (useBossRibbon ? 370 : 403) * uiScale;
      const ribbonY = sy(useBossRibbon ? 185 : 193);
      const ribbonImg = this.add
        .image(cx, ribbonY, useBossRibbon ? 'lc_boss_ribbon' : 'lc_ribbon')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(ribbonW, ribbonH);
      windowContainer.add(ribbonImg);

      // 2. Curved arched title along the ribbon:
      //    - Boss levels: dedicated gold "Victory" graphic for EN, matching curved gold text "Победа" for RU
      //    - Regular levels: curved arched "Level Complete" / "Уровень пройден"
      if (isBossLevel && s.language === 'en' && this.textures.exists('lc_boss_victory_en')) {
        const titleImg = this.add
          .image(cx, sy(144), 'lc_boss_victory_en')
          .setOrigin(0.5, 0.5)
          .setDisplaySize(456 * uiScale, 138 * uiScale);
        windowContainer.add(titleImg);
      } else {
        const titleTexKey = isBossLevel
          ? this.ensureRibbonTitleTexture(`lc_boss_title_${s.language}`, t.modalBossClearTitle)
          : this.ensureRibbonTitleTexture(`lc_title_${s.language}`, t.modalClearTitle);
        const titleImg = this.add
          .image(cx, sy(useBossRibbon ? 152 : 164), titleTexKey)
          .setOrigin(0.5, 0.5)
          .setDisplaySize((isBossLevel ? 760 : 820) * uiScale, (isBossLevel ? 190 : 205) * uiScale);
        windowContainer.add(titleImg);
      }

      // 3. Three stars in gentle arch below the ribbon (matching lvl_complete_window_example 1:1)
      const totalStars = Phaser.Math.Clamp(
        s.levelClearTotalStars ?? s.starsCollected ?? 0,
        0,
        3
      );
      const prevStars = Phaser.Math.Clamp(
        s.levelClearPrevStars ?? 0,
        0,
        totalStars
      );
      const starBaseSize = 183 * uiScale;
      const starPositions: Array<{ x: number; y: number; scaleMult: number }> = [
        { x: sx(786), y: sy(383), scaleMult: 1.0 },
        { x: cx, y: sy(368), scaleMult: 1.03 },
        { x: sx(1134), y: sy(383), scaleMult: 1.0 },
      ];

      starPositions.forEach((pos, idx) => {
        const targetSize = starBaseSize * pos.scaleMult;

        // Always render empty star socket underneath so newly-earned stars visibly lock into place
        const emptySlot = this.add
          .image(pos.x, pos.y, 'lc_star_empty')
          .setOrigin(0.5, 0.5)
          .setDisplaySize(targetSize, targetSize);
        windowContainer.add(emptySlot);

        const isEarned = idx < totalStars;
        if (!isEarned) return;

        const isNewlyEarned = isFreshOpen && idx >= prevStars;
        const starImg = this.add
          .image(pos.x, pos.y, 'lc_star_gold')
          .setOrigin(0.5, 0.5)
          .setDisplaySize(targetSize, targetSize);
        windowContainer.add(starImg);

        // Diagonal glossy sheen clipped to star silhouette (same effect as main menu logo)
        const sheenTexKey = `lc_star_sheen_${idx}`;
        let sheenImg: Phaser.GameObjects.Image | undefined;
        if (this.textures.exists(sheenTexKey)) {
          sheenImg = this.add
            .image(pos.x, pos.y, sheenTexKey)
            .setOrigin(0.5, 0.5)
            .setDisplaySize(targetSize, targetSize)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setVisible(false);
          windowContainer.add(sheenImg);
        }

        // Sparkle glints on the star tips (same flash envelope & rotation as logo sparkles)
        const starSparkles: LevelCompleteStarSparkle[] = [];
        if (this.textures.exists('sparkle_px')) {
          const glintSpots = [
            { dx: -44, dy: -46, sz: 34, rotDir: 1 },
            { dx: 48, dy: -32, sz: 30, rotDir: -1 },
            { dx: -38, dy: 42, sz: 26, rotDir: 1 },
          ];
          for (const g of glintSpots) {
            const spImg = this.add
              .image(pos.x + g.dx * uiScale, pos.y + g.dy * uiScale, 'sparkle_px')
              .setOrigin(0.5, 0.5)
              .setDisplaySize(g.sz * uiScale, g.sz * uiScale)
              .setBlendMode(Phaser.BlendModes.ADD)
              .setVisible(false);
            windowContainer.add(spImg);
            starSparkles.push({
              img: spImg,
              active: false,
              elapsed: 0,
              duration: Phaser.Math.FloatBetween(0.58, 0.85),
              baseScale: spImg.scaleX,
              rotDir: g.rotDir,
            });
          }
        }

        const starAnimEntry: LevelCompleteStarAnim = {
          slotIdx: idx,
          ready: !isNewlyEarned,
          sheenTexKey,
          sheenImg,
          sheenActive: false,
          sheenElapsed: 0,
          sheenDuration: 0.72,
          sheenCooldown: !isNewlyEarned ? 0.65 + idx * 0.85 : 2.6,
          sparkles: starSparkles,
          sparkleCooldown: !isNewlyEarned ? 0.5 + idx * 0.6 : 1.6,
          lastSparkleIdx: -1,
        };
        starAnimList.push(starAnimEntry);

        if (isNewlyEarned) {
          const newOrder = idx - prevStars;
          // Sequential overlapping start times: next star begins while previous is still settling
          const startDelay = 200 + newOrder * 250;
          const finalScaleX = starImg.scaleX;
          const finalScaleY = starImg.scaleY;

          starImg
            .setPosition(pos.x, pos.y - 54 * uiScale)
            .setScale(finalScaleX * 2.1, finalScaleY * 2.1)
            .setAngle(-26)
            .setAlpha(0);

          this.tweens.add({
            targets: starImg,
            y: pos.y,
            scaleX: finalScaleX,
            scaleY: finalScaleY,
            angle: 0,
            alpha: 1,
            duration: 360,
            delay: startDelay,
            ease: 'Back.easeOut',
            onStart: () => {
              // Play ascending star-placement chime right as the star locks in
              this.time.delayedCall(120, () => {
                if (this.hudState.screen !== 'level_clear') return;
                const effVol = this.getScaledSfxVolume(0.72);
                if (!this.hudState.muted && effVol > 0.001 && this.cache.audio.exists('sfx_star_place')) {
                  try {
                    this.sound.play('sfx_star_place', {
                      volume: effVol,
                      rate: 1.0 + newOrder * 0.12,
                    });
                  } catch {
                    // Ignore before audio unlock
                  }
                }
              });
            },
            onComplete: () => {
              if (!starImg.active || !windowContainer.active) return;

              // Impact flash ring + radial golden sparkle burst
              const ring = this.add.graphics().setPosition(pos.x, pos.y);
              ring.lineStyle(Math.max(2, 5 * uiScale), 0xfff5b8, 0.95);
              ring.strokeCircle(0, 0, targetSize * 0.28);
              ring.setBlendMode(Phaser.BlendModes.ADD);
              windowContainer.add(ring);
              this.tweens.add({
                targets: ring,
                scaleX: 2.35,
                scaleY: 2.35,
                alpha: 0,
                duration: 420,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                  if (ring.active) ring.destroy();
                },
              });

              if (this.textures.exists('sparkle_px')) {
                const burstCount = 10;
                for (let b = 0; b < burstCount; b++) {
                  const ang = (b / burstCount) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.2, 0.2);
                  const dist = Phaser.Math.FloatBetween(54, 108) * uiScale;
                  const bSz = Phaser.Math.FloatBetween(14, 26) * uiScale;
                  const bImg = this.add
                    .image(pos.x, pos.y, 'sparkle_px')
                    .setOrigin(0.5, 0.5)
                    .setDisplaySize(bSz, bSz)
                    .setTint(b % 2 === 0 ? 0xfffbe0 : 0xffd740)
                    .setBlendMode(Phaser.BlendModes.ADD);
                  windowContainer.add(bImg);
                  this.tweens.add({
                    targets: bImg,
                    x: pos.x + Math.cos(ang) * dist,
                    y: pos.y + Math.sin(ang) * dist,
                    angle: Phaser.Math.Between(-120, 120),
                    scaleX: bImg.scaleX * 0.15,
                    scaleY: bImg.scaleY * 0.15,
                    alpha: 0,
                    duration: Phaser.Math.Between(360, 560),
                    ease: 'Cubic.easeOut',
                    onComplete: () => {
                      if (bImg.active) bImg.destroy();
                    },
                  });
                }
              }

              // Immediately run a celebratory diagonal sheen + 2 sparkle flashes on the newly placed star!
              starAnimEntry.ready = true;
              starAnimEntry.sheenActive = true;
              starAnimEntry.sheenElapsed = 0;
              if (starAnimEntry.sparkles.length >= 2) {
                starAnimEntry.sparkles[0].active = true;
                starAnimEntry.sparkles[0].elapsed = 0;
                this.time.delayedCall(190, () => {
                  if (starAnimEntry.sparkles[1]?.img?.active) {
                    starAnimEntry.sparkles[1].active = true;
                    starAnimEntry.sparkles[1].elapsed = 0;
                  }
                });
              }
            },
          });
        }
      });

      // 4. Center artwork between the two bottom buttons:
      //    - Regular levels: 1 of 10 Blazzy dragon poses from persistent shuffle bag
      //    - Boss levels (Level 15): defeated boss image for the current episode (using the exact same pose-switch & sticker-slap logic) + "Boss Defeat" phrase underneath
      let centerTexKey = '';
      let poseX = cx;
      let poseY = sy(760);
      let targetW = 480 * uiScale;
      let targetH = 540 * uiScale;

      if (isBossLevel) {
        const poseNum = Phaser.Math.Clamp(
          Math.floor(s.bossDefeatPose ?? 1),
          1,
          BOSS_DEFEAT_POSES.length
        );
        const bossPose = BOSS_DEFEAT_POSES[poseNum - 1];
        if (this.textures.exists(bossPose.key)) {
          centerTexKey = bossPose.key;
          poseX = sx(bossPose.cx);
          poseY = sy(bossPose.cy);
          targetW = bossPose.w * uiScale;
          targetH = bossPose.h * uiScale;
        } else {
          const epDef = getEpisodeDef(s.episodeIndex);
          centerTexKey = this.textures.exists(epDef.bossDefeatedKey)
            ? epDef.bossDefeatedKey
            : this.textures.exists('selector_guardian_defeated')
              ? 'selector_guardian_defeated'
              : '';
          if (centerTexKey) {
            const srcImg = this.textures.get(centerTexKey).getSourceImage() as
              | { width?: number; height?: number }
              | undefined;
            const natW = Math.max(1, srcImg?.width ?? 435);
            const natH = Math.max(1, srcImg?.height ?? 561);
            const maxBossW = 580 * uiScale;
            const maxBossH = 430 * uiScale;
            const fitScale = Math.min(maxBossW / natW, maxBossH / natH);
            targetW = natW * fitScale;
            targetH = natH * fitScale;
            poseX = cx;
            poseY = sy(735);
          }
        }
      } else {
        const poseNum = Phaser.Math.Clamp(
          Math.floor(s.levelClearPose ?? 1),
          1,
          LEVEL_COMPLETE_POSES.length
        );
        const pose = LEVEL_COMPLETE_POSES[poseNum - 1];
        if (this.textures.exists(pose.key)) {
          centerTexKey = pose.key;
          poseX = sx(pose.cx);
          poseY = sy(pose.cy);
          targetW = pose.w * uiScale;
          targetH = pose.h * uiScale;
        }
      }

      if (centerTexKey && this.textures.exists(centerTexKey)) {
        let poseShadow: Phaser.GameObjects.Image | null = null;
        if (isFreshOpen) {
          poseShadow = this.add
            .image(poseX + 34 * uiScale, poseY + 38 * uiScale, centerTexKey)
            .setOrigin(0.5, 0.5)
            .setDisplaySize(targetW, targetH)
            .setTint(0x000000)
            .setTintMode(Phaser.TintModes.FILL)
            .setAlpha(0);
          windowContainer.add(poseShadow);
        }

        const poseImg = this.add
          .image(poseX, poseY, centerTexKey)
          .setOrigin(0.5, 0.5)
          .setDisplaySize(targetW, targetH);
        windowContainer.add(poseImg);

        if (isFreshOpen) {
          const targetScaleX = poseImg.scaleX;
          const targetScaleY = poseImg.scaleY;
          const slapDelay = 120;
          const slapDur = 210;

          // Start lifted, tilted, and slightly foreshortened like a vinyl sticker about to be slapped down
          poseImg
            .setPosition(poseX + 28 * uiScale, poseY - 76 * uiScale)
            .setScale(targetScaleX * 1.48, targetScaleY * 1.24)
            .setAngle(-16)
            .setAlpha(0);

          if (poseShadow) {
            poseShadow
              .setScale(targetScaleX * 1.18, targetScaleY * 1.06)
              .setAngle(-14);
            this.tweens.add({
              targets: poseShadow,
              alpha: 0.34,
              duration: 80,
              delay: slapDelay,
              ease: 'Quad.easeOut',
            });
            this.tweens.add({
              targets: poseShadow,
              x: poseX,
              y: poseY + 4 * uiScale,
              scaleX: targetScaleX * 1.02,
              scaleY: targetScaleY * 0.96,
              angle: 3.5,
              duration: slapDur,
              delay: slapDelay,
              ease: 'Cubic.easeIn',
              onComplete: () => {
                if (!poseShadow || !poseShadow.active) return;
                this.tweens.add({
                  targets: poseShadow,
                  alpha: 0,
                  duration: 90,
                  ease: 'Quad.easeOut',
                  onComplete: () => {
                    if (poseShadow?.active) poseShadow.destroy();
                  },
                });
              },
            });
          }

          // Quick fade-in as the sticker enters from above
          this.tweens.add({
            targets: poseImg,
            alpha: 1,
            duration: 75,
            delay: slapDelay,
            ease: 'Quad.easeOut',
          });

          // Phase 1: Crisp accelerated slap down onto its spot with impact squash
          this.tweens.add({
            targets: poseImg,
            x: poseX,
            y: poseY,
            scaleX: targetScaleX * 1.09,
            scaleY: targetScaleY * 0.9,
            angle: 3.5,
            duration: slapDur,
            delay: slapDelay,
            ease: 'Cubic.easeIn',
            onComplete: () => {
              if (!poseImg.active || !windowContainer.active) return;

              // Subtle sticker-stick air-puff sparkles around the perimeter on contact
              if (this.textures.exists('sparkle_px')) {
                const puffCount = isBossLevel ? 10 : 6;
                for (let p = 0; p < puffCount; p++) {
                  const ang = (p / puffCount) * Math.PI * 2 + 0.35;
                  const rx = targetW * 0.38;
                  const ry = targetH * 0.36;
                  const sx0 = poseX + Math.cos(ang) * rx;
                  const sy0 = poseY + Math.sin(ang) * ry;
                  const dist = Phaser.Math.FloatBetween(26, isBossLevel ? 72 : 56) * uiScale;
                  const pSz = Phaser.Math.FloatBetween(14, isBossLevel ? 28 : 24) * uiScale;
                  const pImg = this.add
                    .image(sx0, sy0, 'sparkle_px')
                    .setOrigin(0.5, 0.5)
                    .setDisplaySize(pSz, pSz)
                    .setTint(p % 2 === 0 ? 0xffffff : 0xffd740)
                    .setBlendMode(Phaser.BlendModes.ADD);
                  windowContainer.add(pImg);
                  this.tweens.add({
                    targets: pImg,
                    x: sx0 + Math.cos(ang) * dist,
                    y: sy0 + Math.sin(ang) * dist,
                    angle: Phaser.Math.Between(-90, 90),
                    scaleX: pImg.scaleX * 0.15,
                    scaleY: pImg.scaleY * 0.15,
                    alpha: 0,
                    duration: Phaser.Math.Between(280, 460),
                    ease: 'Cubic.easeOut',
                    onComplete: () => {
                      if (pImg.active) pImg.destroy();
                    },
                  });
                }
              }

              // Phase 2a: Snappy rubbery rebound
              this.tweens.add({
                targets: poseImg,
                scaleX: targetScaleX * 0.96,
                scaleY: targetScaleY * 1.04,
                angle: -1.5,
                duration: 105,
                ease: 'Quad.easeOut',
                onComplete: () => {
                  if (!poseImg.active) return;
                  // Phase 2b: Settle flat and stuck into final pose
                  this.tweens.add({
                    targets: poseImg,
                    scaleX: targetScaleX,
                    scaleY: targetScaleY,
                    angle: 0,
                    duration: 135,
                    ease: 'Back.easeOut',
                  });
                },
              });
            },
          });
        }
      }

      if (isBossLevel) {
        const bossDefeatFontPx = Math.max(18, Math.round(62 * uiScale));
        const bossDefeatStrokePx = Math.max(3, Math.round(9 * uiScale));
        const bossDefeatLabel = this.add
          .text(cx, sy(1002), t.modalBossDefeatSubtitle, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${bossDefeatFontPx}px`,
            color: '#e8c16d',
            stroke: '#26140a',
            strokeThickness: bossDefeatStrokePx,
            align: 'center',
            padding: { x: 10, y: 6 },
          })
          .setOrigin(0.5, 0.5)
          .setShadow(
            0,
            Math.max(2, Math.round(5 * uiScale)),
            'rgba(0, 0, 0, 0.82)',
            Math.max(5, Math.round(10 * uiScale)),
            false,
            true
          );

        const maxSubW = 540 * uiScale;
        const baseSubScale =
          bossDefeatLabel.width > maxSubW && bossDefeatLabel.width > 0
            ? maxSubW / bossDefeatLabel.width
            : 1;
        bossDefeatLabel.setScale(baseSubScale);
        windowContainer.add(bossDefeatLabel);

        if (isFreshOpen) {
          bossDefeatLabel.setScale(baseSubScale * 0.55).setAlpha(0);
          this.tweens.add({
            targets: bossDefeatLabel,
            scaleX: baseSubScale,
            scaleY: baseSubScale,
            alpha: 1,
            duration: 280,
            delay: 320,
            ease: 'Back.easeOut',
          });
        }
      }

      // 5. Bottom-left Selector button & Bottom-right Next Level button (circular glossy orbs matching reference)
      const btnDisplaySize = 335 * uiScale;
      const btnHitSize = Math.max(56, Math.round(268 * uiScale));
      const btnLabelFontPx = Math.max(15, Math.round(46 * uiScale));
      const maxBtnLabelW = 360 * uiScale;

      const buildCircularLevelCompleteButton = (
        xRef: number,
        yRef: number,
        labelYRef: number,
        texKey: string,
        labelStr: string,
        onClick: () => void
      ): void => {
        const bx = sx(xRef);
        const by = sy(yRef);
        const btn = this.add.container(bx, by);
        const bgImg = this.add
          .image(0, 0, texKey)
          .setOrigin(0.5, 0.5)
          .setDisplaySize(btnDisplaySize, btnDisplaySize);
        btn.add(bgImg);
        btn.setSize(btnHitSize, btnHitSize);
        btn.setInteractive({ useHandCursor: true });

        let pressed = false;
        let hovered = false;
        btn.on('pointerover', () => {
          hovered = true;
          bgImg.setTint(0xf5fffb);
          if (!pressed) {
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: 1.06,
              scaleY: 1.06,
              duration: 100,
              ease: 'Quad.easeOut',
            });
          }
        });
        btn.on('pointerout', () => {
          hovered = false;
          pressed = false;
          bgImg.clearTint();
          this.tweens.killTweensOf(btn);
          this.tweens.add({
            targets: btn,
            scaleX: 1,
            scaleY: 1,
            duration: 110,
            ease: 'Quad.easeOut',
          });
        });
        let actionPending = false;
        btn.on('pointerdown', () => {
          if (actionPending) return;
          pressed = true;
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          bgImg.setTint(0xdceee6);
          this.tweens.killTweensOf(btn);
          this.tweens.add({ targets: btn, scaleX: 0.88, scaleY: 0.88, duration: 55, ease: 'Quad.easeOut' });
        });
        btn.on('pointerup', () => {
          if (!pressed || actionPending) return;
          pressed = false;
          actionPending = true;
          if (hovered) bgImg.setTint(0xf5fffb);
          else bgImg.clearTint();
          this.tweens.killTweensOf(btn);
          this.tweens.add({
            targets: btn,
            scaleX: hovered ? 1.06 : 1,
            scaleY: hovered ? 1.06 : 1,
            duration: 85,
            ease: 'Back.easeOut',
          });
          this.time.delayedCall(80, () => {
            actionPending = false;
            if (btn.active) {
              onClick();
            }
          });
        });

        const lbl = this.add
          .text(bx, sy(labelYRef), labelStr, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${btnLabelFontPx}px`,
            color: '#ffffff',
            align: 'center',
            padding: { x: 6, y: 4 },
          })
          .setOrigin(0.5, 0.5)
          .setShadow(
            0,
            Math.max(2, Math.round(4 * uiScale)),
            'rgba(0, 0, 0, 0.72)',
            Math.max(4, Math.round(8 * uiScale)),
            false,
            true
          );

        if (lbl.width > maxBtnLabelW && lbl.width > 0) {
          lbl.setScale(maxBtnLabelW / lbl.width);
        }

        windowContainer.add([btn, lbl]);
      };

      buildCircularLevelCompleteButton(
        444,
        790,
        982,
        'pause_btn_selector',
        s.isCustomLevel ? t.editorReturnBtn : t.modalClearSelectorBtn,
        () => gameBus.emit(s.isCustomLevel ? 'ui:return-to-editor' : 'ui:exit-to-selector')
      );
      buildCircularLevelCompleteButton(
        1476,
        790,
        982,
        s.isCustomLevel ? 'lf_btn_restart' : 'pause_btn_resume',
        s.isCustomLevel ? t.editorReplayBtn : t.modalClearNextBtn,
        () => gameBus.emit(s.isCustomLevel ? 'ui:restart-game' : 'ui:next-level')
      );

      // Smooth subtle entrance for the whole window
      if (isFreshOpen) {
        windowContainer.setAlpha(0);
        this.tweens.add({
          targets: windowContainer,
          alpha: 1,
          duration: 180,
          ease: 'Quad.easeOut',
        });
      }

      this.overlayContainer.add([dim, confettiContainer, windowContainer]);
      return;
    }

    // Level Failed window (1-to-1 with Level_fail_window_example_01..04.jpg):
    // All level HUD elements are hidden; 70% black dim covers the level background,
    // with cracked red ribbon, "Out of Lives" subtitle, 3 empty heart slots,
    // 1-of-4 Blazzy defeat pose with sticker slap animation, and Selector / Restart buttons.
    if (s.screen === 'gameover') {
      const dim = this.add
        .rectangle(cx, cy, vw, vh, LEVEL_COMPLETE_DIM_COLOR, LEVEL_COMPLETE_DIM_ALPHA)
        .setInteractive();

      const runId = s.levelFailRunId ?? 0;
      const isFreshOpen = runId !== this.lastLevelFailAnimatedRunId;
      if (isFreshOpen) {
        this.lastLevelFailAnimatedRunId = runId;
        this.playUiSfx('sfx_level_fail', 0.85);
      }

      const uiScale = Math.min(vw / 1920, vh / 1080);
      const sx = (refX: number) => cx + (refX - 960) * uiScale;
      const sy = (refY: number) => cy + (refY - 540) * uiScale;

      const windowContainer = this.add.container(0, 0);

      // 1. Cracked red ribbon banner (exact same red-body size 1110x312 as Level Complete)
      const ribbonW = 1110 * uiScale;
      const ribbonH = 312 * uiScale;
      const ribbonImg = this.add
        .image(cx, sy(205), 'lf_ribbon')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(ribbonW, ribbonH);
      windowContainer.add(ribbonImg);

      // 2. Curved arched title ("Level Failed" / "Уровень провален") along the cracked red ribbon
      const titleTexKey = this.ensureRibbonTitleTexture(`lf_title_${s.language}`, t.modalFailTitle);
      const titleImg = this.add
        .image(cx, sy(154), titleTexKey)
        .setOrigin(0.5, 0.5)
        .setDisplaySize(820 * uiScale, 205 * uiScale);
      windowContainer.add(titleImg);

      // 3. Subtitle ("Out of Lives" / "Закончились жизни") below the ribbon
      const subFontPx = Math.max(16, Math.round(62 * uiScale));
      const subtitleText = this.add
        .text(cx, sy(362), t.modalFailSubtitle, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${subFontPx}px`,
          color: '#f4d48c',
          stroke: '#361c10',
          strokeThickness: Math.max(4, Math.round(10 * uiScale)),
          align: 'center',
          padding: { x: 8, y: 6 },
        })
        .setOrigin(0.5, 0.5)
        .setShadow(
          0,
          Math.max(2, Math.round(5 * uiScale)),
          'rgba(0, 0, 0, 0.68)',
          Math.max(4, Math.round(8 * uiScale)),
          true,
          true
        );
      const maxSubW = 760 * uiScale;
      if (subtitleText.width > maxSubW && subtitleText.width > 0) {
        subtitleText.setScale(maxSubW / subtitleText.width);
      }
      windowContainer.add(subtitleText);

      // 4. Three empty heart slots centered below the subtitle
      const heartsImg = this.add
        .image(cx, sy(476), 'lf_hearts_empty')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(364 * uiScale, 102 * uiScale);
      windowContainer.add(heartsImg);

      // 5. Boy character defeat pose (1 of 4 from persistent shuffle bag) with sticker slap animation
      const poseNum = Phaser.Math.Clamp(
        Math.floor(s.levelFailPose ?? 1),
        1,
        LEVEL_FAIL_POSES.length
      );
      const pose = LEVEL_FAIL_POSES[poseNum - 1];
      if (this.textures.exists(pose.key)) {
        const poseX = sx(pose.cx);
        const poseY = sy(pose.cy);
        const targetW = pose.w * uiScale;
        const targetH = pose.h * uiScale;

        let poseShadow: Phaser.GameObjects.Image | null = null;
        if (isFreshOpen) {
          poseShadow = this.add
            .image(poseX + 34 * uiScale, poseY + 38 * uiScale, pose.key)
            .setOrigin(0.5, 0.5)
            .setDisplaySize(targetW, targetH)
            .setTint(0x000000)
            .setTintMode(Phaser.TintModes.FILL)
            .setAlpha(0);
          windowContainer.add(poseShadow);
        }

        const poseImg = this.add
          .image(poseX, poseY, pose.key)
          .setOrigin(0.5, 0.5)
          .setDisplaySize(targetW, targetH);
        windowContainer.add(poseImg);

        if (isFreshOpen) {
          const targetScaleX = poseImg.scaleX;
          const targetScaleY = poseImg.scaleY;
          const slapDelay = 120;
          const slapDur = 210;

          poseImg
            .setPosition(poseX + 28 * uiScale, poseY - 76 * uiScale)
            .setScale(targetScaleX * 1.48, targetScaleY * 1.24)
            .setAngle(-16)
            .setAlpha(0);

          if (poseShadow) {
            poseShadow
              .setScale(targetScaleX * 1.18, targetScaleY * 1.06)
              .setAngle(-14);
            this.tweens.add({
              targets: poseShadow,
              alpha: 0.34,
              duration: 80,
              delay: slapDelay,
              ease: 'Quad.easeOut',
            });
            this.tweens.add({
              targets: poseShadow,
              x: poseX,
              y: poseY + 4 * uiScale,
              scaleX: targetScaleX * 1.02,
              scaleY: targetScaleY * 0.96,
              angle: 3.5,
              duration: slapDur,
              delay: slapDelay,
              ease: 'Cubic.easeIn',
              onComplete: () => {
                if (!poseShadow || !poseShadow.active) return;
                this.tweens.add({
                  targets: poseShadow,
                  alpha: 0,
                  duration: 90,
                  ease: 'Quad.easeOut',
                  onComplete: () => {
                    if (poseShadow?.active) poseShadow.destroy();
                  },
                });
              },
            });
          }

          this.tweens.add({
            targets: poseImg,
            alpha: 1,
            duration: 75,
            delay: slapDelay,
            ease: 'Quad.easeOut',
          });

          this.tweens.add({
            targets: poseImg,
            x: poseX,
            y: poseY,
            scaleX: targetScaleX * 1.09,
            scaleY: targetScaleY * 0.9,
            angle: 3.5,
            duration: slapDur,
            delay: slapDelay,
            ease: 'Cubic.easeIn',
            onComplete: () => {
              if (!poseImg.active || !windowContainer.active) return;

              this.tweens.add({
                targets: poseImg,
                scaleX: targetScaleX * 0.96,
                scaleY: targetScaleY * 1.04,
                angle: -1.5,
                duration: 105,
                ease: 'Quad.easeOut',
                onComplete: () => {
                  if (!poseImg.active) return;
                  this.tweens.add({
                    targets: poseImg,
                    scaleX: targetScaleX,
                    scaleY: targetScaleY,
                    angle: 0,
                    duration: 135,
                    ease: 'Back.easeOut',
                  });
                },
              });
            },
          });
        }
      }

      // 6. Bottom-left Selector button (identical to Level Complete) & Bottom-right Restart button
      const btnDisplaySize = 335 * uiScale;
      const btnHitSize = Math.max(56, Math.round(268 * uiScale));
      const btnLabelFontPx = Math.max(15, Math.round(46 * uiScale));
      const maxBtnLabelW = 360 * uiScale;

      const buildCircularFailButton = (
        xRef: number,
        yRef: number,
        labelYRef: number,
        texKey: string,
        labelStr: string,
        onClick: () => void
      ): void => {
        const bx = sx(xRef);
        const by = sy(yRef);
        const btn = this.add.container(bx, by);
        const bgImg = this.add
          .image(0, 0, texKey)
          .setOrigin(0.5, 0.5)
          .setDisplaySize(btnDisplaySize, btnDisplaySize);
        btn.add(bgImg);
        btn.setSize(btnHitSize, btnHitSize);
        btn.setInteractive({ useHandCursor: true });

        let pressed = false;
        let hovered = false;
        btn.on('pointerover', () => {
          hovered = true;
          bgImg.setTint(0xf5fffb);
          if (!pressed) {
            this.tweens.killTweensOf(btn);
            this.tweens.add({
              targets: btn,
              scaleX: 1.06,
              scaleY: 1.06,
              duration: 100,
              ease: 'Quad.easeOut',
            });
          }
        });
        btn.on('pointerout', () => {
          hovered = false;
          pressed = false;
          bgImg.clearTint();
          this.tweens.killTweensOf(btn);
          this.tweens.add({
            targets: btn,
            scaleX: 1,
            scaleY: 1,
            duration: 110,
            ease: 'Quad.easeOut',
          });
        });
        let actionPending = false;
        btn.on('pointerdown', () => {
          if (actionPending) return;
          pressed = true;
          this.touchInputBlockUntil = Math.max(this.touchInputBlockUntil, performance.now() + 260);
          bgImg.setTint(0xdceee6);
          this.tweens.killTweensOf(btn);
          this.tweens.add({ targets: btn, scaleX: 0.88, scaleY: 0.88, duration: 55, ease: 'Quad.easeOut' });
        });
        btn.on('pointerup', () => {
          if (!pressed || actionPending) return;
          pressed = false;
          actionPending = true;
          if (hovered) bgImg.setTint(0xf5fffb);
          else bgImg.clearTint();
          this.tweens.killTweensOf(btn);
          this.tweens.add({
            targets: btn,
            scaleX: hovered ? 1.06 : 1,
            scaleY: hovered ? 1.06 : 1,
            duration: 85,
            ease: 'Back.easeOut',
          });
          this.time.delayedCall(80, () => {
            actionPending = false;
            if (btn.active) {
              onClick();
            }
          });
        });

        const lbl = this.add
          .text(bx, sy(labelYRef), labelStr, {
            fontFamily: "'Baloo Cyrillic', sans-serif",
            fontStyle: '400',
            fontSize: `${btnLabelFontPx}px`,
            color: '#ffffff',
            align: 'center',
            padding: { x: 6, y: 4 },
          })
          .setOrigin(0.5, 0.5)
          .setShadow(
            0,
            Math.max(2, Math.round(4 * uiScale)),
            'rgba(0, 0, 0, 0.72)',
            Math.max(4, Math.round(8 * uiScale)),
            false,
            true
          );

        if (lbl.width > maxBtnLabelW && lbl.width > 0) {
          lbl.setScale(maxBtnLabelW / lbl.width);
        }

        windowContainer.add([btn, lbl]);
      };

      buildCircularFailButton(
        444,
        790,
        982,
        'pause_btn_selector',
        s.isCustomLevel ? t.editorReturnBtn : t.modalFailSelectorBtn,
        () => gameBus.emit(s.isCustomLevel ? 'ui:return-to-editor' : 'ui:exit-to-selector')
      );
      buildCircularFailButton(
        1476,
        790,
        982,
        'lf_btn_restart',
        t.modalFailRestartBtn,
        () => gameBus.emit('ui:restart-game')
      );

      if (isFreshOpen) {
        windowContainer.setAlpha(0);
        this.tweens.add({
          targets: windowContainer,
          alpha: 1,
          duration: 180,
          ease: 'Quad.easeOut',
        });
      }

      this.overlayContainer.add([dim, windowContainer]);
      return;
    }

    // Modal: victory
    const dim = this.add.rectangle(cx, cy, vw, vh, SCREEN_DIM_COLOR, SCREEN_DIM_ALPHA).setInteractive();
    const cardW = Math.min(vw - 28, 490);
    const cardH = Math.min(vh - 20, compact ? 290 : 330);
    const cardTop = cy - cardH * 0.5;

    const card = this.add.graphics();
    card.fillStyle(0x1d3024, 0.95);
    card.fillRoundedRect(cx - cardW * 0.5, cardTop, cardW, cardH, 14);
    card.lineStyle(3, 0xf2cf7e, 1);
    card.strokeRoundedRect(cx - cardW * 0.5, cardTop, cardW, cardH, 14);

    let headingText = t.modalPausedTitle;
    let headingColor = '#ffe885';
    let bodyText = t.modalPausedBody;
    let btnLabel = t.modalPausedBtn;
    let btnAction = () => gameBus.emit('ui:resume');

    if (s.screen === 'victory') {
      const hasNextEpisode = s.episodeIndex + 1 < (s.episodeCount || EPISODE_COUNT);
      headingText = t.modalVictoryTitle;
      headingColor = '#ffe885';
      bodyText = t.modalVictoryBody(s.levelCount, s.starsCollected, s.starsTotal);
      if (hasNextEpisode) {
        btnLabel = t.modalNextEpisodeBtn;
        btnAction = () => gameBus.emit('ui:next-level');
      } else {
        btnLabel = t.modalVictoryBtn;
        btnAction = () => gameBus.emit('ui:restart-game');
      }
    }

    const heading = this.add
      .text(cx, cardTop + (compact ? 36 : 44), headingText, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: compact ? '22px' : '28px',
        color: headingColor,
        padding: { x: 4, y: 4 },
        align: 'center',
      })
      .setOrigin(0.5);

    const body = this.add
      .text(cx, cardTop + (compact ? 104 : 120), bodyText, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: compact ? '16px' : '19px',
        color: '#ebfff0',
        align: 'center',
        lineSpacing: 6,
        wordWrap: { width: cardW - 40 },
      })
      .setOrigin(0.5);

    const actionBtn = this.makePillButton(
      compact ? 210 : 236,
      compact ? 40 : 44,
      btnLabel,
      btnAction,
      0x3b7d4f,
      0xffdf78
    );
    actionBtn.setPosition(cx, cardTop + cardH - (compact ? 92 : 104));

    const toSelectorBtn = this.makePillButton(
      compact ? 210 : 236,
      compact ? 36 : 38,
      t.modalToLevelsBtn,
      () => gameBus.emit('ui:exit-to-selector'),
      0x5a3e2e,
      0xe8c47c
    );
    toSelectorBtn.setPosition(cx, cardTop + cardH - (compact ? 44 : 50));

    this.overlayContainer.add([dim, card, heading, body, actionBtn, toSelectorBtn]);
  }

  private ensureRibbonTitleTexture(texKey: string, titleText: string): string {
    if (this.textures.exists(texKey)) {
      return texKey;
    }

    const cw = 1024;
    const ch = 256;
    const canvasTex = this.textures.createCanvas(texKey, cw, ch);
    if (!canvasTex) return texKey;

    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Fit font size so both "Level Complete" and "Уровень пройден" sit comfortably inside the red ribbon
    let fontSize = 104;
    const maxTextWidth = 760;
    const letterSpacing = 1.5;

    const measureChars = (px: number): { chars: string[]; widths: number[]; total: number } => {
      ctx.font = `400 ${px}px 'Baloo Cyrillic', sans-serif`;
      const chars = Array.from(titleText);
      const widths = chars.map((c) => ctx.measureText(c).width);
      const total =
        widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * letterSpacing;
      return { chars, widths, total };
    };

    let measured = measureChars(fontSize);
    if (measured.total > maxTextWidth && measured.total > 0) {
      fontSize = Math.max(64, Math.floor(fontSize * (maxTextWidth / measured.total)));
      measured = measureChars(fontSize);
    }

    // Gentle upward arch matching the red ribbon curvature (R = 1350 in 1920x1080 -> 1800 in 1024x256)
    const arcRadius = 1800;
    const apexX = cw * 0.5;
    const apexY = 108;
    const arcCenterY = apexY + arcRadius;

    ctx.font = `400 ${fontSize}px 'Baloo Cyrillic', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.miterLimit = 2;

    const strokeW = Math.max(8, Math.round(fontSize * 0.14));
    const fillGrad = ctx.createLinearGradient(0, -fontSize * 0.48, 0, fontSize * 0.48);
    fillGrad.addColorStop(0, '#fff7a8');
    fillGrad.addColorStop(0.45, '#ffd740');
    fillGrad.addColorStop(1, '#f3a114');

    let cursorX = -measured.total * 0.5;
    for (let i = 0; i < measured.chars.length; i++) {
      const chStr = measured.chars[i];
      const w = measured.widths[i];
      const charCenterOffset = cursorX + w * 0.5;
      const angle = charCenterOffset / arcRadius;

      ctx.save();
      ctx.translate(apexX, arcCenterY);
      ctx.rotate(angle);
      ctx.translate(0, -arcRadius);

      // Soft warm drop shadow behind outline
      ctx.save();
      ctx.shadowColor = 'rgba(42, 8, 4, 0.62)';
      ctx.shadowBlur = 7;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 6;
      ctx.lineWidth = strokeW;
      ctx.strokeStyle = '#4a140c';
      ctx.strokeText(chStr, 0, 0);
      ctx.restore();

      // Crisp outline pass (no shadow) + golden gradient fill
      ctx.lineWidth = strokeW;
      ctx.strokeStyle = '#4a140c';
      ctx.strokeText(chStr, 0, 0);
      ctx.fillStyle = fillGrad;
      ctx.fillText(chStr, 0, 0);

      ctx.restore();
      cursorX += w + letterSpacing;
    }

    canvasTex.refresh();
    canvasTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    return texKey;
  }

  private playChestOpenAnimation(
    chestImg: Phaser.GameObjects.Image,
    chestCx: number,
    chestBottomY: number,
    chestDisplayW: number,
    chestTargetH: number,
    openTexKey: string,
    chestLabel: Phaser.GameObjects.Text | undefined,
    openedLabelStr: string
  ): void {
    const chestMidY = chestBottomY - chestTargetH * 0.48;
    const baseScaleX = chestImg.scaleX;
    const baseScaleY = chestImg.scaleY;

    const playSfx = (key: string, volume: number, rate = 1) => {
      const effVol = this.getScaledSfxVolume(volume);
      if (!this.hudState.muted && effVol > 0.001 && this.cache.audio.exists(key)) {
        try {
          this.sound.play(key, { volume: effVol, rate });
        } catch {
          // Ignore before audio unlock
        }
      }
    };

    // 1. Rotating golden sunbeam rays behind the chest
    const raysGfx = this.add.graphics().setPosition(chestCx, chestMidY).setAlpha(0);
    const rayCount = 12;
    const rayOuterR = Math.max(chestDisplayW, chestTargetH) * 0.96;
    for (let i = 0; i < rayCount; i++) {
      const a0 = (i / rayCount) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / (rayCount * 2.5);
      raysGfx.fillStyle(i % 2 === 0 ? 0xffe478 : 0xfff6c2, 0.36);
      raysGfx.beginPath();
      raysGfx.moveTo(0, 0);
      raysGfx.lineTo(Math.cos(a0) * rayOuterR, Math.sin(a0) * rayOuterR);
      raysGfx.lineTo(Math.cos(a1) * rayOuterR, Math.sin(a1) * rayOuterR);
      raysGfx.closePath();
      raysGfx.fillPath();
    }
    raysGfx.setBlendMode(Phaser.BlendModes.ADD);
    const chestIndex = this.overlayContainer.getIndex(chestImg);
    this.overlayContainer.addAt(raysGfx, Math.max(0, chestIndex));

    // 2. Soft golden radial aura behind the chest
    let auraGlow: Phaser.GameObjects.Image | undefined;
    if (this.textures.exists('checkpoint_glow')) {
      auraGlow = this.add
        .image(chestCx, chestMidY, 'checkpoint_glow')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(chestTargetH * 1.6, chestTargetH * 1.4)
        .setTint(0xffdf6b)
        .setAlpha(0)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.overlayContainer.addAt(auraGlow, Math.max(0, this.overlayContainer.getIndex(chestImg)));
    }

    // Continuous gentle ray rotation
    this.tweens.add({
      targets: raysGfx,
      angle: 360,
      duration: 8500,
      repeat: -1,
      ease: 'Linear',
    });

    // Stage 1 (0..540ms): Anticipation — glow builds & chest rattles with accelerating excitement
    playSfx('sfx_gem', 0.45, 0.85);
    if (auraGlow) {
      this.tweens.add({
        targets: auraGlow,
        alpha: 0.62,
        scaleX: auraGlow.scaleX * 1.25,
        scaleY: auraGlow.scaleY * 1.25,
        duration: 540,
        ease: 'Quad.easeIn',
      });
    }
    this.tweens.add({
      targets: raysGfx,
      alpha: 0.55,
      scaleX: { from: 0.35, to: 0.95 },
      scaleY: { from: 0.35, to: 0.95 },
      duration: 540,
      ease: 'Quad.easeOut',
    });

    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 520,
      ease: 'Quad.easeIn',
      onUpdate: (tw) => {
        if (!chestImg.active) return;
        const p = tw.getValue() ?? 0;
        const shake = Math.sin(p * Math.PI * 10) * (3 + p * 7);
        const tilt = Math.sin(p * Math.PI * 10) * (3 + p * 7);
        chestImg.setPosition(chestCx + shake, chestBottomY);
        chestImg.setAngle(tilt);
        chestImg.setScale(baseScaleX * (1 + p * 0.08), baseScaleY * (1 - p * 0.09));
      },
      onComplete: () => {
        if (!chestImg.active) return;
        chestImg.setPosition(chestCx, chestBottomY).setAngle(0);

        // Stage 2 (520..660ms): Squash down then explosive pop-open!
        this.tweens.add({
          targets: chestImg,
          scaleX: baseScaleX * 1.18,
          scaleY: baseScaleY * 0.82,
          duration: 100,
          ease: 'Quad.easeIn',
          onComplete: () => {
            if (!chestImg.active) return;

            // Layered celebratory chimes!
            playSfx('sfx_key', 0.65, 1.0);
            playSfx('sfx_door', 0.52, 1.12);

            // Swap texture to open chest at the exact pop moment, preserving visual width
            chestImg.setTexture(openTexKey);
            const openNaturalW = chestImg.width || 326;
            const openScale = chestDisplayW / openNaturalW;

            chestImg.setScale(openScale * 0.88, openScale * 1.24);
            chestImg.setPosition(chestCx, chestBottomY - 14);

            if (chestLabel?.active) {
              chestLabel.setText(openedLabelStr);
              this.tweens.add({
                targets: chestLabel,
                scaleX: { from: 1.18, to: 1 },
                scaleY: { from: 1.18, to: 1 },
                duration: 280,
                ease: 'Back.easeOut',
              });
            } else {
              this.onHudToast(openedLabelStr, '#ffe885');
            }

            // Bright flash burst + expanding golden shockwave ring
            const flashRing = this.add.graphics().setPosition(chestCx, chestMidY);
            flashRing.lineStyle(5, 0xfff8cc, 0.95);
            flashRing.strokeCircle(0, 0, chestTargetH * 0.35);
            flashRing.setBlendMode(Phaser.BlendModes.ADD);
            this.overlayContainer.add(flashRing);
            this.tweens.add({
              targets: flashRing,
              scaleX: 3.1,
              scaleY: 3.1,
              alpha: 0,
              duration: 540,
              ease: 'Cubic.easeOut',
              onComplete: () => {
                if (flashRing.active) flashRing.destroy();
              },
            });

            if (this.textures.exists('checkpoint_glow')) {
              const burstFlash = this.add
                .image(chestCx, chestMidY - chestTargetH * 0.08, 'checkpoint_glow')
                .setOrigin(0.5, 0.5)
                .setDisplaySize(chestTargetH * 2.6, chestTargetH * 2.2)
                .setTint(0xfffbe0)
                .setAlpha(0.95)
                .setBlendMode(Phaser.BlendModes.ADD);
              this.overlayContainer.add(burstFlash);
              this.tweens.add({
                targets: burstFlash,
                scaleX: burstFlash.scaleX * 1.45,
                scaleY: burstFlash.scaleY * 1.45,
                alpha: 0,
                duration: 520,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                  if (burstFlash.active) burstFlash.destroy();
                },
              });
            }

            // Stage 3: Fountain of 28 golden sparkles & star glints (pure light, no item flying out)
            const sparkKey = this.textures.exists('sparkle_px') ? 'sparkle_px' : 'selector_star_gold';
            const starKey = this.textures.exists('selector_star_gold') ? 'selector_star_gold' : sparkKey;
            const sparkTints = [0xfffdf0, 0xffe46b, 0xffc83d, 0xfff2a6];
            for (let i = 0; i < 28; i++) {
              const useStar = i % 5 === 0;
              const px = chestCx + Phaser.Math.FloatBetween(-chestDisplayW * 0.28, chestDisplayW * 0.28);
              const py = chestMidY - Phaser.Math.FloatBetween(0, chestTargetH * 0.16);
              const pImg = this.add
                .image(px, py, useStar ? starKey : sparkKey)
                .setOrigin(0.5, 0.5)
                .setTint(sparkTints[i % sparkTints.length])
                .setBlendMode(useStar ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD);
              const startSize = useStar
                ? Phaser.Math.FloatBetween(11, 18)
                : Phaser.Math.FloatBetween(10, 22);
              pImg.setDisplaySize(startSize, startSize);
              this.overlayContainer.add(pImg);

              const angleRad = Phaser.Math.FloatBetween(-Math.PI * 0.92, -Math.PI * 0.08);
              const dist = Phaser.Math.FloatBetween(chestTargetH * 0.65, chestTargetH * 1.85);
              const targetX = px + Math.cos(angleRad) * dist;
              const targetY = py + Math.sin(angleRad) * dist - Phaser.Math.FloatBetween(6, 26);
              const dur = Phaser.Math.Between(620, 1180);
              const delay = Phaser.Math.Between(0, 140);

              this.tweens.add({
                targets: pImg,
                x: targetX,
                y: targetY,
                angle: Phaser.Math.Between(-160, 160),
                alpha: { from: 1, to: 0 },
                scaleX: pImg.scaleX * 0.22,
                scaleY: pImg.scaleY * 0.22,
                delay,
                duration: dur,
                ease: 'Cubic.easeOut',
                onComplete: () => {
                  if (pImg.active) pImg.destroy();
                },
              });
            }

            // Stage 4: Bouncy settle of the opened chest & soften rays into cozy ongoing glow
            this.tweens.add({
              targets: chestImg,
              y: chestBottomY,
              scaleX: openScale,
              scaleY: openScale,
              duration: 460,
              ease: 'Bounce.easeOut',
            });

            this.tweens.add({
              targets: raysGfx,
              alpha: 0,
              scaleX: 0.72,
              scaleY: 0.72,
              duration: 950,
              ease: 'Sine.easeInOut',
              onComplete: () => {
                if (raysGfx.active) raysGfx.destroy();
              },
            });

            if (auraGlow?.active) {
              this.tweens.add({
                targets: auraGlow,
                alpha: 0.36,
                duration: 750,
                ease: 'Sine.easeOut',
                onComplete: () => {
                  if (!auraGlow?.active) return;
                  this.tweens.add({
                    targets: auraGlow,
                    alpha: { from: 0.26, to: 0.44 },
                    duration: 1500,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut',
                  });
                },
              });
            }
          },
        });
      },
    });
  }
}
