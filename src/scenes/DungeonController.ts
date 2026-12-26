import Phaser from 'phaser';
import { computeSafeZoneCoverScale, getViewportSafeInsets } from '../display';
import { getTranslations } from '../i18n';
import type { HudState } from '../types';

export const DUNGEON_PUZZLE_COLS = 8;
export const DUNGEON_PUZZLE_ROWS = 5;
export const DUNGEON_PUZZLE_TOTAL = DUNGEON_PUZZLE_COLS * DUNGEON_PUZZLE_ROWS; // 40

// Modal window native 1920x1080 safe-zone geometry (matches puzzle_field.png & puzzle_full.png)
const WIN_W = 1920;
const WIN_H = 1080;

// Exact bas-relief artwork rectangle inside 1920x1080 puzzle_full.png & puzzle_field.png
const BOARD_IN_WIN_X = 195;
const BOARD_IN_WIN_Y = 85;
const BOARD_W = 1529;
const BOARD_H = 728;
const CELL_W = BOARD_W / DUNGEON_PUZZLE_COLS; // 191.125
const CELL_H = BOARD_H / DUNGEON_PUZZLE_ROWS; // 145.6
const PIECE_PAD = 44; // extra canvas margin for protruding interlocking tabs
const PIECE_TEX_W = Math.ceil(CELL_W) + PIECE_PAD * 2; // 280
const PIECE_TEX_H = Math.ceil(CELL_H) + PIECE_PAD * 2; // 234
const PIECE_ORIGIN_X = (PIECE_PAD + CELL_W * 0.5) / PIECE_TEX_W;
const PIECE_ORIGIN_Y = (PIECE_PAD + CELL_H * 0.5) / PIECE_TEX_H;

// Bottom piece tray below puzzle_field.png stone frame (frame bottom is y=859)
const TRAY_IN_WIN_X = 160;
const TRAY_IN_WIN_Y = 890;
const TRAY_IN_WIN_W = 1600;
const TRAY_IN_WIN_H = 172;

// Close button top-right (selector_btn_back flipped), Hint button ("H") top-left, & scroll arrows inside 1920x1080 window
const EXIT_BTN_IN_WIN_CX = 1845.5;
const EXIT_BTN_IN_WIN_CY = 77.5;
const EXIT_BTN_IN_WIN_SIZE = 114;
const HINT_BTN_IN_WIN_CX = WIN_W - EXIT_BTN_IN_WIN_CX; // 74.5
const HINT_BTN_IN_WIN_CY = EXIT_BTN_IN_WIN_CY; // 77.5
const HINT_BTN_IN_WIN_SIZE = 94;
const ARROW_LEFT_IN_WIN_CX = 80.5;
const ARROW_RIGHT_IN_WIN_CX = 1840;
const ARROW_IN_WIN_CY = 976;
const ARROW_IN_WIN_W = 72;
const ARROW_IN_WIN_H = 126;

// Normalized bas-relief & corridor opening inside 2560x1440 dungeon_puzzle_start / finish / corridor
const BG_RELIEF_NORM_CX = 0.5;
const BG_RELIEF_NORM_CY = 542 / 1080; // 0.5019
const SLAB_NORM_X0 = 488 / 1920;
const SLAB_NORM_Y0 = 308 / 1080;
const SLAB_NORM_W = 943 / 1920;
const SLAB_NORM_H = 468 / 1080;

// Unplaced piece brightness multiplier (+65% brightness for readability over dimmed backdrop)
const UNPLACED_BRIGHTNESS_MULT = 1.65;

const BOARD_CAVITY_TEX_KEY = 'dungeon_jp_board_cavities_v3';
const HINT_BTN_TEX_KEY = 'dungeon_jp_btn_hint_v1';
const pieceTexKey = (id: number): string => `dungeon_jp_piece_v3_${id}`;
const pieceBrightTexKey = (id: number): string => `dungeon_jp_piece_bright_v3_${id}`;

const COMIC_PANEL_KEYS = [
  'dungeon_comic_panel_1',
  'dungeon_comic_panel_2',
  'dungeon_comic_panel_3',
] as const;

// Normalized visual centers of each panel on the 1920x1080 comic sheet so zoom-in scales from each panel's own center
const COMIC_PANEL_CENTERS = [
  { ox: 0.2141, oy: 0.5 },
  { ox: 0.513, oy: 0.5 },
  { ox: 0.799, oy: 0.5 },
] as const;

type DungeonViewMode = 'overview' | 'assembling' | 'opening' | 'entering' | 'chamber' | 'comic';

interface JigsawEdges {
  top: number; // 0 = flat, +1 = tab outward, -1 = slot inward
  right: number;
  bottom: number;
  left: number;
}

interface TorchGlow {
  img: Phaser.GameObjects.Image;
  baseAlpha: number;
  baseScale: number;
  phase: number;
  speed: number;
}

interface FloatingMote {
  img: Phaser.GameObjects.Image;
  baseX: number;
  minY: number;
  maxY: number;
  speedY: number;
  swayAmp: number;
  phase: number;
  baseAlpha: number;
}

interface TrayItem {
  id: number;
  img: Phaser.GameObjects.Image;
  slotIndex: number;
}

interface LooseBoardPiece {
  id: number;
  /** Normalized coordinates (0..1) inside the inner stone board cavity */
  normX: number;
  normY: number;
  img?: Phaser.GameObjects.Image;
}

export interface DungeonTopHudMetrics {
  hudControlH: number;
  coinBarGap: number;
  backBtnX: number;
  hudRowY: number;
}

export interface DungeonControllerCallbacks {
  makeBackButton: (
    vw: number,
    vh: number,
    compact: boolean,
    onClick: () => void
  ) => Phaser.GameObjects.Container;
  computeTopHudMetrics: (vw: number, vh: number, compact: boolean) => DungeonTopHudMetrics;
  makeGlossyButton: (
    texKey: string,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ) => Phaser.GameObjects.Container;
  playSfx: (key: string, volume?: number) => void;
  onPuzzleDelta: (delta: number) => void;
  onPuzzleComplete: () => void;
  onDoorOpened: () => void;
  onSwordClaimed: () => void;
  onBackToTitle: () => void;
}

// Deterministic interlocking jigsaw tab map for 8x5 = 40 pieces
const PIECE_EDGES: JigsawEdges[] = (() => {
  const hSeams: number[][] = [];
  for (let r = 0; r < DUNGEON_PUZZLE_ROWS - 1; r++) {
    const row: number[] = [];
    for (let c = 0; c < DUNGEON_PUZZLE_COLS; c++) {
      const hash = ((r * 31 + c * 17 + 7) * 1103515245 + 12345) & 0x7fffffff;
      row.push(hash % 2 === 0 ? 1 : -1);
    }
    hSeams.push(row);
  }
  const vSeams: number[][] = [];
  for (let r = 0; r < DUNGEON_PUZZLE_ROWS; r++) {
    const row: number[] = [];
    for (let c = 0; c < DUNGEON_PUZZLE_COLS - 1; c++) {
      const hash = ((r * 23 + c * 41 + 13) * 1103515245 + 12345) & 0x7fffffff;
      row.push(hash % 2 === 0 ? 1 : -1);
    }
    vSeams.push(row);
  }

  const edges: JigsawEdges[] = [];
  for (let r = 0; r < DUNGEON_PUZZLE_ROWS; r++) {
    for (let c = 0; c < DUNGEON_PUZZLE_COLS; c++) {
      edges.push({
        top: r === 0 ? 0 : -hSeams[r - 1][c],
        right: c === DUNGEON_PUZZLE_COLS - 1 ? 0 : vSeams[r][c],
        bottom: r === DUNGEON_PUZZLE_ROWS - 1 ? 0 : hSeams[r][c],
        left: c === 0 ? 0 : -vSeams[r][c - 1],
      });
    }
  }
  return edges;
})();

function traceJigsawEdge(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  dir: number,
  tabDepth: number
): void {
  if (dir === 0) {
    ctx.lineTo(x1, y1);
    return;
  }
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = uy * dir;
  const ny = -ux * dir;

  const pt = (t: number, n: number): [number, number] => [
    x0 + dx * t + nx * n,
    y0 + dy * t + ny * n,
  ];

  const d = tabDepth;
  const [p1x, p1y] = pt(0.35, 0);
  const [c1x, c1y] = pt(0.42, 0);
  const [c2x, c2y] = pt(0.36, d * 0.45);
  const [p2x, p2y] = pt(0.36, d * 0.72);

  const [c3x, c3y] = pt(0.36, d * 1.12);
  const [c4x, c4y] = pt(0.64, d * 1.12);
  const [p3x, p3y] = pt(0.64, d * 0.72);

  const [c5x, c5y] = pt(0.64, d * 0.45);
  const [c6x, c6y] = pt(0.58, 0);
  const [p4x, p4y] = pt(0.65, 0);

  ctx.lineTo(p1x, p1y);
  ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2x, p2y);
  ctx.bezierCurveTo(c3x, c3y, c4x, c4y, p3x, p3y);
  ctx.bezierCurveTo(c5x, c5y, c6x, c6y, p4x, p4y);
  ctx.lineTo(x1, y1);
}

function tracePiecePath(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  w: number,
  h: number,
  edges: JigsawEdges,
  tabDepthH: number,
  tabDepthV: number
): void {
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  traceJigsawEdge(ctx, ox, oy, ox + w, oy, edges.top, tabDepthH);
  traceJigsawEdge(ctx, ox + w, oy, ox + w, oy + h, edges.right, tabDepthV);
  traceJigsawEdge(ctx, ox + w, oy + h, ox, oy + h, edges.bottom, tabDepthH);
  traceJigsawEdge(ctx, ox, oy + h, ox, oy, edges.left, tabDepthV);
  ctx.closePath();
}

export class DungeonController {
  private scene: Phaser.Scene;
  private parent: Phaser.GameObjects.Container;
  private callbacks: DungeonControllerCallbacks;

  private root?: Phaser.GameObjects.Container;
  private torchGlows: TorchGlow[] = [];
  private floatingMotes: FloatingMote[] = [];
  private animElapsed = 0;

  private hudState?: HudState;
  private vw = 1280;
  private vh = 720;

  // Current Dungeon view stage
  private viewMode: DungeonViewMode = 'overview';
  private comicPanelIndex = 0;
  private comicAutoTimer?: Phaser.Time.TimerEvent;
  private comicTransitioning = false;
  private chamberFadeInPending = false;
  private overviewFadeInPending = false;
  private activeMaskGfx: Phaser.GameObjects.Graphics[] = [];
  private activeMasks: Phaser.Display.Masks.GeometryMask[] = [];
  private activeTimers: Phaser.Time.TimerEvent[] = [];

  // Overview HUD refs (for live counter updates without rebuilding)
  private overviewPill?: {
    container: Phaser.GameObjects.Container;
    pillBg: Phaser.GameObjects.NineSlice;
    icon: Phaser.GameObjects.Image;
    iconBaseScale: number;
    countText: Phaser.GameObjects.Text;
    hitZone: Phaser.GameObjects.Zone;
    pillScale: number;
    pillRightX: number;
    pillCy: number;
  };
  private centerCounterText?: Phaser.GameObjects.Text;
  private centerActionBtn?: Phaser.GameObjects.Container;

  // Tap (+10) / Hold (-10) state for puzzle counter icon
  private iconCheat: { pointerId: number; heldTriggered: boolean } | null = null;
  private iconHoldTimer?: Phaser.Time.TimerEvent;
  private iconRepeatTimer?: Phaser.Time.TimerEvent;

  // Puzzle assembly mode state
  private completedTriggered = false;
  private placedSet = new Set<number>();
  private initialTrayOrder: number[] = [];
  private loosePieces = new Map<number, LooseBoardPiece>();
  private trayOrder: number[] = [];
  private trayScrollX = 0;
  private trayMaxScrollX = 0;

  // Puzzle assembly display refs
  private boardX = 0;
  private boardY = 0;
  private boardW = 0;
  private boardH = 0;
  private boardScale = 1;
  private boardLayer?: Phaser.GameObjects.Container;
  private looseBoardLayer?: Phaser.GameObjects.Container;
  private dragLayer?: Phaser.GameObjects.Container;
  private trayItemsContainer?: Phaser.GameObjects.Container;
  private trayItems: TrayItem[] = [];
  private trayLeftX = 0;
  private trayTopY = 0;
  private trayInnerW = 0;
  private trayH = 0;
  private traySlotStep = 100;
  private trayPieceScale = 0.5;
  private trayCenterY = 0;

  // Dragging state
  private dragging: {
    id: number;
    pointerId: number;
    img: Phaser.GameObjects.Image;
    source: 'tray' | 'board';
    grabOffsetX: number;
    grabOffsetY: number;
  } | null = null;
  private returningPieceIds = new Set<number>();
  private trayDragScroll: {
    pointerId: number;
    startX: number;
    startScrollX: number;
  } | null = null;

  private wheelListener?: (
    _pointer: Phaser.Input.Pointer,
    _objs: Phaser.GameObjects.GameObject[],
    deltaX: number,
    deltaY: number
  ) => void;
  private pointerMoveListener?: (pointer: Phaser.Input.Pointer) => void;
  private pointerUpListener?: (pointer: Phaser.Input.Pointer) => void;
  private gameOutListener?: () => void;
  private domCancelListener?: () => void;
  private keyDownListener?: (event: KeyboardEvent) => void;

  constructor(
    scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    callbacks: DungeonControllerCallbacks
  ) {
    this.scene = scene;
    this.parent = parent;
    this.callbacks = callbacks;
  }

  public isAssembling(): boolean {
    return this.viewMode === 'assembling';
  }

  public getPlacedCount(): number {
    return this.placedSet.size;
  }

  public getLooseCount(): number {
    return this.loosePieces.size;
  }

  public openAssemblyBoard(): void {
    if (!this.hudState || this.hudState.dungeonPuzzleCompleted) return;
    if (this.viewMode === 'assembling') return;
    this.viewMode = 'assembling';
    this.completedTriggered = false;
    if (this.initialTrayOrder.length === 0 && this.placedSet.size === 0 && this.loosePieces.size === 0) {
      this.resetPuzzleBoardState();
    }
    this.render(this.hudState, this.vw, this.vh);
  }

  public closeAssemblyBoard(): void {
    if (this.viewMode !== 'assembling') return;
    this.viewMode = 'overview';
    if (this.hudState) {
      this.render(this.hudState, this.vw, this.vh);
    }
  }

  public debugSetStage(stage: string): void {
    if (!this.hudState) return;
    this.completedTriggered = false;
    this.chamberFadeInPending = false;
    this.overviewFadeInPending = false;
    if (stage === 'assembling') {
      this.viewMode = 'assembling';
      if (this.initialTrayOrder.length === 0 && this.placedSet.size === 0 && this.loosePieces.size === 0) {
        this.resetPuzzleBoardState();
      }
    } else if (stage === 'chamber') {
      this.viewMode = 'chamber';
    } else if (stage === 'comic' || stage === 'comic1') {
      this.viewMode = 'comic';
      this.comicPanelIndex = 0;
    } else if (stage === 'comic2') {
      this.viewMode = 'comic';
      this.comicPanelIndex = 1;
    } else if (stage === 'comic3') {
      this.viewMode = 'comic';
      this.comicPanelIndex = 2;
    } else {
      this.viewMode = 'overview';
    }
    this.render(this.hudState, this.vw, this.vh);
  }

  private syncTrayOrderFromInitial(): void {
    this.trayOrder = this.initialTrayOrder.filter(
      (id) => !this.placedSet.has(id) && !this.loosePieces.has(id)
    );
  }

  private resetPuzzleBoardState(): void {
    this.placedSet.clear();
    this.loosePieces.clear();
    this.returningPieceIds.clear();
    this.initialTrayOrder = Array.from({ length: DUNGEON_PUZZLE_TOTAL }, (_, i) => i);
    for (let i = this.initialTrayOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = this.initialTrayOrder[i];
      this.initialTrayOrder[i] = this.initialTrayOrder[j];
      this.initialTrayOrder[j] = tmp;
    }
    this.syncTrayOrderFromInitial();
    this.trayScrollX = 0;
  }

  public syncState(hudState: HudState): boolean {
    const prevCompleted = this.hudState?.dungeonPuzzleCompleted ?? false;
    const prevDoorOpened = this.hudState?.dungeonDoorOpened ?? false;
    const prevSwordClaimed = this.hudState?.dungeonSwordClaimed ?? false;
    const prevLang = this.hudState?.language;
    const prevCount = this.hudState?.dungeonPuzzles ?? 0;
    this.hudState = hudState;

    if (hudState.dungeonPuzzleCompleted && !prevCompleted) {
      this.viewMode = 'overview';
      this.resetPuzzleBoardState();
      return false;
    }
    if (!hudState.dungeonPuzzleCompleted && prevCompleted) {
      this.viewMode = 'overview';
      this.resetPuzzleBoardState();
      return false;
    }
    if (
      (hudState.dungeonDoorOpened !== prevDoorOpened ||
        hudState.dungeonSwordClaimed !== prevSwordClaimed) &&
      this.viewMode === 'overview'
    ) {
      return false;
    }
    if (prevLang && prevLang !== hudState.language) {
      return false;
    }
    if (this.viewMode !== 'overview') {
      return true;
    }
    const wasReady = prevCount >= DUNGEON_PUZZLE_TOTAL;
    const isReady = hudState.dungeonPuzzles >= DUNGEON_PUZZLE_TOTAL;
    if (wasReady !== isReady) {
      return false;
    }
    this.updateOverviewCounters(hudState.dungeonPuzzles);
    return true;
  }

  private clearActiveTimers(): void {
    if (this.comicAutoTimer) {
      this.comicAutoTimer.remove(false);
      this.comicAutoTimer = undefined;
    }
    for (const timer of this.activeTimers) {
      timer.remove(false);
    }
    this.activeTimers = [];
  }

  public destroy(): void {
    this.cancelIconCheat();
    this.clearActiveTimers();
    this.detachGlobalInput();
    this.dragging = null;
    this.returningPieceIds.clear();
    this.trayDragScroll = null;
    this.torchGlows = [];
    this.floatingMotes = [];
    this.overviewPill = undefined;
    this.centerCounterText = undefined;
    this.centerActionBtn = undefined;
    this.boardLayer = undefined;
    this.looseBoardLayer = undefined;
    for (const lp of this.loosePieces.values()) {
      lp.img = undefined;
    }
    this.dragLayer = undefined;
    this.trayItemsContainer = undefined;
    this.trayItems = [];
    this.comicTransitioning = false;
    for (const m of this.activeMasks) {
      m.destroy();
    }
    this.activeMasks = [];
    for (const g of this.activeMaskGfx) {
      if (g.active) g.destroy();
    }
    this.activeMaskGfx = [];
    if (this.root?.active) {
      this.root.destroy(true);
    }
    this.root = undefined;
  }

  public resetSessionOnExit(): void {
    this.viewMode = 'overview';
    this.completedTriggered = false;
    this.chamberFadeInPending = false;
    this.overviewFadeInPending = false;
    this.comicPanelIndex = 0;
    this.destroy();
  }

  public update(dt: number): void {
    this.animElapsed += dt;
    const t = this.animElapsed;

    for (const g of this.torchGlows) {
      if (!g.img.active) continue;
      const flicker =
        0.5 + 0.32 * Math.sin(t * g.speed + g.phase) + 0.18 * Math.sin(t * g.speed * 1.9 + g.phase * 1.4);
      g.img.setAlpha(g.baseAlpha * (0.72 + flicker * 0.45));
      g.img.setScale(g.baseScale * (0.92 + flicker * 0.16));
    }

    for (const m of this.floatingMotes) {
      if (!m.img.active) continue;
      let ny = m.img.y - m.speedY * dt;
      if (ny < m.minY) {
        ny = m.maxY;
      }
      const nx = m.baseX + Math.sin(t * 1.6 + m.phase) * m.swayAmp;
      const progress = (m.maxY - ny) / Math.max(1, m.maxY - m.minY);
      const env = Math.sin(progress * Math.PI);
      m.img.setPosition(nx, ny).setAlpha(m.baseAlpha * env);
    }

    if (
      this.centerActionBtn?.active &&
      (this.viewMode === 'overview' || this.viewMode === 'chamber')
    ) {
      const hovered = Boolean(this.centerActionBtn.getData('hovered'));
      const pressed = Boolean(this.centerActionBtn.getData('pressed'));
      if (!hovered && !pressed && !this.scene.tweens.isTweening(this.centerActionBtn)) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.1);
        this.centerActionBtn.setScale(0.99 + pulse * 0.045);
      }
    }
  }

  public render(hudState: HudState, vw: number, vh: number): void {
    this.hudState = hudState;
    this.vw = vw;
    this.vh = vh;
    this.destroy();

    if (hudState.dungeonPuzzleCompleted && this.viewMode === 'assembling') {
      this.viewMode = 'overview';
    }

    this.root = this.scene.add.container(0, 0);
    this.parent.add(this.root);

    switch (this.viewMode) {
      case 'assembling':
        this.renderPuzzleAssembly(hudState, vw, vh);
        break;
      case 'opening':
        this.renderDoorOpening(hudState, vw, vh);
        break;
      case 'entering':
        this.renderEnterTransition(hudState, vw, vh);
        break;
      case 'chamber':
        this.renderSwordChamber(hudState, vw, vh);
        break;
      case 'comic':
        this.renderComicViewer(hudState, vw, vh);
        break;
      case 'overview':
      default:
        this.renderOverview(hudState, vw, vh);
        break;
    }

    this.attachGlobalInput();
  }

  // =========================================================================
  // SHARED LAYOUT & STONE PILL UI HELPERS
  // =========================================================================

  private computeCoverLayout(
    vw: number,
    vh: number,
    imgW: number,
    imgH: number
  ): {
    bgX: number;
    bgY: number;
    bgScale: number;
    dispW: number;
    dispH: number;
    reliefCx: number;
    reliefCy: number;
  } {
    const safeImgW = Math.max(1, imgW);
    const safeImgH = Math.max(1, imgH);
    const bgScale = computeSafeZoneCoverScale(vw, vh, safeImgW, safeImgH);
    const dispW = safeImgW * bgScale;
    const dispH = safeImgH * bgScale;
    const bgX = vw * 0.5;
    const bgY = vh * 0.5;
    const reliefCx = bgX + (BG_RELIEF_NORM_CX - 0.5) * dispW;
    const reliefCy = bgY + (BG_RELIEF_NORM_CY - 0.5) * dispH;
    return { bgX, bgY, bgScale, dispW, dispH, reliefCx, reliefCy };
  }

  private computeModalLayout(vw: number, vh: number): {
    modalCx: number;
    modalCy: number;
    winScale: number;
    winDispW: number;
    winDispH: number;
    winLeft: number;
    winTop: number;
  } {
    const insets = getViewportSafeInsets();
    const availW = Math.max(1, vw - insets.left - insets.right);
    const availH = Math.max(1, vh - insets.top - insets.bottom);
    const modalCx = insets.left + availW * 0.5;
    const modalCy = insets.top + availH * 0.5;
    const winScale = Math.min(availW / WIN_W, availH / WIN_H);
    const winDispW = WIN_W * winScale;
    const winDispH = WIN_H * winScale;
    const winLeft = modalCx - winDispW * 0.5;
    const winTop = modalCy - winDispH * 0.5;
    return { modalCx, modalCy, winScale, winDispW, winDispH, winLeft, winTop };
  }

  /**
   * Builds the dark stone stadium pill matching Puzzle_win_example_01..05.jpg.
   * When `onClick` is provided, behaves as an interactive button with hover/press feedback.
   */
  private makeStonePill(
    x: number,
    y: number,
    label: string,
    compact: boolean,
    opts?: {
      showPuzzleIcon?: boolean;
      onClick?: () => void;
    }
  ): { container: Phaser.GameObjects.Container; text: Phaser.GameObjects.Text } {
    const fontSize = compact ? 24 : 32;
    const pillH = compact ? 58 : 74;
    const iconSize = compact ? 32 : 42;
    const padX = compact ? 34 : 48;

    const text = this.scene.add
      .text(0, 0, label, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${fontSize}px`,
        color: '#fffdf7',
        stroke: '#16100b',
        strokeThickness: 4,
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 0.5);

    const iconGap = opts?.showPuzzleIcon ? (compact ? 12 : 16) : 0;
    const contentW = text.width + (opts?.showPuzzleIcon ? iconSize + iconGap : 0);
    const minW = compact ? 186 : 244;
    const pillW = Math.max(minW, Math.ceil(contentW + padX * 2));
    const rad = pillH * 0.5;

    const container = this.scene.add.container(x, y);
    const bgGfx = this.scene.add.graphics();

    const drawPill = (hovered: boolean): void => {
      bgGfx.clear();
      // Soft drop shadow
      bgGfx.fillStyle(0x000000, 0.52);
      bgGfx.fillRoundedRect(-pillW * 0.5, -pillH * 0.5 + 4, pillW, pillH, rad);
      // Outer dark rim
      bgGfx.fillStyle(0x130e0b, 0.94);
      bgGfx.fillRoundedRect(-pillW * 0.5 - 2, -pillH * 0.5 - 2, pillW + 4, pillH + 4, rad + 2);
      // Warm charcoal stone body
      bgGfx.fillStyle(hovered ? 0x2c231c : 0x221b16, 0.92);
      bgGfx.fillRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, rad);
      // Subtle top inner sheen
      bgGfx.fillStyle(0xffffff, hovered ? 0.09 : 0.05);
      bgGfx.fillRoundedRect(
        -pillW * 0.5 + 8,
        -pillH * 0.5 + 4,
        pillW - 16,
        pillH * 0.42,
        rad * 0.7
      );
      // Pale warm-stone / golden border matching the mockups
      bgGfx.lineStyle(compact ? 3 : 3.5, hovered ? 0xffe082 : 0xb2a082, hovered ? 0.96 : 0.84);
      bgGfx.strokeRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, rad);
    };
    drawPill(false);
    container.add(bgGfx);

    if (opts?.showPuzzleIcon && this.scene.textures.exists('dungeon_puzzle_icon')) {
      const iconX = -contentW * 0.5 + iconSize * 0.5;
      const textX = iconX + iconSize * 0.5 + iconGap + text.width * 0.5;
      const icon = this.scene.add
        .image(iconX, 0, 'dungeon_puzzle_icon')
        .setDisplaySize(iconSize, iconSize);
      text.setPosition(textX, 0);
      container.add([icon, text]);
    } else {
      text.setPosition(0, 0);
      container.add(text);
    }

    if (opts?.onClick) {
      const onClick = opts.onClick;
      container.setSize(Math.max(44, pillW), Math.max(44, pillH));
      container.setInteractive({ useHandCursor: true });
      container.setData('hovered', false);
      container.setData('pressed', false);

      container.on('pointerover', () => {
        container.setData('hovered', true);
        drawPill(true);
        this.scene.tweens.killTweensOf(container);
        this.scene.tweens.add({
          targets: container,
          scaleX: 1.06,
          scaleY: 1.06,
          duration: 100,
          ease: 'Quad.easeOut',
        });
      });
      container.on('pointerdown', () => {
        container.setData('pressed', true);
        drawPill(true);
        this.scene.tweens.killTweensOf(container);
        this.scene.tweens.add({
          targets: container,
          scaleX: 0.94,
          scaleY: 0.94,
          duration: 65,
          ease: 'Quad.easeOut',
        });
      });
      container.on('pointerup', () => {
        const wasPressed = Boolean(container.getData('pressed'));
        container.setData('pressed', false);
        this.scene.tweens.killTweensOf(container);
        this.scene.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          duration: 100,
          ease: 'Back.easeOut',
        });
        if (wasPressed) {
          onClick();
        }
      });
      container.on('pointerout', () => {
        container.setData('hovered', false);
        container.setData('pressed', false);
        drawPill(false);
        this.scene.tweens.killTweensOf(container);
        this.scene.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          duration: 100,
          ease: 'Quad.easeOut',
        });
      });
    }

    return { container, text };
  }

  private addCaveTorchGlows(
    root: Phaser.GameObjects.Container,
    cx: number,
    cy: number,
    dispW: number,
    dispH: number
  ): void {
    if (!this.scene.textures.exists('checkpoint_glow')) return;
    const normScale = dispW / 1920;
    const spots = [
      { nx: 0.195, ny: 0.398, r: 145, alpha: 0.36 },
      { nx: 0.805, ny: 0.398, r: 145, alpha: 0.36 },
    ];
    this.spawnTorchGlows(root, cx, cy, dispW, dispH, normScale, spots);
  }

  private addChamberTorchGlows(
    root: Phaser.GameObjects.Container,
    cx: number,
    cy: number,
    dispW: number,
    dispH: number
  ): void {
    if (!this.scene.textures.exists('checkpoint_glow')) return;
    const normScale = dispW / 1920;
    const spots = [
      { nx: 0.039, ny: 0.316, r: 135, alpha: 0.36 },
      { nx: 0.234, ny: 0.361, r: 112, alpha: 0.32 },
      { nx: 0.769, ny: 0.361, r: 112, alpha: 0.32 },
      { nx: 0.956, ny: 0.316, r: 135, alpha: 0.36 },
    ];
    this.spawnTorchGlows(root, cx, cy, dispW, dispH, normScale, spots);
  }

  private spawnTorchGlows(
    root: Phaser.GameObjects.Container,
    cx: number,
    cy: number,
    dispW: number,
    dispH: number,
    normScale: number,
    spots: { nx: number; ny: number; r: number; alpha: number }[]
  ): void {
    spots.forEach((spot, i) => {
      const gx = cx + (spot.nx - 0.5) * dispW;
      const gy = cy + (spot.ny - 0.5) * dispH;
      const baseScale = (spot.r * normScale) / 140;
      const glow = this.scene.add
        .image(gx, gy, 'checkpoint_glow')
        .setTint(0xffaa3b)
        .setAlpha(spot.alpha)
        .setScale(baseScale)
        .setBlendMode(Phaser.BlendModes.ADD);
      root.add(glow);
      this.torchGlows.push({
        img: glow,
        baseAlpha: spot.alpha,
        baseScale,
        phase: i * 1.85,
        speed: 3.3 + (i % 2) * 0.65,
      });
    });
  }

  // =========================================================================
  // STAGES 1, 2, 4, 5: OVERVIEW SCENE
  // =========================================================================

  private renderOverview(hudState: HudState, vw: number, vh: number): void {
    const root = this.root!;
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;
    const t = getTranslations(hudState.language);

    root.add(this.scene.add.rectangle(cx, cy, vw, vh, 0x0d0b0a, 1));

    const bgKey = hudState.dungeonSwordClaimed
      ? this.scene.textures.exists('dungeon_puzzle_closed')
        ? 'dungeon_puzzle_closed'
        : 'dungeon_puzzle_finish'
      : !hudState.dungeonPuzzleCompleted
        ? 'dungeon_puzzle_start'
        : hudState.dungeonDoorOpened
          ? 'dungeon_corridor'
          : 'dungeon_puzzle_finish';

    let reliefCx = cx;
    let reliefCy = cy;
    if (this.scene.textures.exists(bgKey)) {
      const bgImg = this.scene.add.image(cx, cy, bgKey).setOrigin(0.5, 0.5);
      const layout = this.computeCoverLayout(vw, vh, bgImg.width || 1920, bgImg.height || 1080);
      bgImg.setPosition(layout.bgX, layout.bgY).setScale(layout.bgScale);
      root.add(bgImg);
      this.addCaveTorchGlows(root, layout.bgX, layout.bgY, layout.dispW, layout.dispH);
      reliefCx = layout.reliefCx;
      reliefCy = layout.reliefCy;
    }

    // Top-right HUD: Back button (+ Puzzle Counter Pill while collecting)
    const metrics = this.callbacks.computeTopHudMetrics(vw, vh, compact);
    const backBtn = this.callbacks.makeBackButton(vw, vh, compact, () => {
      this.callbacks.playSfx('sfx_click', 0.5);
      this.callbacks.onBackToTitle();
    });
    root.add(backBtn);

    if (!hudState.dungeonPuzzleCompleted && !hudState.dungeonSwordClaimed) {
      this.buildOverviewPuzzlePill(root, metrics, hudState.dungeonPuzzles);
    }

    const centerX = Phaser.Math.Clamp(reliefCx, vw * 0.25, vw * 0.75);
    const centerY = Phaser.Math.Clamp(reliefCy, vh * 0.32, vh * 0.65);

    if (hudState.dungeonSwordClaimed) {
      // Final completed state: closed bas-relief cave with NO center button — only top-right exit
    } else if (!hudState.dungeonPuzzleCompleted) {
      const ready = hudState.dungeonPuzzles >= DUNGEON_PUZZLE_TOTAL;
      if (!ready) {
        // Stage 1: Broken bas-relief with 0/40 counter pill in center
        const { container, text } = this.makeStonePill(
          centerX,
          centerY,
          `${hudState.dungeonPuzzles}/${DUNGEON_PUZZLE_TOTAL}`,
          compact,
          { showPuzzleIcon: true }
        );
        this.centerCounterText = text;
        root.add(container);
      } else {
        // Stage 2: 40/40 collected -> "Собрать" / "Assemble" button in center
        const { container } = this.makeStonePill(centerX, centerY, t.dungeonAssemble, compact, {
          onClick: () => {
            this.callbacks.playSfx('sfx_click', 0.55);
            this.openAssemblyBoard();
          },
        });
        this.centerActionBtn = container;
        root.add(container);
      }
    } else if (!hudState.dungeonDoorOpened) {
      // Stage 4: Completed bas-relief with "Открыть" / "Open" button in center
      const { container } = this.makeStonePill(centerX, centerY, t.dungeonOpen, compact, {
        onClick: () => {
          this.callbacks.playSfx('sfx_click', 0.55);
          this.startOpenDoorAnimation();
        },
      });
      this.centerActionBtn = container;
      root.add(container);
    } else {
      // Stage 5: Open corridor with "Войти" / "Enter" button in center
      const { container } = this.makeStonePill(centerX, centerY, t.dungeonEnter, compact, {
        onClick: () => {
          this.callbacks.playSfx('sfx_click', 0.55);
          this.startEnterChamberTransition();
        },
      });
      this.centerActionBtn = container;
      root.add(container);
    }

    if (this.overviewFadeInPending) {
      this.overviewFadeInPending = false;
      const blackCurtain = this.scene.add.rectangle(cx, cy, vw, vh, 0x000000, 1).setOrigin(0.5, 0.5);
      root.add(blackCurtain);
      this.scene.tweens.add({
        targets: blackCurtain,
        alpha: 0,
        duration: 460,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (blackCurtain.active) blackCurtain.destroy();
        },
      });
    }
  }

  // =========================================================================
  // STAGE 4 -> STAGE 5: BAS-RELIEF SLIDING UPWARD ANIMATION
  // =========================================================================

  private startOpenDoorAnimation(): void {
    if (!this.hudState || this.viewMode === 'opening') return;
    this.viewMode = 'opening';
    this.render(this.hudState, this.vw, this.vh);
  }

  private renderDoorOpening(hudState: HudState, vw: number, vh: number): void {
    const root = this.root!;
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;

    root.add(this.scene.add.rectangle(cx, cy, vw, vh, 0x0d0b0a, 1));

    // Container for subtle heavy stone rumble shake
    const worldBox = this.scene.add.container(0, 0);
    root.add(worldBox);

    const corridorImg = this.scene.add.image(cx, cy, 'dungeon_corridor').setOrigin(0.5, 0.5);
    const layout = this.computeCoverLayout(vw, vh, corridorImg.width || 1920, corridorImg.height || 1080);
    corridorImg.setPosition(layout.bgX, layout.bgY).setScale(layout.bgScale);
    worldBox.add(corridorImg);

    // Mask region corresponding to the exact inner opening below the carved stone lintel
    const leftEdge = layout.bgX - layout.dispW * 0.5;
    const topEdge = layout.bgY - layout.dispH * 0.5;
    const maskX = leftEdge + SLAB_NORM_X0 * layout.dispW;
    const maskY = topEdge + SLAB_NORM_Y0 * layout.dispH;
    const maskW = SLAB_NORM_W * layout.dispW;
    const maskH = SLAB_NORM_H * layout.dispH;

    const maskGfx = this.scene.make.graphics({ x: 0, y: 0 }, false);
    maskGfx.fillStyle(0xffffff, 1);
    maskGfx.fillRect(maskX, maskY, maskW, maskH);
    const geomMask = maskGfx.createGeometryMask();
    this.activeMaskGfx.push(maskGfx);
    this.activeMasks.push(geomMask);

    // Sliding bas-relief slab (dungeon_puzzle_finish masked to the corridor opening)
    const slabImg = this.scene.add
      .image(layout.bgX, layout.bgY, 'dungeon_puzzle_finish')
      .setOrigin(0.5, 0.5)
      .setScale(layout.bgScale);
    slabImg.setMask(geomMask);
    worldBox.add(slabImg);

    this.addCaveTorchGlows(worldBox, layout.bgX, layout.bgY, layout.dispW, layout.dispH);

    // Top-right back button remains visible
    const backBtn = this.callbacks.makeBackButton(vw, vh, compact, () => {
      this.callbacks.playSfx('sfx_click', 0.5);
      this.callbacks.onBackToTitle();
    });
    root.add(backBtn);

    // Stone grinding SFX + dust puffs along bottom seam
    this.callbacks.playSfx('sfx_door', 0.8);
    this.spawnStoneDustBurst(worldBox, maskX, maskY + maskH, maskW);

    // Subtle stone rumble vibration during the slide
    const slideDuration = 1350;
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: slideDuration,
      ease: 'Linear',
      onUpdate: (tw) => {
        if (!worldBox.active) return;
        const p = tw.getValue() ?? 0;
        const env = Math.sin(p * Math.PI);
        const amp = (compact ? 2.4 : 3.6) * env;
        worldBox.setPosition(
          Math.sin(p * 62) * amp,
          Math.cos(p * 54) * amp * 0.7
        );
      },
      onComplete: () => {
        if (worldBox.active) worldBox.setPosition(0, 0);
      },
    });

    // Smoothly slide the bas-relief upward behind the top stone lintel
    this.scene.tweens.add({
      targets: slabImg,
      y: layout.bgY - maskH - 8,
      duration: slideDuration,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        if (!this.root?.active || this.viewMode !== 'opening') return;
        this.callbacks.playSfx('sfx_rock_warn', 0.45);
        this.viewMode = 'overview';
        if (this.hudState) {
          this.hudState = { ...this.hudState, dungeonDoorOpened: true };
        }
        this.callbacks.onDoorOpened();
        if (this.hudState) {
          this.render(this.hudState, this.vw, this.vh);
          // Pop-in animation on the newly revealed "Войти" / "Enter" button
          if (this.centerActionBtn?.active) {
            this.centerActionBtn.setScale(0.75).setAlpha(0);
            this.scene.tweens.add({
              targets: this.centerActionBtn,
              scaleX: 1,
              scaleY: 1,
              alpha: 1,
              duration: 320,
              ease: 'Back.easeOut',
            });
          }
        }
      },
    });
  }

  private spawnStoneDustBurst(
    container: Phaser.GameObjects.Container,
    leftX: number,
    bottomY: number,
    width: number
  ): void {
    const texKey = this.scene.textures.exists('dust_px') ? 'dust_px' : 'sparkle_px';
    if (!this.scene.textures.exists(texKey)) return;

    const emitWave = (delayMs: number) => {
      const timer = this.scene.time.delayedCall(delayMs, () => {
        if (!container.active) return;
        for (let i = 0; i < 14; i++) {
          const px = leftX + Math.random() * width;
          const py = bottomY + Phaser.Math.FloatBetween(-6, 8);
          const puff = this.scene.add
            .image(px, py, texKey)
            .setTint(0xc7bca6)
            .setAlpha(Phaser.Math.FloatBetween(0.32, 0.62))
            .setScale(Phaser.Math.FloatBetween(1.1, 2.5));
          container.add(puff);
          this.scene.tweens.add({
            targets: puff,
            x: px + Phaser.Math.FloatBetween(-28, 28),
            y: py + Phaser.Math.FloatBetween(-42, 16),
            alpha: 0,
            scaleX: puff.scaleX * 1.8,
            scaleY: puff.scaleY * 1.8,
            duration: Phaser.Math.Between(520, 920),
            ease: 'Quad.easeOut',
            onComplete: () => {
              if (puff.active) puff.destroy();
            },
          });
        }
      });
      this.activeTimers.push(timer);
    };

    emitWave(0);
    emitWave(280);
    emitWave(620);
  }

  // =========================================================================
  // STAGE 5 -> STAGE 6: ZOOM INTO CORRIDOR + FADE TO BLACK
  // =========================================================================

  private startEnterChamberTransition(): void {
    if (!this.hudState || this.viewMode === 'entering') return;
    this.viewMode = 'entering';
    this.render(this.hudState, this.vw, this.vh);
  }

  private renderEnterTransition(_hudState: HudState, vw: number, vh: number): void {
    const root = this.root!;
    const cx = vw * 0.5;
    const cy = vh * 0.5;

    root.add(this.scene.add.rectangle(cx, cy, vw, vh, 0x000000, 1));

    const corridorImg = this.scene.add.image(0, 0, 'dungeon_corridor').setOrigin(0.5, 0.5);
    const layout = this.computeCoverLayout(vw, vh, corridorImg.width || 1920, corridorImg.height || 1080);

    // Pivot container at the dark corridor center so scaling zooms straight down the passage
    const zoomContainer = this.scene.add.container(layout.reliefCx, layout.reliefCy);
    corridorImg
      .setPosition(layout.bgX - layout.reliefCx, layout.bgY - layout.reliefCy)
      .setScale(layout.bgScale);
    zoomContainer.add(corridorImg);
    this.addCaveTorchGlows(
      zoomContainer,
      layout.bgX - layout.reliefCx,
      layout.bgY - layout.reliefCy,
      layout.dispW,
      layout.dispH
    );
    root.add(zoomContainer);

    const blackFade = this.scene.add.rectangle(cx, cy, vw, vh, 0x000000, 0).setOrigin(0.5, 0.5);
    root.add(blackFade);

    this.scene.tweens.add({
      targets: zoomContainer,
      scaleX: 1.95,
      scaleY: 1.95,
      duration: 760,
      ease: 'Cubic.easeIn',
    });

    this.scene.tweens.add({
      targets: blackFade,
      alpha: 1,
      duration: 680,
      delay: 80,
      ease: 'Quad.easeIn',
      onComplete: () => {
        if (!this.root?.active || this.viewMode !== 'entering') return;
        this.viewMode = 'chamber';
        this.chamberFadeInPending = true;
        if (this.hudState) {
          this.render(this.hudState, this.vw, this.vh);
        }
      },
    });
  }

  // =========================================================================
  // STAGE 6: INNER SWORD CHAMBER
  // =========================================================================

  private renderSwordChamber(hudState: HudState, vw: number, vh: number): void {
    const root = this.root!;
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;
    const t = getTranslations(hudState.language);

    root.add(this.scene.add.rectangle(cx, cy, vw, vh, 0x09080b, 1));

    let dispW = vw;
    let dispH = vh;
    let bgX = cx;
    let bgY = cy;
    if (this.scene.textures.exists('dungeon_chamber')) {
      const bgImg = this.scene.add.image(cx, cy, 'dungeon_chamber').setOrigin(0.5, 0.5);
      const layout = this.computeCoverLayout(vw, vh, bgImg.width || 1920, bgImg.height || 1080);
      bgX = layout.bgX;
      bgY = layout.bgY;
      dispW = layout.dispW;
      dispH = layout.dispH;
      bgImg.setPosition(bgX, bgY).setScale(layout.bgScale);
      root.add(bgImg);
      this.addChamberTorchGlows(root, bgX, bgY, dispW, dispH);
    }

    // Subtle magical floating light motes drifting up the blue light beam behind the sword
    this.addChamberLightMotes(root, bgX, bgY, dispW, dispH);

    // Top-right Back button returns to the corridor (Stage 5)
    const backBtn = this.callbacks.makeBackButton(vw, vh, compact, () => {
      this.callbacks.playSfx('sfx_click', 0.5);
      this.viewMode = 'overview';
      if (this.hudState) {
        this.render(this.hudState, this.vw, this.vh);
      }
    });
    root.add(backBtn);

    // "Забрать" / "Claim" pill button centered on the stone pedestal (matching Puzzle_win_example_05.jpg)
    const btnX = Phaser.Math.Clamp(bgX, vw * 0.25, vw * 0.75);
    const btnY = Phaser.Math.Clamp(bgY + (0.77 - 0.5) * dispH, vh * 0.58, vh - (compact ? 48 : 66));
    const { container: claimBtn } = this.makeStonePill(btnX, btnY, t.dungeonClaim, compact, {
      onClick: () => {
        this.callbacks.playSfx('sfx_key', 0.65);
        this.startComicSequence();
      },
    });
    this.centerActionBtn = claimBtn;
    root.add(claimBtn);

    if (this.chamberFadeInPending) {
      this.chamberFadeInPending = false;
      const blackCurtain = this.scene.add.rectangle(cx, cy, vw, vh, 0x000000, 1).setOrigin(0.5, 0.5);
      root.add(blackCurtain);
      this.scene.tweens.add({
        targets: blackCurtain,
        alpha: 0,
        duration: 560,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (blackCurtain.active) blackCurtain.destroy();
        },
      });
    }
  }

  private addChamberLightMotes(
    root: Phaser.GameObjects.Container,
    cx: number,
    cy: number,
    dispW: number,
    dispH: number
  ): void {
    const texKey = this.scene.textures.exists('sparkle_px') ? 'sparkle_px' : 'magic_star_4pt';
    if (!this.scene.textures.exists(texKey)) return;
    const beamHalfW = dispW * 0.11;
    const minY = cy - dispH * 0.45;
    const maxY = cy + dispH * 0.08;
    for (let i = 0; i < 16; i++) {
      const baseX = cx + Phaser.Math.FloatBetween(-beamHalfW, beamHalfW);
      const startY = Phaser.Math.FloatBetween(minY, maxY);
      const baseAlpha = Phaser.Math.FloatBetween(0.25, 0.65);
      const img = this.scene.add
        .image(baseX, startY, texKey)
        .setTint(0xbbe6ff)
        .setScale(Phaser.Math.FloatBetween(0.18, 0.42))
        .setAlpha(baseAlpha)
        .setBlendMode(Phaser.BlendModes.ADD);
      root.add(img);
      this.floatingMotes.push({
        img,
        baseX,
        minY,
        maxY,
        speedY: Phaser.Math.FloatBetween(18, 42),
        swayAmp: Phaser.Math.FloatBetween(6, 18),
        phase: Math.random() * Math.PI * 2,
        baseAlpha,
      });
    }
  }

  // =========================================================================
  // STAGE 7: 3-PANEL COMIC PLAYBACK (LEFT-TO-RIGHT SEQUENTIAL REVEAL)
  // =========================================================================

  private startComicSequence(): void {
    if (!this.hudState) return;
    this.viewMode = 'comic';
    this.comicPanelIndex = 0;
    this.comicTransitioning = false;
    this.render(this.hudState, this.vw, this.vh);
  }

  private renderComicViewer(hudState: HudState, vw: number, vh: number): void {
    const root = this.root!;
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;
    const t = getTranslations(hudState.language);
    const insets = getViewportSafeInsets();

    // Deep cinema backdrop
    const backdrop = this.scene.add
      .rectangle(cx, cy, vw, vh, 0x09080c, 1)
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true });
    root.add(backdrop);

    // Subtle radial spotlight behind the comic sheet
    if (this.scene.textures.exists('checkpoint_glow')) {
      const spot = this.scene.add
        .image(cx, cy - vh * 0.02, 'checkpoint_glow')
        .setTint(0x5a4c3b)
        .setAlpha(0.24)
        .setScale(Math.max(vw, vh) / 240)
        .setBlendMode(Phaser.BlendModes.ADD);
      root.add(spot);
    }

    // Fit 16:9 comic page inside safe viewport above the bottom indicator strip
    const bottomY = vh - insets.bottom - (compact ? 20 : 28);
    const dotsY = bottomY - (compact ? 22 : 28);
    const topPad = insets.top + (compact ? 14 : 24);
    const bottomReserved = vh - dotsY + (compact ? 18 : 24);
    const availW = Math.max(220, vw - insets.left - insets.right - (compact ? 24 : 64));
    const availH = Math.max(160, vh - topPad - bottomReserved);

    const sampleTex = this.scene.textures.exists(COMIC_PANEL_KEYS[0])
      ? this.scene.textures.get(COMIC_PANEL_KEYS[0]).getSourceImage()
      : null;
    const nativeW = sampleTex && 'width' in sampleTex && sampleTex.width > 0 ? sampleTex.width : 1920;
    const nativeH = sampleTex && 'height' in sampleTex && sampleTex.height > 0 ? sampleTex.height : 1080;

    const pageScale = Math.min(availW / nativeW, availH / nativeH);
    const pageW = nativeW * pageScale;
    const pageH = nativeH * pageScale;
    const pageCx = insets.left + (vw - insets.left - insets.right) * 0.5;
    const pageCy = topPad + availH * 0.5;

    const pageContainer = this.scene.add.container(pageCx, pageCy);
    root.add(pageContainer);

    // Crisp white comic page backdrop with soft drop shadow (matches puzzle_comix.jpeg)
    const pageGfx = this.scene.add.graphics();
    const cornerR = compact ? 6 : 10;
    pageGfx.fillStyle(0x000000, 0.55);
    pageGfx.fillRoundedRect(-pageW * 0.5 + 4, -pageH * 0.5 + 8, pageW, pageH, cornerR);
    pageGfx.fillStyle(0xffffff, 1);
    pageGfx.fillRoundedRect(-pageW * 0.5, -pageH * 0.5, pageW, pageH, cornerR);
    pageContainer.add(pageGfx);

    // Pre-create all 3 full-canvas transparent panel layers aligned identically on the comic page,
    // each pivoted on its own visual panel center so zoom-in scales cleanly in place
    const panelRestPos = COMIC_PANEL_CENTERS.map(({ ox, oy }) => ({
      x: (ox - 0.5) * pageW,
      y: (oy - 0.5) * pageH,
      ox,
      oy,
    }));
    const panelImages: (Phaser.GameObjects.Image | undefined)[] = COMIC_PANEL_KEYS.map((texKey, i) => {
      if (!this.scene.textures.exists(texKey)) return undefined;
      const pivot = panelRestPos[i] ?? { x: 0, y: 0, ox: 0.5, oy: 0.5 };
      const img = this.scene.add
        .image(pivot.x, pivot.y, texKey)
        .setOrigin(pivot.ox, pivot.oy)
        .setScale(pageScale)
        .setAlpha(0)
        .setVisible(false);
      pageContainer.add(img);
      return img;
    });

    // Bottom progress dots (3 panels) + localized tap-to-continue hint
    const dotSpacing = compact ? 18 : 22;
    const dots: Phaser.GameObjects.Arc[] = [];
    for (let i = 0; i < COMIC_PANEL_KEYS.length; i++) {
      const dx = cx + (i - 1) * dotSpacing;
      const dot = this.scene.add.circle(dx, dotsY, compact ? 4.5 : 5.5, 0x6f685e, 0.7);
      root.add(dot);
      dots.push(dot);
    }

    const hintText = this.scene.add
      .text(cx, bottomY, t.dungeonComicHint, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${compact ? 14 : 17}px`,
        color: '#e7dec9',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(0.82);
    root.add(hintText);

    const revealPanel = (idx: number, animateReveal: boolean): void => {
      if (!pageContainer.active) return;
      this.comicPanelIndex = idx;
      if (this.comicAutoTimer) {
        this.comicAutoTimer.remove(false);
        this.comicAutoTimer = undefined;
      }

      // Update progress dots
      dots.forEach((d, i) => {
        if (!d.active) return;
        if (i === idx) {
          d.setFillStyle(0xffde75, 1).setScale(1.25);
        } else if (i < idx) {
          d.setFillStyle(0xc8b282, 0.85).setScale(1);
        } else {
          d.setFillStyle(0x5b554e, 0.6).setScale(1);
        }
      });

      // Keep earlier panels (0..idx-1) cleanly visible on the left, hide later panels (idx+1..)
      for (let i = 0; i < panelImages.length; i++) {
        const img = panelImages[i];
        if (!img || !img.active) continue;
        const pivot = panelRestPos[i] ?? { x: 0, y: 0, ox: 0.5, oy: 0.5 };
        this.scene.tweens.killTweensOf(img);
        if (i < idx) {
          img.setVisible(true).setAlpha(1).setPosition(pivot.x, pivot.y).setScale(pageScale);
        } else if (i > idx) {
          img.setVisible(false).setAlpha(0).setPosition(pivot.x, pivot.y).setScale(pageScale);
        }
      }

      // Reveal panel `idx` by smoothly zooming/scaling in to its final size
      const currentImg = panelImages[idx];
      if (currentImg && currentImg.active) {
        const pivot = panelRestPos[idx] ?? { x: 0, y: 0, ox: 0.5, oy: 0.5 };
        pageContainer.bringToTop(currentImg);
        if (animateReveal) {
          const startScale = pageScale * 0.62;
          currentImg
            .setVisible(true)
            .setAlpha(0)
            .setPosition(pivot.x, pivot.y)
            .setScale(startScale);
          this.comicTransitioning = true;
          this.scene.tweens.add({
            targets: currentImg,
            scaleX: pageScale,
            scaleY: pageScale,
            alpha: 1,
            duration: 420,
            ease: 'Back.easeOut',
            easeParams: [1.15],
            onComplete: () => {
              if (currentImg.active) {
                currentImg.setScale(pageScale).setAlpha(1);
              }
              this.comicTransitioning = false;
            },
          });
        } else {
          currentImg.setVisible(true).setAlpha(1).setPosition(pivot.x, pivot.y).setScale(pageScale);
          this.comicTransitioning = false;
        }
      }

      if (idx === 2) {
        this.callbacks.playSfx('sfx_level_complete', 0.65);
      } else {
        this.callbacks.playSfx('sfx_click', 0.35);
      }

      // Auto-advance timer (can be skipped immediately by tap/click/Space/Enter)
      const holdMs = idx === COMIC_PANEL_KEYS.length - 1 ? 4200 : 3400;
      this.comicAutoTimer = this.scene.time.delayedCall(holdMs, () => {
        advanceComic();
      });
    };

    const advanceComic = (): void => {
      if (this.comicTransitioning || this.viewMode !== 'comic' || !this.root?.active) return;
      if (this.comicPanelIndex + 1 < COMIC_PANEL_KEYS.length) {
        revealPanel(this.comicPanelIndex + 1, true);
      } else {
        // Finished all 3 panels -> fade out & return to closed bas-relief cave scene
        this.comicTransitioning = true;
        if (this.comicAutoTimer) {
          this.comicAutoTimer.remove(false);
          this.comicAutoTimer = undefined;
        }
        const fadeOut = this.scene.add.rectangle(cx, cy, vw, vh, 0x000000, 0).setOrigin(0.5, 0.5);
        root.add(fadeOut);
        this.scene.tweens.add({
          targets: fadeOut,
          alpha: 1,
          duration: 420,
          ease: 'Quad.easeIn',
          onComplete: () => {
            if (!this.root?.active || this.viewMode !== 'comic') return;
            this.viewMode = 'overview';
            this.overviewFadeInPending = true;
            this.comicPanelIndex = 0;
            this.comicTransitioning = false;
            if (this.hudState) {
              this.hudState = {
                ...this.hudState,
                dungeonPuzzleCompleted: true,
                dungeonDoorOpened: true,
                dungeonSwordClaimed: true,
              };
            }
            this.callbacks.onSwordClaimed();
            if (this.hudState) {
              this.render(this.hudState, this.vw, this.vh);
            }
          },
        });
      }
    };

    backdrop.on('pointerup', () => {
      advanceComic();
    });

    this.keyDownListener = (event: KeyboardEvent) => {
      if (this.viewMode !== 'comic') return;
      if (event.code === 'Space' || event.code === 'Enter' || event.code === 'ArrowRight') {
        event.preventDefault();
        advanceComic();
      }
    };
    window.addEventListener('keydown', this.keyDownListener);

    revealPanel(Phaser.Math.Clamp(this.comicPanelIndex, 0, COMIC_PANEL_KEYS.length - 1), true);
  }

  // =========================================================================
  // OVERVIEW PUZZLE COUNTER PILL (TOP-RIGHT)
  // =========================================================================

  private buildOverviewPuzzlePill(
    root: Phaser.GameObjects.Container,
    metrics: DungeonTopHudMetrics,
    count: number
  ): void {
    const { hudControlH, coinBarGap, backBtnX, hudRowY } = metrics;
    const pillRightX = backBtnX - hudControlH * 0.5 - coinBarGap;
    const pillScale = hudControlH / 143;
    const fontPx = Math.max(15, Math.round(hudControlH * 0.43));

    const container = this.scene.add.container(pillRightX, hudRowY);
    const pillTexKey = this.scene.textures.exists('selector_coin_pill_bg')
      ? 'selector_coin_pill_bg'
      : 'selector_coin_pill';
    const pillBg = this.scene.add
      .nineslice(0, 0, pillTexKey, undefined, 343, 147, 152, 78, 0, 0)
      .setOrigin(0.5, 0.5)
      .setScale(pillScale);

    const iconKey = this.scene.textures.exists('dungeon_puzzle_icon')
      ? 'dungeon_puzzle_icon'
      : 'selector_coin_icon';
    const iconBaseScale = (104 * pillScale) / 128;
    const icon = this.scene.add.image(0, 0, iconKey).setOrigin(0.5, 0.5).setScale(iconBaseScale);

    const countText = this.scene.add
      .text(0, 0, `${count}`, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${fontPx}px`,
        color: '#ffffff',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 0.5)
      .setShadow(0, 1, 'rgba(0, 0, 0, 0.45)', 3, false, true);

    const hitSize = Math.max(44, Math.round(hudControlH * 0.98));
    const hitZone = this.scene.add
      .zone(0, 0, hitSize, hitSize)
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true });

    hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.startIconCheat(pointer.id);
    });

    container.add([pillBg, icon, countText, hitZone]);
    root.add(container);

    this.overviewPill = {
      container,
      pillBg,
      icon,
      iconBaseScale,
      countText,
      hitZone,
      pillScale,
      pillRightX,
      pillCy: hudRowY,
    };
    this.updateOverviewCounters(count);
  }

  private updateOverviewCounters(count: number): void {
    const safeCount = Math.max(0, Math.floor(count));
    const pill = this.overviewPill;
    if (pill && pill.container.active && pill.countText.active && pill.pillBg.active) {
      pill.countText.setText(`${safeCount}`);
      const neededNativeW = Math.max(343, Math.ceil(152 + pill.countText.width / pill.pillScale + 58));
      pill.pillBg.setSize(neededNativeW, 147);
      const displayW = neededNativeW * pill.pillScale;
      pill.container.setPosition(pill.pillRightX - displayW * 0.5, pill.pillCy);
      const textCenterNativeX = (150 + (neededNativeW - 50)) * 0.5;
      pill.countText.setPosition((textCenterNativeX - neededNativeW * 0.5) * pill.pillScale, 0);
      const iconLocalX = (86.5 - neededNativeW * 0.5) * pill.pillScale;
      if (pill.icon.active) pill.icon.setPosition(iconLocalX, 0);
      pill.hitZone.setPosition(iconLocalX, 0);
    }
    if (this.centerCounterText?.active) {
      this.centerCounterText.setText(`${safeCount}/${DUNGEON_PUZZLE_TOTAL}`);
    }
  }

  private pulseOverviewIcon(grow: boolean): void {
    const pill = this.overviewPill;
    if (!pill || !pill.icon.active) return;
    const base = pill.iconBaseScale;
    this.scene.tweens.killTweensOf(pill.icon);
    pill.icon.setScale(base);
    const mult = grow ? 1.24 : 0.84;
    this.scene.tweens.add({
      targets: pill.icon,
      scaleX: base * mult,
      scaleY: base * mult,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private startIconCheat(pointerId: number): void {
    this.cancelIconCheat();
    this.iconCheat = { pointerId, heldTriggered: false };
    const pill = this.overviewPill;
    if (pill && pill.icon.active) {
      this.scene.tweens.killTweensOf(pill.icon);
      pill.icon.setScale(pill.iconBaseScale * 0.88);
    }

    this.iconHoldTimer = this.scene.time.delayedCall(400, () => {
      if (!this.iconCheat || this.iconCheat.pointerId !== pointerId || this.viewMode !== 'overview') {
        return;
      }
      this.iconCheat.heldTriggered = true;
      this.callbacks.onPuzzleDelta(-10);
      this.pulseOverviewIcon(false);

      this.iconRepeatTimer = this.scene.time.addEvent({
        delay: 180,
        loop: true,
        callback: () => {
          const activePtr = this.scene.input.manager.pointers.find((p) => p.id === pointerId);
          if (
            !this.iconCheat ||
            this.iconCheat.pointerId !== pointerId ||
            this.viewMode !== 'overview' ||
            (activePtr && !activePtr.isDown)
          ) {
            this.cancelIconCheat();
            return;
          }
          this.callbacks.onPuzzleDelta(-10);
          this.pulseOverviewIcon(false);
        },
      });
    });
  }

  private cancelIconCheat(): void {
    if (this.iconHoldTimer) {
      this.iconHoldTimer.remove(false);
      this.iconHoldTimer = undefined;
    }
    if (this.iconRepeatTimer) {
      this.iconRepeatTimer.remove(false);
      this.iconRepeatTimer = undefined;
    }
    if (this.iconCheat) {
      const pill = this.overviewPill;
      if (pill && pill.icon.active) {
        this.scene.tweens.killTweensOf(pill.icon);
        pill.icon.setScale(pill.iconBaseScale);
      }
      this.iconCheat = null;
    }
  }

  // =========================================================================
  // STAGE 3: 40-PIECE PUZZLE ASSEMBLY MODAL (puzzle_field.png + puzzle_full.png)
  // =========================================================================

  private ensureHintButtonTexture(): void {
    if (this.scene.textures.exists(HINT_BTN_TEX_KEY)) return;
    const size = 256;
    const tex = this.scene.textures.createCanvas(HINT_BTN_TEX_KEY, size, size);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, size, size);

    const pad = 10;
    const r = 26;
    const drawRoundRect = (x: number, y: number, w: number, h: number, rad: number) => {
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    };

    drawRoundRect(pad, pad, size - pad * 2, size - pad * 2, r);
    const outerGrad = ctx.createLinearGradient(0, pad, 0, size - pad);
    outerGrad.addColorStop(0, '#c78c47');
    outerGrad.addColorStop(0.5, '#8c531e');
    outerGrad.addColorStop(1, '#4c280c');
    ctx.fillStyle = outerGrad;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#2d1607';
    ctx.stroke();

    const inset = 28;
    drawRoundRect(inset, inset, size - inset * 2, size - inset * 2, 16);
    const innerGrad = ctx.createLinearGradient(0, inset, 0, size - inset);
    innerGrad.addColorStop(0, '#b9772c');
    innerGrad.addColorStop(0.45, '#9d5d1c');
    innerGrad.addColorStop(1, '#753f10');
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 224, 168, 0.36)';
    ctx.stroke();

    ctx.save();
    drawRoundRect(inset, inset, size - inset * 2, size - inset * 2, 16);
    ctx.clip();
    ctx.strokeStyle = 'rgba(54, 24, 6, 0.22)';
    ctx.lineWidth = 3;
    for (let y = inset + 18; y < size - inset; y += 22) {
      ctx.beginPath();
      ctx.moveTo(inset, y);
      ctx.bezierCurveTo(size * 0.35, y - 4, size * 0.65, y + 4, size - inset, y - 1);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.font = "400 138px 'Baloo Cyrillic', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3d1c07';
    ctx.strokeText('H', size * 0.5, size * 0.525);
    const letterGrad = ctx.createLinearGradient(0, size * 0.24, 0, size * 0.78);
    letterGrad.addColorStop(0, '#fff3d6');
    letterGrad.addColorStop(0.55, '#ead1a4');
    letterGrad.addColorStop(1, '#c9a470');
    ctx.fillStyle = letterGrad;
    ctx.fillText('H', size * 0.5, size * 0.525);
    ctx.restore();

    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  private ensurePuzzleTextures(): void {
    this.ensureHintButtonTexture();

    if (
      this.scene.textures.exists(BOARD_CAVITY_TEX_KEY) &&
      this.scene.textures.exists(pieceTexKey(0)) &&
      this.scene.textures.exists(pieceTexKey(DUNGEON_PUZZLE_TOTAL - 1)) &&
      this.scene.textures.exists(pieceBrightTexKey(0)) &&
      this.scene.textures.exists(pieceBrightTexKey(DUNGEON_PUZZLE_TOTAL - 1))
    ) {
      return;
    }

    const useFullPng = this.scene.textures.exists('puzzle_full');
    const artKey = useFullPng
      ? 'puzzle_full'
      : this.scene.textures.exists('puzzle_picture_complete')
        ? 'puzzle_picture_complete'
        : 'dungeon_puzzle_finish';
    if (!this.scene.textures.exists(artKey)) return;
    const srcImg = this.scene.textures.get(artKey).getSourceImage() as CanvasImageSource;
    if (!srcImg) return;

    const tabDepthH = CELL_H * 0.24;
    const tabDepthV = CELL_W * 0.16;

    // 1. Subtle recessed jigsaw slot lines drawn transparently over the stone cavity of puzzle_field.png
    if (!this.scene.textures.exists(BOARD_CAVITY_TEX_KEY)) {
      const boardTex = this.scene.textures.createCanvas(BOARD_CAVITY_TEX_KEY, BOARD_W, BOARD_H);
      if (boardTex) {
        const ctx = boardTex.getContext();
        ctx.clearRect(0, 0, BOARD_W, BOARD_H);

        for (let r = 0; r < DUNGEON_PUZZLE_ROWS; r++) {
          for (let c = 0; c < DUNGEON_PUZZLE_COLS; c++) {
            const id = r * DUNGEON_PUZZLE_COLS + c;
            const ox = c * CELL_W;
            const oy = r * CELL_H;
            tracePiecePath(ctx, ox, oy, CELL_W, CELL_H, PIECE_EDGES[id], tabDepthH, tabDepthV);
            ctx.strokeStyle = 'rgba(245, 228, 194, 0.14)';
            ctx.lineWidth = 2.6;
            ctx.stroke();
            ctx.strokeStyle = 'rgba(22, 16, 11, 0.36)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        }
        boardTex.refresh();
        boardTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Helper to draw the bas-relief sub-region cleanly for both 1920x1080 puzzle_full.png and cropped fallbacks
    const drawReliefArt = (ctx: CanvasRenderingContext2D, dx: number, dy: number): void => {
      if (useFullPng) {
        ctx.drawImage(
          srcImg,
          BOARD_IN_WIN_X,
          BOARD_IN_WIN_Y,
          BOARD_W,
          BOARD_H,
          dx,
          dy,
          BOARD_W,
          BOARD_H
        );
      } else {
        ctx.drawImage(srcImg, dx, dy, BOARD_W, BOARD_H);
      }
    };

    // 2. Individual 40 interlocking jigsaw piece textures sliced from puzzle_full.png
    for (let r = 0; r < DUNGEON_PUZZLE_ROWS; r++) {
      for (let c = 0; c < DUNGEON_PUZZLE_COLS; c++) {
        const id = r * DUNGEON_PUZZLE_COLS + c;
        const naturalKey = pieceTexKey(id);
        const brightKey = pieceBrightTexKey(id);
        const edges = PIECE_EDGES[id];

        if (!this.scene.textures.exists(naturalKey)) {
          const tex = this.scene.textures.createCanvas(naturalKey, PIECE_TEX_W, PIECE_TEX_H);
          if (tex) {
            const ctx = tex.getContext();
            ctx.clearRect(0, 0, PIECE_TEX_W, PIECE_TEX_H);

            ctx.save();
            tracePiecePath(ctx, PIECE_PAD, PIECE_PAD, CELL_W, CELL_H, edges, tabDepthH, tabDepthV);
            ctx.clip();
            drawReliefArt(ctx, PIECE_PAD - c * CELL_W, PIECE_PAD - r * CELL_H);
            ctx.strokeStyle = 'rgba(255, 244, 216, 0.32)';
            ctx.lineWidth = 3.5;
            ctx.stroke();
            ctx.restore();

            ctx.save();
            tracePiecePath(ctx, PIECE_PAD, PIECE_PAD, CELL_W, CELL_H, edges, tabDepthH, tabDepthV);
            ctx.strokeStyle = 'rgba(18, 12, 8, 0.78)';
            ctx.lineWidth = 2.0;
            ctx.stroke();
            ctx.restore();

            tex.refresh();
            tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
          }
        }

        if (!this.scene.textures.exists(brightKey)) {
          const tex = this.scene.textures.createCanvas(brightKey, PIECE_TEX_W, PIECE_TEX_H);
          if (tex) {
            const ctx = tex.getContext();
            ctx.clearRect(0, 0, PIECE_TEX_W, PIECE_TEX_H);

            ctx.save();
            tracePiecePath(ctx, PIECE_PAD, PIECE_PAD, CELL_W, CELL_H, edges, tabDepthH, tabDepthV);
            ctx.clip();
            drawReliefArt(ctx, PIECE_PAD - c * CELL_W, PIECE_PAD - r * CELL_H);
            ctx.restore();

            const imgData = ctx.getImageData(0, 0, PIECE_TEX_W, PIECE_TEX_H);
            const px = imgData.data;
            for (let i = 0; i < px.length; i += 4) {
              if (px[i + 3] === 0) continue;
              const rVal = px[i] * UNPLACED_BRIGHTNESS_MULT;
              const gVal = px[i + 1] * UNPLACED_BRIGHTNESS_MULT;
              const bVal = px[i + 2] * UNPLACED_BRIGHTNESS_MULT;
              px[i] = rVal > 255 ? 255 : rVal;
              px[i + 1] = gVal > 255 ? 255 : gVal;
              px[i + 2] = bVal > 255 ? 255 : bVal;
            }
            ctx.putImageData(imgData, 0, 0);

            ctx.save();
            tracePiecePath(ctx, PIECE_PAD, PIECE_PAD, CELL_W, CELL_H, edges, tabDepthH, tabDepthV);
            ctx.clip();
            ctx.strokeStyle = 'rgba(255, 250, 232, 0.45)';
            ctx.lineWidth = 3.5;
            ctx.stroke();
            ctx.restore();

            ctx.save();
            tracePiecePath(ctx, PIECE_PAD, PIECE_PAD, CELL_W, CELL_H, edges, tabDepthH, tabDepthV);
            ctx.strokeStyle = 'rgba(18, 12, 8, 0.84)';
            ctx.lineWidth = 2.2;
            ctx.stroke();
            ctx.restore();

            tex.refresh();
            tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
          }
        }
      }
    }
  }

  private renderPuzzleAssembly(_hudState: HudState, vw: number, vh: number): void {
    this.ensurePuzzleTextures();
    const root = this.root!;
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;
    const portrait = vw < vh * 0.98;

    root.add(this.scene.add.rectangle(cx, cy, vw, vh, 0x0d0b0a, 1));

    // 1. Dungeon cave background behind the dimmed modal
    if (this.scene.textures.exists('dungeon_puzzle_start')) {
      const bgImg = this.scene.add.image(cx, cy, 'dungeon_puzzle_start').setOrigin(0.5, 0.5);
      const bgLayout = this.computeCoverLayout(vw, vh, bgImg.width || 1920, bgImg.height || 1080);
      bgImg.setPosition(bgLayout.bgX, bgLayout.bgY).setScale(bgLayout.bgScale);
      root.add(bgImg);
      this.addCaveTorchGlows(root, bgLayout.bgX, bgLayout.bgY, bgLayout.dispW, bgLayout.dispH);
    }

    // 2. Full-screen 66% black dimmed backdrop
    const backdrop = this.scene.add
      .rectangle(cx, cy, vw, vh, 0x000000, 0.66)
      .setOrigin(0.5, 0.5)
      .setInteractive();
    root.add(backdrop);

    // 3. 1920x1080 puzzle_field.png stone frame scaled cleanly inside the safe viewport
    const modal = this.computeModalLayout(vw, vh);
    const { modalCx, modalCy, winScale, winDispW, winDispH, winLeft, winTop } = modal;

    const frameTexKey = this.scene.textures.exists('puzzle_field')
      ? 'puzzle_field'
      : 'puzzle_win_complete';
    if (this.scene.textures.exists(frameTexKey)) {
      const winImg = this.scene.add
        .image(modalCx, modalCy, frameTexKey)
        .setOrigin(0.5, 0.5)
        .setDisplaySize(winDispW, winDispH);
      root.add(winImg);
    }

    // 4. Inner stone board geometry mapped directly to puzzle_field.png / puzzle_full.png
    this.boardScale = winScale;
    this.boardX = winLeft + BOARD_IN_WIN_X * winScale;
    this.boardY = winTop + BOARD_IN_WIN_Y * winScale;
    this.boardW = BOARD_W * winScale;
    this.boardH = BOARD_H * winScale;

    const boardLayer = this.scene.add.container(0, 0);
    this.boardLayer = boardLayer;
    root.add(boardLayer);

    if (this.scene.textures.exists(BOARD_CAVITY_TEX_KEY)) {
      const cavityImg = this.scene.add
        .image(this.boardX, this.boardY, BOARD_CAVITY_TEX_KEY)
        .setOrigin(0, 0)
        .setDisplaySize(this.boardW, this.boardH);
      boardLayer.add(cavityImg);
    }

    for (const id of this.placedSet) {
      this.addPlacedPieceSprite(id, false);
    }

    const looseBoardLayer = this.scene.add.container(0, 0);
    this.looseBoardLayer = looseBoardLayer;
    root.add(looseBoardLayer);
    for (const lp of this.loosePieces.values()) {
      this.addLoosePieceSprite(lp);
    }

    // 5. Bottom piece tray directly below puzzle_field.png stone frame
    this.trayLeftX = winLeft + TRAY_IN_WIN_X * winScale;
    this.trayTopY = winTop + TRAY_IN_WIN_Y * winScale;
    this.trayInnerW = TRAY_IN_WIN_W * winScale;
    this.trayH = TRAY_IN_WIN_H * winScale;
    this.trayCenterY = this.trayTopY + this.trayH * 0.5;

    const trayBgZone = this.scene.add
      .zone(this.trayLeftX + this.trayInnerW * 0.5, this.trayCenterY, this.trayInnerW, this.trayH)
      .setOrigin(0.5, 0.5)
      .setInteractive();
    trayBgZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const pt = this.getPointerWorldPos(pointer);
      this.trayDragScroll = {
        pointerId: pointer.id,
        startX: pt.x,
        startScrollX: this.trayScrollX,
      };
    });
    root.add(trayBgZone);

    const trayItemsContainer = this.scene.add.container(0, 0);
    this.trayItemsContainer = trayItemsContainer;
    root.add(trayItemsContainer);

    // 6. Left & right scroll arrow buttons flanking the bottom piece tray
    const arrowDispW = ARROW_IN_WIN_W * winScale;
    const arrowDispH = ARROW_IN_WIN_H * winScale;
    const arrowY = winTop + ARROW_IN_WIN_CY * winScale;
    const leftArrowBtn = this.makeTrayArrowButton(
      winLeft + ARROW_LEFT_IN_WIN_CX * winScale,
      arrowY,
      arrowDispW,
      arrowDispH,
      -1
    );
    const rightArrowBtn = this.makeTrayArrowButton(
      winLeft + ARROW_RIGHT_IN_WIN_CX * winScale,
      arrowY,
      arrowDispW,
      arrowDispH,
      1
    );
    root.add([leftArrowBtn, rightArrowBtn]);

    // 7. Top-left "H" hint button & Top-right close button
    const hintBtn = this.makeModalHintButton(
      winLeft + HINT_BTN_IN_WIN_CX * winScale,
      winTop + HINT_BTN_IN_WIN_CY * winScale,
      HINT_BTN_IN_WIN_SIZE * winScale
    );
    const exitBtn = this.makeModalCloseButton(
      winLeft + EXIT_BTN_IN_WIN_CX * winScale,
      winTop + EXIT_BTN_IN_WIN_CY * winScale,
      EXIT_BTN_IN_WIN_SIZE * winScale
    );
    root.add([hintBtn, exitBtn]);

    const maxPieceH = this.trayH * 0.88;
    const targetSlots = portrait ? 6 : compact ? 8 : 9;
    const slotW = this.trayInnerW / targetSlots;
    const maxPieceW = Math.max(32, slotW * 0.94);
    this.trayPieceScale = Math.min(maxPieceW / PIECE_TEX_W, maxPieceH / PIECE_TEX_H);
    this.traySlotStep = slotW;
    this.rebuildTrayItems();

    const dragLayer = this.scene.add.container(0, 0);
    this.dragLayer = dragLayer;
    root.add(dragLayer);
  }

  private makeModalHintButton(x: number, y: number, displaySize: number): Phaser.GameObjects.Container {
    const c = this.scene.add.container(x, y);
    if (this.scene.textures.exists(HINT_BTN_TEX_KEY)) {
      const img = this.scene.add
        .image(0, 0, HINT_BTN_TEX_KEY)
        .setOrigin(0.5, 0.5)
        .setDisplaySize(displaySize, displaySize);
      c.add(img);
    } else {
      const g = this.scene.add.graphics();
      g.fillStyle(0xa8641d, 1);
      g.fillRoundedRect(-displaySize * 0.5, -displaySize * 0.5, displaySize, displaySize, 8);
      c.add(g);
      const txt = this.scene.add
        .text(0, 0, 'H', {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${Math.max(18, Math.round(displaySize * 0.62))}px`,
          color: '#fff3d6',
          stroke: '#3d1c07',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5);
      c.add(txt);
    }
    const hitSize = Math.max(44, Math.round(displaySize * 1.15));
    c.setSize(hitSize, hitSize);
    c.setInteractive({ useHandCursor: true });

    c.on('pointerover', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1.08, scaleY: 1.08, duration: 90, ease: 'Quad.easeOut' });
    });
    c.on('pointerdown', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 0.9, scaleY: 0.9, duration: 60, ease: 'Quad.easeOut' });
    });
    c.on('pointerup', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Back.easeOut' });
      this.placeRandomHintPiece();
    });
    c.on('pointerout', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Quad.easeOut' });
    });
    return c;
  }

  public placeRandomHintPiece(): boolean {
    if (this.viewMode !== 'assembling' || this.completedTriggered) return false;
    const unplaced: number[] = [];
    for (let id = 0; id < DUNGEON_PUZZLE_TOTAL; id++) {
      if (!this.placedSet.has(id)) {
        unplaced.push(id);
      }
    }
    if (unplaced.length === 0) return false;

    const pieceId = unplaced[Math.floor(Math.random() * unplaced.length)];

    if (this.dragging && this.dragging.id === pieceId) {
      if (this.dragging.img.active) this.dragging.img.destroy();
      this.dragging = null;
    }

    let startX = this.trayLeftX + this.trayInnerW * 0.5;
    let startY = this.trayCenterY;
    let startScale = this.trayPieceScale;

    const loose = this.loosePieces.get(pieceId);
    if (loose) {
      startX = loose.img?.active ? loose.img.x : this.boardX + loose.normX * this.boardW;
      startY = loose.img?.active ? loose.img.y : this.boardY + loose.normY * this.boardH;
      startScale = this.boardScale;
      if (loose.img?.active) {
        loose.img.destroy();
      }
      this.loosePieces.delete(pieceId);
    } else {
      const trayItem = this.trayItems.find((it) => it.id === pieceId);
      if (trayItem && trayItem.img.active && trayItem.img.visible) {
        startX = trayItem.img.x;
        startY = this.trayCenterY;
      }
    }

    this.returningPieceIds.delete(pieceId);
    this.placedSet.add(pieceId);
    this.syncTrayOrderFromInitial();
    this.rebuildTrayItems();

    const isFinalPiece = this.placedSet.size >= DUNGEON_PUZZLE_TOTAL;
    if (isFinalPiece) {
      this.completedTriggered = true;
    }

    const target = this.getSlotCenter(pieceId);
    const brightKey = pieceBrightTexKey(pieceId);
    if (this.dragLayer?.active && this.scene.textures.exists(brightKey)) {
      const flyImg = this.scene.add
        .image(startX, startY, brightKey)
        .setOrigin(PIECE_ORIGIN_X, PIECE_ORIGIN_Y)
        .setScale(startScale);
      this.dragLayer.add(flyImg);

      this.scene.tweens.add({
        targets: flyImg,
        x: target.x,
        y: target.y,
        scaleX: this.boardScale * 1.05,
        scaleY: this.boardScale * 1.05,
        duration: 190,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          if (flyImg.active) flyImg.destroy();
          if (this.viewMode === 'assembling' && this.boardLayer?.active) {
            this.addPlacedPieceSprite(pieceId, true);
            this.spawnSnapSparkles(target.x, target.y);
            this.callbacks.playSfx('sfx_stone_place', 0.85);
            if (isFinalPiece) {
              this.triggerPuzzleCompletion();
            }
          }
        },
      });
    } else {
      this.addPlacedPieceSprite(pieceId, true);
      this.spawnSnapSparkles(target.x, target.y);
      this.callbacks.playSfx('sfx_stone_place', 0.85);
      if (isFinalPiece) {
        this.triggerPuzzleCompletion();
      }
    }

    return true;
  }

  private makeModalCloseButton(x: number, y: number, displaySize: number): Phaser.GameObjects.Container {
    const c = this.scene.add.container(x, y);
    const hasGlassBack = this.scene.textures.exists('selector_btn_back');
    const closeTexKey = hasGlassBack
      ? 'selector_btn_back'
      : this.scene.textures.exists('btn_exit2')
        ? 'btn_exit2'
        : 'puzzle_btn_exit';
    if (this.scene.textures.exists(closeTexKey)) {
      const img = this.scene.add
        .image(0, 0, closeTexKey)
        .setOrigin(0.5, 0.5)
        .setDisplaySize(displaySize, displaySize);
      if (hasGlassBack) {
        img.setFlipX(true);
      }
      c.add(img);
    } else {
      const g = this.scene.add.graphics();
      g.fillStyle(0xb93829, 1);
      g.fillRoundedRect(-displaySize * 0.5, -displaySize * 0.5, displaySize, displaySize, 8);
      c.add(g);
    }
    const hitSize = Math.max(44, Math.round(displaySize * 1.05));
    c.setSize(hitSize, hitSize);
    c.setInteractive({ useHandCursor: true });

    c.on('pointerover', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1.08, scaleY: 1.08, duration: 90, ease: 'Quad.easeOut' });
    });
    c.on('pointerdown', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 0.9, scaleY: 0.9, duration: 60, ease: 'Quad.easeOut' });
    });
    c.on('pointerup', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Back.easeOut' });
      this.callbacks.playSfx('sfx_click', 0.5);
      this.closeAssemblyBoard();
    });
    c.on('pointerout', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Quad.easeOut' });
    });
    return c;
  }

  private makeTrayArrowButton(
    x: number,
    y: number,
    w: number,
    h: number,
    dir: -1 | 1
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(x, y);
    const preferredKey = dir < 0 ? 'selector_arrow_left' : 'selector_arrow_right';
    const fallbackKey = dir < 0 ? 'puzzle_btn_arrow_left' : 'puzzle_btn_arrow_right';
    const texKey = this.scene.textures.exists(preferredKey) ? preferredKey : fallbackKey;
    if (this.scene.textures.exists(texKey)) {
      const img = this.scene.add.image(0, 0, texKey).setOrigin(0.5, 0.5).setDisplaySize(w, h);
      c.add(img);
    } else {
      const g = this.scene.add.graphics();
      const s = Math.min(13, h * 0.14);
      g.lineStyle(4, 0xffffff, 0.88);
      g.beginPath();
      if (dir < 0) {
        g.moveTo(s * 0.5, -s);
        g.lineTo(-s * 0.5, 0);
        g.lineTo(s * 0.5, s);
      } else {
        g.moveTo(-s * 0.5, -s);
        g.lineTo(s * 0.5, 0);
        g.lineTo(-s * 0.5, s);
      }
      g.strokePath();
      c.add(g);
    }
    c.setSize(Math.max(44, Math.round(w * 1.35)), Math.max(44, Math.round(h * 1.1)));
    c.setInteractive({ useHandCursor: true });

    c.on('pointerover', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1.07, scaleY: 1.07, duration: 90, ease: 'Quad.easeOut' });
    });
    c.on('pointerdown', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 0.88, scaleY: 0.88, duration: 60, ease: 'Quad.easeOut' });
    });
    c.on('pointerup', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Back.easeOut' });
      this.callbacks.playSfx('sfx_click', 0.35);
      this.scrollTrayBy(dir * this.traySlotStep * 4);
    });
    c.on('pointerout', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Quad.easeOut' });
    });
    return c;
  }

  private scrollTrayBy(delta: number): void {
    const next = Phaser.Math.Clamp(this.trayScrollX + delta, 0, this.trayMaxScrollX);
    this.trayScrollX = next;
    this.layoutTrayItemPositions(true);
  }

  private rebuildTrayItems(): void {
    const container = this.trayItemsContainer;
    if (!container || !container.active) return;
    container.removeAll(true);
    this.trayItems = [];

    const totalW = this.trayOrder.length * this.traySlotStep;
    this.trayMaxScrollX = Math.max(0, totalW - this.trayInnerW);
    this.trayScrollX = Phaser.Math.Clamp(this.trayScrollX, 0, this.trayMaxScrollX);

    const safeScale = Math.max(0.05, this.trayPieceScale);
    const hitW = Math.max(PIECE_TEX_W * 0.85, (this.traySlotStep * 0.96) / safeScale);
    const hitH = Math.max(PIECE_TEX_H, Math.max(48, this.trayH * 1.15) / safeScale);
    const hitOriginX = PIECE_TEX_W * PIECE_ORIGIN_X;
    const hitOriginY = PIECE_TEX_H * PIECE_ORIGIN_Y;
    const hitRect = new Phaser.Geom.Rectangle(
      hitOriginX - hitW * 0.5,
      hitOriginY - hitH * 0.5,
      hitW,
      hitH
    );

    this.trayOrder.forEach((id, idx) => {
      const key = pieceBrightTexKey(id);
      if (!this.scene.textures.exists(key)) return;
      const x = this.computeTrayItemX(idx);
      const img = this.scene.add
        .image(x, this.trayCenterY, key)
        .setOrigin(PIECE_ORIGIN_X, PIECE_ORIGIN_Y)
        .setScale(this.trayPieceScale)
        .setInteractive({
          hitArea: hitRect,
          hitAreaCallback: Phaser.Geom.Rectangle.Contains,
          useHandCursor: true,
        });

      img.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.beginPieceDrag(id, pointer);
      });

      container.add(img);
      this.trayItems.push({ id, img, slotIndex: idx });
      this.applyTrayItemVisibility(img, id);
    });
  }

  private computeTrayItemX(slotIndex: number): number {
    const totalW = this.trayOrder.length * this.traySlotStep;
    const baseLeft =
      totalW < this.trayInnerW
        ? this.trayLeftX + (this.trayInnerW - totalW) * 0.5
        : this.trayLeftX;
    return baseLeft + (slotIndex + 0.5) * this.traySlotStep - this.trayScrollX;
  }

  private applyTrayItemVisibility(img: Phaser.GameObjects.Image, id: number): void {
    if (!img.active) return;
    if ((this.dragging && this.dragging.id === id) || this.returningPieceIds.has(id)) {
      img.setVisible(false);
      return;
    }
    const halfW = PIECE_TEX_W * this.trayPieceScale * 0.5;
    const leftBound = this.trayLeftX + 2;
    const rightBound = this.trayLeftX + this.trayInnerW - 2;
    const inBounds = img.x - halfW * 0.65 >= leftBound && img.x + halfW * 0.65 <= rightBound;
    img.setVisible(inBounds);
    if (inBounds) {
      const distLeft = img.x - halfW * 0.65 - leftBound;
      const distRight = rightBound - (img.x + halfW * 0.65);
      const fadeZone = Math.max(12, halfW * 0.35);
      const edgeAlpha = Phaser.Math.Clamp(Math.min(distLeft, distRight) / fadeZone, 0, 1);
      img.setAlpha(0.35 + edgeAlpha * 0.65);
    }
  }

  private layoutTrayItemPositions(animate: boolean): void {
    for (const item of this.trayItems) {
      if (!item.img.active) continue;
      const targetX = this.computeTrayItemX(item.slotIndex);
      if (animate) {
        this.scene.tweens.killTweensOf(item.img);
        this.scene.tweens.add({
          targets: item.img,
          x: targetX,
          duration: 140,
          ease: 'Quad.easeOut',
          onUpdate: () => this.applyTrayItemVisibility(item.img, item.id),
          onComplete: () => this.applyTrayItemVisibility(item.img, item.id),
        });
      } else {
        item.img.setX(targetX);
        this.applyTrayItemVisibility(item.img, item.id);
      }
    }
  }

  private getPointerWorldPos(pointer: Phaser.Input.Pointer): { x: number; y: number } {
    const cam = this.scene.cameras?.main;
    if (cam) {
      const pt = cam.getWorldPoint(pointer.x, pointer.y);
      return { x: pt.x, y: pt.y };
    }
    return { x: pointer.worldX, y: pointer.worldY };
  }

  private isInsideBoard(x: number, y: number): boolean {
    return (
      x >= this.boardX &&
      x <= this.boardX + this.boardW &&
      y >= this.boardY &&
      y <= this.boardY + this.boardH
    );
  }

  private getSlotCenter(id: number): { x: number; y: number } {
    const r = Math.floor(id / DUNGEON_PUZZLE_COLS);
    const c = id % DUNGEON_PUZZLE_COLS;
    return {
      x: this.boardX + (c + 0.5) * CELL_W * this.boardScale,
      y: this.boardY + (r + 0.5) * CELL_H * this.boardScale,
    };
  }

  private addPlacedPieceSprite(id: number, animate: boolean): void {
    if (!this.boardLayer?.active) return;
    const key = pieceTexKey(id);
    if (!this.scene.textures.exists(key)) return;
    const pos = this.getSlotCenter(id);
    const img = this.scene.add
      .image(pos.x, pos.y, key)
      .setOrigin(PIECE_ORIGIN_X, PIECE_ORIGIN_Y)
      .setScale(this.boardScale);
    this.boardLayer.add(img);

    if (animate) {
      img.setScale(this.boardScale * 1.12);
      this.scene.tweens.add({
        targets: img,
        scaleX: this.boardScale,
        scaleY: this.boardScale,
        duration: 140,
        ease: 'Back.easeOut',
      });
    }
  }

  private addLoosePieceSprite(lp: LooseBoardPiece): void {
    if (!this.looseBoardLayer?.active) return;
    if (lp.img?.active) {
      lp.img.destroy();
    }
    const key = pieceBrightTexKey(lp.id);
    if (!this.scene.textures.exists(key)) return;
    const px = this.boardX + lp.normX * this.boardW;
    const py = this.boardY + lp.normY * this.boardH;

    const safeScale = Math.max(0.05, this.boardScale);
    const hitW = Math.max(CELL_W * 1.05, 44 / safeScale);
    const hitH = Math.max(CELL_H * 1.05, 44 / safeScale);
    const hitOriginX = PIECE_TEX_W * PIECE_ORIGIN_X;
    const hitOriginY = PIECE_TEX_H * PIECE_ORIGIN_Y;
    const hitRect = new Phaser.Geom.Rectangle(
      hitOriginX - hitW * 0.5,
      hitOriginY - hitH * 0.5,
      hitW,
      hitH
    );

    const img = this.scene.add
      .image(px, py, key)
      .setOrigin(PIECE_ORIGIN_X, PIECE_ORIGIN_Y)
      .setScale(this.boardScale)
      .setInteractive({
        hitArea: hitRect,
        hitAreaCallback: Phaser.Geom.Rectangle.Contains,
        useHandCursor: true,
      });

    img.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.beginLoosePieceDrag(lp.id, pointer);
    });

    this.looseBoardLayer.add(img);
    lp.img = img;
  }

  private computeTouchOffsetY(pointer: Phaser.Input.Pointer): number {
    if (!pointer.wasTouch) return 0;
    return -Math.max(24, Math.min(44, CELL_H * this.boardScale * 0.52));
  }

  private beginPieceDrag(id: number, pointer: Phaser.Input.Pointer): void {
    if (this.dragging || this.completedTriggered) return;
    const item = this.trayItems.find((it) => it.id === id);
    if (!item || !item.img.active || !this.dragLayer?.active) return;

    this.trayDragScroll = null;
    item.img.setVisible(false);

    const worldPos = this.getPointerWorldPos(pointer);
    const grabOffsetY = this.computeTouchOffsetY(pointer);

    const dragImg = this.scene.add
      .image(worldPos.x, worldPos.y + grabOffsetY, pieceBrightTexKey(id))
      .setOrigin(PIECE_ORIGIN_X, PIECE_ORIGIN_Y)
      .setScale(this.trayPieceScale);
    this.dragLayer.add(dragImg);

    this.scene.tweens.add({
      targets: dragImg,
      scaleX: this.boardScale * 1.04,
      scaleY: this.boardScale * 1.04,
      duration: 110,
      ease: 'Quad.easeOut',
    });

    this.dragging = {
      id,
      pointerId: pointer.id,
      img: dragImg,
      source: 'tray',
      grabOffsetX: 0,
      grabOffsetY,
    };
    this.callbacks.playSfx('sfx_click', 0.35);
  }

  private beginLoosePieceDrag(id: number, pointer: Phaser.Input.Pointer): void {
    if (this.dragging || this.completedTriggered) return;
    const lp = this.loosePieces.get(id);
    if (!lp || !this.dragLayer?.active) return;

    this.trayDragScroll = null;
    const worldPos = this.getPointerWorldPos(pointer);
    const startX = lp.img?.active ? lp.img.x : this.boardX + lp.normX * this.boardW;
    const startY = lp.img?.active ? lp.img.y : this.boardY + lp.normY * this.boardH;

    if (lp.img?.active) {
      lp.img.destroy();
    }
    lp.img = undefined;

    const isTouch = pointer.wasTouch;
    const grabOffsetX = isTouch ? 0 : startX - worldPos.x;
    const grabOffsetY = isTouch ? this.computeTouchOffsetY(pointer) : startY - worldPos.y;

    const dragImg = this.scene.add
      .image(worldPos.x + grabOffsetX, worldPos.y + grabOffsetY, pieceBrightTexKey(id))
      .setOrigin(PIECE_ORIGIN_X, PIECE_ORIGIN_Y)
      .setScale(this.boardScale);
    this.dragLayer.add(dragImg);

    this.scene.tweens.add({
      targets: dragImg,
      scaleX: this.boardScale * 1.04,
      scaleY: this.boardScale * 1.04,
      duration: 85,
      ease: 'Quad.easeOut',
    });

    this.dragging = {
      id,
      pointerId: pointer.id,
      img: dragImg,
      source: 'board',
      grabOffsetX,
      grabOffsetY,
    };
    this.callbacks.playSfx('sfx_click', 0.32);
  }

  private finishPieceDrag(pointer?: Phaser.Input.Pointer): void {
    const drag = this.dragging;
    if (!drag) return;
    if (pointer && drag.pointerId !== pointer.id) return;
    this.dragging = null;

    const pieceId = drag.id;
    const dropX = drag.img.x;
    const dropY = drag.img.y;
    const target = this.getSlotCenter(pieceId);
    const dist = Phaser.Math.Distance.Between(dropX, dropY, target.x, target.y);
    const cellDispW = CELL_W * this.boardScale;
    const cellDispH = CELL_H * this.boardScale;
    const snapRadius = Math.max(cellDispW * 0.58, cellDispH * 0.7, 36);

    if (dist <= snapRadius) {
      this.placedSet.add(pieceId);
      this.loosePieces.delete(pieceId);
      this.syncTrayOrderFromInitial();

      this.scene.tweens.killTweensOf(drag.img);
      this.scene.tweens.add({
        targets: drag.img,
        x: target.x,
        y: target.y,
        scaleX: this.boardScale,
        scaleY: this.boardScale,
        duration: 95,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (drag.img.active) drag.img.destroy();
          this.addPlacedPieceSprite(pieceId, true);
          this.spawnSnapSparkles(target.x, target.y);
        },
      });

      this.callbacks.playSfx('sfx_stone_place', 0.85);
      this.rebuildTrayItems();

      if (this.placedSet.size >= DUNGEON_PUZZLE_TOTAL && !this.completedTriggered) {
        this.triggerPuzzleCompletion();
      }
      return;
    }

    if (this.isInsideBoard(dropX, dropY)) {
      const padX = Math.min(cellDispW * 0.35, this.boardW * 0.15);
      const padY = Math.min(cellDispH * 0.35, this.boardH * 0.15);
      const placeX = Phaser.Math.Clamp(dropX, this.boardX + padX, this.boardX + this.boardW - padX);
      const placeY = Phaser.Math.Clamp(dropY, this.boardY + padY, this.boardY + this.boardH - padY);
      const normX = this.boardW > 0 ? (placeX - this.boardX) / this.boardW : 0.5;
      const normY = this.boardH > 0 ? (placeY - this.boardY) / this.boardH : 0.5;

      this.loosePieces.delete(pieceId);
      const lp: LooseBoardPiece = { id: pieceId, normX, normY };
      this.loosePieces.set(pieceId, lp);

      if (drag.source === 'tray') {
        this.syncTrayOrderFromInitial();
        this.rebuildTrayItems();
      }

      this.scene.tweens.killTweensOf(drag.img);
      this.scene.tweens.add({
        targets: drag.img,
        x: placeX,
        y: placeY,
        scaleX: this.boardScale,
        scaleY: this.boardScale,
        duration: 75,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (drag.img.active) drag.img.destroy();
          const current = this.loosePieces.get(pieceId);
          if (current && (!this.dragging || this.dragging.id !== pieceId)) {
            this.addLoosePieceSprite(current);
          }
        },
      });
      this.callbacks.playSfx('sfx_click', 0.28);
      return;
    }

    // Dropped outside board -> return smoothly to bottom tray
    this.loosePieces.delete(pieceId);
    this.syncTrayOrderFromInitial();
    this.returningPieceIds.add(pieceId);
    this.rebuildTrayItems();

    const item = this.trayItems.find((it) => it.id === pieceId);
    const rawReturnX = item ? this.computeTrayItemX(item.slotIndex) : this.trayLeftX + this.trayInnerW * 0.5;
    const returnX = Phaser.Math.Clamp(
      rawReturnX,
      this.trayLeftX + 20,
      this.trayLeftX + this.trayInnerW - 20
    );
    const returnY = this.trayCenterY;

    this.scene.tweens.killTweensOf(drag.img);
    this.scene.tweens.add({
      targets: drag.img,
      x: returnX,
      y: returnY,
      scaleX: this.trayPieceScale,
      scaleY: this.trayPieceScale,
      duration: 150,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (drag.img.active) drag.img.destroy();
        this.returningPieceIds.delete(pieceId);
        const latestItem = this.trayItems.find((it) => it.id === pieceId);
        if (latestItem && latestItem.img.active) {
          this.applyTrayItemVisibility(latestItem.img, pieceId);
        }
      },
    });
  }

  private spawnSnapSparkles(x: number, y: number): void {
    if (!this.dragLayer?.active) return;
    const key = this.scene.textures.exists('magic_star_4pt') ? 'magic_star_4pt' : 'sparkle_px';
    if (!this.scene.textures.exists(key)) return;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
      const dist = Phaser.Math.FloatBetween(18, 48);
      const sp = this.scene.add
        .image(x, y, key)
        .setScale(Phaser.Math.FloatBetween(0.22, 0.44))
        .setBlendMode(Phaser.BlendModes.ADD);
      this.dragLayer.add(sp);
      this.scene.tweens.add({
        targets: sp,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        scaleX: 0.05,
        scaleY: 0.05,
        angle: Phaser.Math.FloatBetween(-90, 90),
        duration: Phaser.Math.Between(280, 460),
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (sp.active) sp.destroy();
        },
      });
    }
  }

  private triggerPuzzleCompletion(): void {
    this.completedTriggered = true;
    this.callbacks.playSfx('sfx_level_complete', 0.72);

    if (this.dragLayer?.active) {
      const flash = this.scene.add
        .rectangle(
          this.boardX + this.boardW * 0.5,
          this.boardY + this.boardH * 0.5,
          this.boardW,
          this.boardH,
          0xfff3b0,
          0.65
        )
        .setBlendMode(Phaser.BlendModes.ADD);
      this.dragLayer.add(flash);
      this.scene.tweens.add({
        targets: flash,
        alpha: 0,
        duration: 750,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (flash.active) flash.destroy();
        },
      });

      for (let i = 0; i < 18; i++) {
        const sx = this.boardX + Math.random() * this.boardW;
        const sy = this.boardY + Math.random() * this.boardH;
        const timer = this.scene.time.delayedCall(i * 32, () => {
          if (this.root?.active) {
            this.spawnSnapSparkles(sx, sy);
          }
        });
        this.activeTimers.push(timer);
      }
    }

    const doneTimer = this.scene.time.delayedCall(920, () => {
      if (!this.root?.active) return;
      this.viewMode = 'overview';
      this.completedTriggered = false;
      this.resetPuzzleBoardState();
      this.callbacks.onPuzzleComplete();
    });
    this.activeTimers.push(doneTimer);
  }

  // =========================================================================
  // GLOBAL INPUT HANDLERS
  // =========================================================================

  private attachGlobalInput(): void {
    this.detachGlobalInput();

    this.pointerMoveListener = (pointer: Phaser.Input.Pointer) => {
      if (this.dragging && this.dragging.pointerId === pointer.id && this.dragging.img.active) {
        const worldPos = this.getPointerWorldPos(pointer);
        this.dragging.img.setPosition(
          worldPos.x + this.dragging.grabOffsetX,
          worldPos.y + this.dragging.grabOffsetY
        );
        return;
      }
      if (this.trayDragScroll && this.trayDragScroll.pointerId === pointer.id) {
        const worldPos = this.getPointerWorldPos(pointer);
        const dx = worldPos.x - this.trayDragScroll.startX;
        this.trayScrollX = Phaser.Math.Clamp(
          this.trayDragScroll.startScrollX - dx,
          0,
          this.trayMaxScrollX
        );
        this.layoutTrayItemPositions(false);
      }
    };

    this.pointerUpListener = (pointer: Phaser.Input.Pointer) => {
      if (this.iconCheat && this.iconCheat.pointerId === pointer.id) {
        const wasHeld = this.iconCheat.heldTriggered;
        this.cancelIconCheat();
        if (!wasHeld && this.viewMode === 'overview') {
          this.callbacks.onPuzzleDelta(10);
          this.pulseOverviewIcon(true);
        }
      }
      if (this.dragging && this.dragging.pointerId === pointer.id) {
        this.finishPieceDrag(pointer);
      }
      if (this.trayDragScroll && this.trayDragScroll.pointerId === pointer.id) {
        this.trayDragScroll = null;
      }
    };

    this.wheelListener = (_pointer, _objs, deltaX, deltaY) => {
      if (this.viewMode !== 'assembling') return;
      const d = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
      if (Math.abs(d) > 0.5) {
        this.trayScrollX = Phaser.Math.Clamp(this.trayScrollX + d * 0.7, 0, this.trayMaxScrollX);
        this.layoutTrayItemPositions(false);
      }
    };

    this.gameOutListener = () => {
      this.cancelIconCheat();
      this.trayDragScroll = null;
    };

    this.domCancelListener = () => {
      this.cancelIconCheat();
      this.trayDragScroll = null;
      if (this.dragging) {
        this.finishPieceDrag();
      }
    };

    this.scene.input.on('pointermove', this.pointerMoveListener);
    this.scene.input.on('pointerup', this.pointerUpListener);
    this.scene.input.on('pointerupoutside', this.pointerUpListener);
    this.scene.input.on('wheel', this.wheelListener);
    this.scene.input.on('gameout', this.gameOutListener);

    const canvas = this.scene.game?.canvas;
    if (canvas && this.domCancelListener) {
      canvas.addEventListener('touchcancel', this.domCancelListener);
      canvas.addEventListener('pointercancel', this.domCancelListener);
    }
  }

  private detachGlobalInput(): void {
    if (this.pointerMoveListener) {
      this.scene.input.off('pointermove', this.pointerMoveListener);
      this.pointerMoveListener = undefined;
    }
    if (this.pointerUpListener) {
      this.scene.input.off('pointerup', this.pointerUpListener);
      this.scene.input.off('pointerupoutside', this.pointerUpListener);
      this.pointerUpListener = undefined;
    }
    if (this.wheelListener) {
      this.scene.input.off('wheel', this.wheelListener);
      this.wheelListener = undefined;
    }
    if (this.gameOutListener) {
      this.scene.input.off('gameout', this.gameOutListener);
      this.gameOutListener = undefined;
    }
    if (this.keyDownListener) {
      window.removeEventListener('keydown', this.keyDownListener);
      this.keyDownListener = undefined;
    }
    if (this.domCancelListener) {
      const canvas = this.scene.game?.canvas;
      if (canvas) {
        canvas.removeEventListener('touchcancel', this.domCancelListener);
        canvas.removeEventListener('pointercancel', this.domCancelListener);
      }
      this.domCancelListener = undefined;
    }
  }
}
