import Phaser from 'phaser';
import { getViewportSafeInsets } from '../display';
import { getTranslations } from '../i18n';
import type { HudState } from '../types';

export const DUNGEON_PUZZLE_COLS = 8;
export const DUNGEON_PUZZLE_ROWS = 5;
export const DUNGEON_PUZZLE_TOTAL = DUNGEON_PUZZLE_COLS * DUNGEON_PUZZLE_ROWS; // 40

// Modal window (puzzle_win_complete.png) native 1920x1080 safe-zone geometry
const WIN_W = 1920;
const WIN_H = 1080;

// Inner stone cavity & tightly cropped puzzle_picture_complete.png (1529x728) inside 1920x1080 window
const BOARD_IN_WIN_X = 196;
const BOARD_IN_WIN_Y = 72;
const BOARD_W = 1529;
const BOARD_H = 728;
const CELL_W = BOARD_W / DUNGEON_PUZZLE_COLS; // 191.125
const CELL_H = BOARD_H / DUNGEON_PUZZLE_ROWS; // 145.6
const PIECE_PAD = 44; // extra canvas margin for protruding interlocking tabs
const PIECE_TEX_W = Math.ceil(CELL_W) + PIECE_PAD * 2; // 280
const PIECE_TEX_H = Math.ceil(CELL_H) + PIECE_PAD * 2; // 234
const PIECE_ORIGIN_X = (PIECE_PAD + CELL_W * 0.5) / PIECE_TEX_W;
const PIECE_ORIGIN_Y = (PIECE_PAD + CELL_H * 0.5) / PIECE_TEX_H;

// Bottom wooden piece tray inside 1920x1080 puzzle_win_complete.png
const TRAY_IN_WIN_X = 184;
const TRAY_IN_WIN_Y = 900;
const TRAY_IN_WIN_W = 1552;
const TRAY_IN_WIN_H = 130;

// Close button ("X") top-right, Hint button ("H") mirrored top-left, & scroll arrows inside 1920x1080 window
const EXIT_BTN_IN_WIN_CX = 1842.5;
const EXIT_BTN_IN_WIN_CY = 75;
const EXIT_BTN_IN_WIN_SIZE = 82;
const HINT_BTN_IN_WIN_CX = WIN_W - EXIT_BTN_IN_WIN_CX; // 77.5 (mirrored top-left)
const HINT_BTN_IN_WIN_CY = EXIT_BTN_IN_WIN_CY; // 75
const HINT_BTN_IN_WIN_SIZE = EXIT_BTN_IN_WIN_SIZE; // 82
const ARROW_LEFT_IN_WIN_CX = 82;
const ARROW_RIGHT_IN_WIN_CX = 1838;
const ARROW_IN_WIN_CY = 965;
const ARROW_IN_WIN_W = 88;
const ARROW_IN_WIN_H = 122;

// Normalized bas-relief rectangle inside dungeon_puzzle_start.jpg (2688x1512) and dungeon_puzzle_finish.jpg (2560x1440)
const BG_RELIEF_NORM_W = 1672 / 2560;
const BG_RELIEF_NORM_H = 768 / 1440;
const BG_RELIEF_NORM_CX = 0.5;
const BG_RELIEF_NORM_CY = 684 / 1440;

// Unplaced piece brightness multiplier (+80% brightness)
const UNPLACED_BRIGHTNESS_MULT = 1.8;

const BOARD_CAVITY_TEX_KEY = 'dungeon_jp_board_cavities_v2';
const HINT_BTN_TEX_KEY = 'dungeon_jp_btn_hint_v1';
const pieceTexKey = (id: number): string => `dungeon_jp_piece_v2_${id}`;
const pieceBrightTexKey = (id: number): string => `dungeon_jp_piece_bright_v2_${id}`;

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
  onBackToTitle: () => void;
}

// Deterministic interlocking jigsaw tab map for 8x5 = 40 pieces
const PIECE_EDGES: JigsawEdges[] = (() => {
  // Horizontal seams between row r and r+1 (4 rows of 8 seams)
  const hSeams: number[][] = [];
  for (let r = 0; r < DUNGEON_PUZZLE_ROWS - 1; r++) {
    const row: number[] = [];
    for (let c = 0; c < DUNGEON_PUZZLE_COLS; c++) {
      const hash = ((r * 31 + c * 17 + 7) * 1103515245 + 12345) & 0x7fffffff;
      row.push(hash % 2 === 0 ? 1 : -1);
    }
    hSeams.push(row);
  }
  // Vertical seams between col c and c+1 (5 rows of 7 seams)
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

/**
 * Traces a classic interlocking jigsaw edge from (x0, y0) to (x1, y1).
 * `dir === 0` draws a straight edge; `+1` protrudes to the left-normal (outward when tracing CW),
 * `-1` indents inward.
 */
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
  // Outward normal for clockwise rectangle traversal (top: L->R => normal (0, -1))
  const nx = uy * dir;
  const ny = -ux * dir;

  const pt = (t: number, n: number): [number, number] => [
    x0 + dx * t + nx * n,
    y0 + dy * t + ny * n,
  ];

  const d = tabDepth;
  // Smooth classic jigsaw knob profile (neck + round head)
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
  private animElapsed = 0;

  private hudState?: HudState;
  private vw = 1280;
  private vh = 720;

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
  private assembleBtn?: Phaser.GameObjects.Container;

  // Tap (+10) / Hold (-10) state for puzzle counter icon
  private iconCheat: { pointerId: number; heldTriggered: boolean } | null = null;
  private iconHoldTimer?: Phaser.Time.TimerEvent;
  private iconRepeatTimer?: Phaser.Time.TimerEvent;

  // Puzzle assembly mode state
  private assembling = false;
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
  private trayMaskGfx?: Phaser.GameObjects.Graphics;
  private trayMask?: Phaser.Display.Masks.GeometryMask;
  private trayItems: TrayItem[] = [];
  private trayLeftX = 0;
  private trayTopY = 0;
  private trayInnerW = 0;
  private trayH = 0;
  private traySlotStep = 100;
  private trayPieceScale = 0.5;
  private trayCenterY = 0;
  private assemblyCountText?: Phaser.GameObjects.Text;
  private assemblyPill?: {
    container: Phaser.GameObjects.Container;
    pillBg: Phaser.GameObjects.NineSlice;
    icon: Phaser.GameObjects.Image;
    countText: Phaser.GameObjects.Text;
    pillScale: number;
    pillRightX: number;
    pillCy: number;
  };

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
    return this.assembling;
  }

  public getPlacedCount(): number {
    return this.placedSet.size;
  }

  public getLooseCount(): number {
    return this.loosePieces.size;
  }

  public openAssemblyBoard(): void {
    if (!this.hudState || this.hudState.dungeonPuzzleCompleted) return;
    if (this.assembling) return;
    this.assembling = true;
    this.completedTriggered = false;
    if (this.initialTrayOrder.length === 0 && this.placedSet.size === 0 && this.loosePieces.size === 0) {
      this.resetPuzzleBoardState();
    }
    this.render(this.hudState, this.vw, this.vh);
  }

  public closeAssemblyBoard(): void {
    if (!this.assembling) return;
    this.assembling = false;
    if (this.hudState) {
      this.render(this.hudState, this.vw, this.vh);
    }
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
    // Fisher-Yates shuffle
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
    const prevLang = this.hudState?.language;
    const prevCount = this.hudState?.dungeonPuzzles ?? 0;
    this.hudState = hudState;

    if (hudState.dungeonPuzzleCompleted && !prevCompleted) {
      this.assembling = false;
      this.resetPuzzleBoardState();
      return false; // request full re-render
    }
    if (prevLang && prevLang !== hudState.language) {
      return false; // re-render for new language
    }
    if (this.assembling) {
      // Keep active puzzle board intact
      return true;
    }
    // Overview mode: if threshold crossed 40, re-render to show/hide Assemble button cleanly
    const wasReady = prevCount >= DUNGEON_PUZZLE_TOTAL;
    const isReady = hudState.dungeonPuzzles >= DUNGEON_PUZZLE_TOTAL;
    if (wasReady !== isReady) {
      return false;
    }
    this.updateOverviewCounters(hudState.dungeonPuzzles);
    return true;
  }

  public destroy(): void {
    this.cancelIconCheat();
    this.detachGlobalInput();
    this.dragging = null;
    this.returningPieceIds.clear();
    this.trayDragScroll = null;
    this.torchGlows = [];
    this.overviewPill = undefined;
    this.centerCounterText = undefined;
    this.assembleBtn = undefined;
    this.boardLayer = undefined;
    this.looseBoardLayer = undefined;
    for (const lp of this.loosePieces.values()) {
      lp.img = undefined;
    }
    this.dragLayer = undefined;
    this.trayItemsContainer = undefined;
    this.trayItems = [];
    this.assemblyCountText = undefined;
    this.assemblyPill = undefined;
    if (this.trayMask) {
      this.trayMask.destroy();
      this.trayMask = undefined;
    }
    if (this.trayMaskGfx?.active) {
      this.trayMaskGfx.destroy();
    }
    this.trayMaskGfx = undefined;
    if (this.root?.active) {
      this.root.destroy(true);
    }
    this.root = undefined;
  }

  public resetSessionOnExit(): void {
    this.assembling = false;
    this.completedTriggered = false;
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

    if (this.assembleBtn?.active && !this.assembling) {
      const hovered = Boolean(this.assembleBtn.getData('hovered'));
      const pressed = Boolean(this.assembleBtn.getData('pressed'));
      if (!hovered && !pressed && !this.scene.tweens.isTweening(this.assembleBtn)) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
        this.assembleBtn.setScale(0.985 + pulse * 0.05);
      }
    }
  }

  public render(hudState: HudState, vw: number, vh: number): void {
    this.hudState = hudState;
    this.vw = vw;
    this.vh = vh;
    this.destroy();

    if (hudState.dungeonPuzzleCompleted) {
      this.assembling = false;
    }

    this.root = this.scene.add.container(0, 0);
    this.parent.add(this.root);

    if (this.assembling) {
      this.renderPuzzleAssembly(hudState, vw, vh);
    } else {
      this.renderOverview(hudState, vw, vh);
    }

    this.attachGlobalInput();
  }

  private computeDungeonLayout(
    vw: number,
    vh: number,
    imgW: number,
    imgH: number
  ): {
    modalCx: number;
    modalCy: number;
    winScale: number;
    winDispW: number;
    winDispH: number;
    winLeft: number;
    winTop: number;
    bgX: number;
    bgY: number;
    bgScale: number;
    dispW: number;
    dispH: number;
    reliefCx: number;
    reliefCy: number;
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

    // Target center & size of the bas-relief cavity inside the 1920x1080 modal window
    const targetReliefCx = winLeft + (BOARD_IN_WIN_X + BOARD_W * 0.5) * winScale;
    const targetReliefCy = winTop + (BOARD_IN_WIN_Y + BOARD_H * 0.5) * winScale;
    const targetReliefW = BOARD_W * winScale;
    const targetReliefH = BOARD_H * winScale;

    // Scale background so its bas-relief matches the modal board's exact size & position,
    // while guaranteeing full viewport coverage (zero black bars) on every aspect ratio.
    const safeImgW = Math.max(1, imgW);
    const safeImgH = Math.max(1, imgH);
    const scaleForW = targetReliefW / (safeImgW * BG_RELIEF_NORM_W);
    const scaleForH = targetReliefH / (safeImgH * BG_RELIEF_NORM_H);
    const idealBgScale = (scaleForW + scaleForH) * 0.5;
    const minCoverScale = Math.max(vw / safeImgW, vh / safeImgH);
    const bgScale = Math.max(idealBgScale, minCoverScale);

    const dispW = safeImgW * bgScale;
    const dispH = safeImgH * bgScale;

    const idealBgX = targetReliefCx - (BG_RELIEF_NORM_CX - 0.5) * dispW;
    const idealBgY = targetReliefCy - (BG_RELIEF_NORM_CY - 0.5) * dispH;
    const bgX = Phaser.Math.Clamp(idealBgX, vw - dispW * 0.5, dispW * 0.5);
    const bgY = Phaser.Math.Clamp(idealBgY, vh - dispH * 0.5, dispH * 0.5);

    const reliefCx = bgX + (BG_RELIEF_NORM_CX - 0.5) * dispW;
    const reliefCy = bgY + (BG_RELIEF_NORM_CY - 0.5) * dispH;

    return {
      modalCx,
      modalCy,
      winScale,
      winDispW,
      winDispH,
      winLeft,
      winTop,
      bgX,
      bgY,
      bgScale,
      dispW,
      dispH,
      reliefCx,
      reliefCy,
    };
  }

  private renderOverview(hudState: HudState, vw: number, vh: number): void {
    const root = this.root!;
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;
    const t = getTranslations(hudState.language);

    root.add(this.scene.add.rectangle(cx, cy, vw, vh, 0x0d0b0a, 1));

    const bgKey = hudState.dungeonPuzzleCompleted ? 'dungeon_puzzle_finish' : 'dungeon_puzzle_start';
    let reliefCx = cx;
    let reliefCy = cy;
    if (this.scene.textures.exists(bgKey)) {
      const bgImg = this.scene.add.image(cx, cy, bgKey).setOrigin(0.5, 0.5);
      const imgW = bgImg.width || 2560;
      const imgH = bgImg.height || 1440;
      const layout = this.computeDungeonLayout(vw, vh, imgW, imgH);
      bgImg.setPosition(layout.bgX, layout.bgY).setScale(layout.bgScale);
      root.add(bgImg);
      this.addTorchGlows(root, layout.bgX, layout.bgY, layout.dispW, layout.dispH);
      reliefCx = layout.reliefCx;
      reliefCy = layout.reliefCy;
    }

    // Top-right HUD: Puzzle Counter Pill + Exit Button
    const metrics = this.callbacks.computeTopHudMetrics(vw, vh, compact);
    const backBtn = this.callbacks.makeBackButton(vw, vh, compact, () => {
      this.callbacks.playSfx('sfx_click', 0.5);
      this.callbacks.onBackToTitle();
    });
    root.add(backBtn);

    this.buildOverviewPuzzlePill(root, metrics, hudState.dungeonPuzzles);

    // Center of the ruined bas-relief (only when not yet completed)
    if (!hudState.dungeonPuzzleCompleted) {
      reliefCx = Phaser.Math.Clamp(reliefCx, vw * 0.25, vw * 0.75);
      reliefCy = Phaser.Math.Clamp(reliefCy, vh * 0.3, vh * 0.62);
      const ready = hudState.dungeonPuzzles >= DUNGEON_PUZZLE_TOTAL;

      const badgeW = compact ? 156 : 196;
      const badgeH = compact ? 52 : 64;
      const badgeY = ready ? reliefCy - (compact ? 30 : 38) : reliefCy;

      const badgeContainer = this.scene.add.container(reliefCx, badgeY);
      const badgeBg = this.scene.add.graphics();
      badgeBg.fillStyle(0x161210, 0.78);
      badgeBg.fillRoundedRect(-badgeW * 0.5, -badgeH * 0.5, badgeW, badgeH, badgeH * 0.5);
      badgeBg.lineStyle(2.5, ready ? 0xffd54f : 0xc8b08a, ready ? 0.92 : 0.65);
      badgeBg.strokeRoundedRect(-badgeW * 0.5, -badgeH * 0.5, badgeW, badgeH, badgeH * 0.5);
      badgeContainer.add(badgeBg);

      const iconSize = compact ? 30 : 38;
      if (this.scene.textures.exists('dungeon_puzzle_icon')) {
        const miniIcon = this.scene.add
          .image(-badgeW * 0.27, 0, 'dungeon_puzzle_icon')
          .setDisplaySize(iconSize, iconSize);
        badgeContainer.add(miniIcon);
      }

      const counterText = this.scene.add
        .text(compact ? 16 : 20, 0, `${hudState.dungeonPuzzles}/${DUNGEON_PUZZLE_TOTAL}`, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${compact ? 24 : 30}px`,
          color: ready ? '#ffe478' : '#f7f1e1',
          stroke: '#1b120b',
          strokeThickness: 5,
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5, 0.5);
      badgeContainer.add(counterText);
      this.centerCounterText = counterText;
      root.add(badgeContainer);

      if (ready) {
        const btnW = compact ? 168 : 214;
        const btnH = Math.round(btnW * (160 / 431));
        const btnY = badgeY + badgeH * 0.5 + btnH * 0.5 + (compact ? 12 : 16);
        const assembleBtn = this.callbacks.makeGlossyButton(
          'btn_menu_play',
          btnW,
          btnH,
          t.dungeonAssemble,
          () => {
            this.callbacks.playSfx('sfx_click', 0.55);
            this.openAssemblyBoard();
          }
        );
        assembleBtn.setPosition(reliefCx, btnY);
        this.assembleBtn = assembleBtn;
        root.add(assembleBtn);
      }
    }
  }

  private addTorchGlows(
    root: Phaser.GameObjects.Container,
    cx: number,
    cy: number,
    dispW: number,
    dispH: number
  ): void {
    if (!this.scene.textures.exists('checkpoint_glow')) return;
    const normScale = dispW / 1920;
    const spots = [
      { nx: 0.096, ny: 0.357, r: 148, alpha: 0.36 },
      { nx: 0.904, ny: 0.359, r: 148, alpha: 0.36 },
    ];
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
        phase: i * 2.1,
        speed: 3.4 + i * 0.6,
      });
    });
  }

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
      if (!this.iconCheat || this.iconCheat.pointerId !== pointerId || this.assembling) {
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
            this.assembling ||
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
  // PUZZLE ASSEMBLY VIEW (40 interlocking jigsaw pieces)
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

    // Outer dark carved border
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

    // Inner recessed warm amber-wood face (matches rustic wooden plaque of puzzle_btn_exit.png)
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

    // Subtle horizontal wood grain streaks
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

    // Bold pale carved wooden "H" letter matching the carved pale "X" style
    ctx.save();
    ctx.font = "400 138px 'Baloo Cyrillic', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Carved recess shadow
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3d1c07';
    ctx.strokeText('H', size * 0.5, size * 0.525);
    // Warm cream wood fill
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
    const artKey = this.scene.textures.exists('puzzle_picture_complete')
      ? 'puzzle_picture_complete'
      : 'dungeon_puzzle_finish';
    if (!this.scene.textures.exists(artKey)) return;
    const srcImg = this.scene.textures.get(artKey).getSourceImage() as CanvasImageSource;
    if (!srcImg) return;

    const tabDepthH = CELL_H * 0.24;
    const tabDepthV = CELL_W * 0.16;

    // 1. Subtle recessed jigsaw slot lines drawn transparently over the stone cavity of puzzle_win_complete.png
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
            ctx.strokeStyle = 'rgba(22, 16, 11, 0.34)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        }
        boardTex.refresh();
        boardTex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // 2. Individual 40 interlocking jigsaw piece textures sliced from cropped puzzle_picture_complete.png (1529x728)
    //    Generate both natural (for placed pieces) and +80% brightened (for unplaced tray/loose/dragged pieces).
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
            ctx.drawImage(srcImg, PIECE_PAD - c * CELL_W, PIECE_PAD - r * CELL_H, BOARD_W, BOARD_H);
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
            ctx.drawImage(srcImg, PIECE_PAD - c * CELL_W, PIECE_PAD - r * CELL_H, BOARD_W, BOARD_H);
            ctx.restore();

            // Apply deterministic +80% brightness boost directly on RGB channels (cross-browser safe)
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

            // Subtle warm bevel highlight & crisp dark outline so unplaced pieces stay sharp and readable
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

    // 1. Initial Dungeon cave background behind the modal (aligned to 1920x1080 safe-zone bas-relief)
    const bgKey = 'dungeon_puzzle_start';
    let layout = this.computeDungeonLayout(vw, vh, 2688, 1512);
    if (this.scene.textures.exists(bgKey)) {
      const bgImg = this.scene.add.image(cx, cy, bgKey).setOrigin(0.5, 0.5);
      const imgW = bgImg.width || 2688;
      const imgH = bgImg.height || 1512;
      layout = this.computeDungeonLayout(vw, vh, imgW, imgH);
      bgImg.setPosition(layout.bgX, layout.bgY).setScale(layout.bgScale);
      root.add(bgImg);
      this.addTorchGlows(root, layout.bgX, layout.bgY, layout.dispW, layout.dispH);
    }

    // 2. Full-screen 50% transparent black backdrop behind the 1920x1080 modal window
    const backdrop = this.scene.add
      .rectangle(cx, cy, vw, vh, 0x000000, 0.5)
      .setOrigin(0.5, 0.5)
      .setInteractive();
    root.add(backdrop);

    // 3. 1920x1080 modal window scaled to fill the exact 1920x1080 safe zone across all aspect ratios
    const { modalCx, modalCy, winScale, winDispW, winDispH, winLeft, winTop } = layout;

    if (this.scene.textures.exists('puzzle_win_complete')) {
      const winImg = this.scene.add
        .image(modalCx, modalCy, 'puzzle_win_complete')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(winDispW, winDispH);
      root.add(winImg);
    }

    // 4. Inner stone board geometry mapped exactly to puzzle_win_complete.png
    this.boardScale = winScale;
    this.boardX = winLeft + BOARD_IN_WIN_X * winScale;
    this.boardY = winTop + BOARD_IN_WIN_Y * winScale;
    this.boardW = BOARD_W * winScale;
    this.boardH = BOARD_H * winScale;

    // Board layer: subtle jigsaw cavity lines + locked (snapped) pieces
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

    // Loose board layer: unlocked pieces dropped anywhere inside the board area (rendered above locked pieces)
    const looseBoardLayer = this.scene.add.container(0, 0);
    this.looseBoardLayer = looseBoardLayer;
    root.add(looseBoardLayer);
    for (const lp of this.loosePieces.values()) {
      this.addLoosePieceSprite(lp);
    }

    // 5. Bottom wooden piece tray mapped directly inside puzzle_win_complete.png's wooden trough
    this.trayLeftX = winLeft + TRAY_IN_WIN_X * winScale;
    this.trayTopY = winTop + TRAY_IN_WIN_Y * winScale;
    this.trayInnerW = TRAY_IN_WIN_W * winScale;
    this.trayH = TRAY_IN_WIN_H * winScale;
    this.trayCenterY = this.trayTopY + this.trayH * 0.5;

    // Interactive background inside wooden tray for horizontal drag-scrolling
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

    // Container holding unplaced puzzle pieces inside the wooden tray
    const trayItemsContainer = this.scene.add.container(0, 0);
    this.trayItemsContainer = trayItemsContainer;
    root.add(trayItemsContainer);

    // 6. Left & right wooden scroll arrow buttons flanking the wooden tray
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

    // 7. Hint button ("H", top-left mirrored to "X") & Close button ("X", top-right) of the 1920x1080 window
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

    // Populate tray pieces sized cleanly inside the wooden tray (matches puzzle_win_start_example.jpg)
    const maxPieceH = this.trayH * 0.84;
    const targetSlots = portrait ? 7 : compact ? 9 : 13;
    const slotW = this.trayInnerW / targetSlots;
    const maxPieceW = Math.max(28, slotW * 0.94);
    this.trayPieceScale = Math.min(maxPieceW / PIECE_TEX_W, maxPieceH / PIECE_TEX_H);
    this.traySlotStep = slotW;
    this.rebuildTrayItems();

    // Drag layer on top of everything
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
    if (!this.assembling || this.completedTriggered) return false;
    const unplaced: number[] = [];
    for (let id = 0; id < DUNGEON_PUZZLE_TOTAL; id++) {
      if (!this.placedSet.has(id)) {
        unplaced.push(id);
      }
    }
    if (unplaced.length === 0) return false;

    const pieceId = unplaced[Math.floor(Math.random() * unplaced.length)];

    // Cancel drag if the randomly chosen piece is currently being dragged
    if (this.dragging && this.dragging.id === pieceId) {
      if (this.dragging.img.active) this.dragging.img.destroy();
      this.dragging = null;
    }

    // Determine starting screen position & scale for smooth flight into target slot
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
    this.updateAssemblyCounter(this.trayOrder.length);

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
          if (this.assembling && this.boardLayer?.active) {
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
    if (this.scene.textures.exists('puzzle_btn_exit')) {
      const img = this.scene.add
        .image(0, 0, 'puzzle_btn_exit')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(displaySize, displaySize);
      c.add(img);
    } else {
      const g = this.scene.add.graphics();
      g.fillStyle(0xb93829, 1);
      g.fillRoundedRect(-displaySize * 0.5, -displaySize * 0.5, displaySize, displaySize, 8);
      c.add(g);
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
      this.callbacks.playSfx('sfx_click', 0.5);
      this.closeAssemblyBoard();
    });
    c.on('pointerout', () => {
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Quad.easeOut' });
    });
    return c;
  }

  private updateAssemblyCounter(_remaining: number): void {
    // Remaining piece count is reflected directly by the pieces inside the wooden tray
  }

  private makeTrayArrowButton(
    x: number,
    y: number,
    w: number,
    h: number,
    dir: -1 | 1
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(x, y);
    const texKey = dir < 0 ? 'puzzle_btn_arrow_left' : 'puzzle_btn_arrow_right';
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
    c.setSize(Math.max(44, Math.round(w * 1.15)), Math.max(44, Math.round(h * 1.1)));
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

    // Generous touch-friendly hit rectangle in unscaled texture coordinates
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
    const halfW = (PIECE_TEX_W * this.trayPieceScale) * 0.5;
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
      // Case 1: Close to its correct final slot -> snap & lock permanently!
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
      this.updateAssemblyCounter(this.trayOrder.length);

      if (this.placedSet.size >= DUNGEON_PUZZLE_TOTAL && !this.completedTriggered) {
        this.triggerPuzzleCompletion();
      }
      return;
    }

    if (this.isInsideBoard(dropX, dropY)) {
      // Case 2: Dropped inside the puzzle board area -> leave piece freely on the board!
      const padX = Math.min(cellDispW * 0.35, this.boardW * 0.15);
      const padY = Math.min(cellDispH * 0.35, this.boardH * 0.15);
      const placeX = Phaser.Math.Clamp(dropX, this.boardX + padX, this.boardX + this.boardW - padX);
      const placeY = Phaser.Math.Clamp(dropY, this.boardY + padY, this.boardY + this.boardH - padY);
      const normX = this.boardW > 0 ? (placeX - this.boardX) / this.boardW : 0.5;
      const normY = this.boardH > 0 ? (placeY - this.boardY) / this.boardH : 0.5;

      // Re-insert into Map so the most recently dropped piece renders on top
      this.loosePieces.delete(pieceId);
      const lp: LooseBoardPiece = { id: pieceId, normX, normY };
      this.loosePieces.set(pieceId, lp);

      if (drag.source === 'tray') {
        this.syncTrayOrderFromInitial();
        this.rebuildTrayItems();
        this.updateAssemblyCounter(this.trayOrder.length);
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

    // Case 3: Dropped outside the puzzle board area -> return to its original slot in the bottom tray!
    this.loosePieces.delete(pieceId);
    this.syncTrayOrderFromInitial();
    this.returningPieceIds.add(pieceId);
    this.rebuildTrayItems();
    this.updateAssemblyCounter(this.trayOrder.length);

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

    // Celebratory golden flash & sparkles across the restored bas-relief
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
        this.scene.time.delayedCall(i * 32, () => {
          if (this.root?.active) {
            this.spawnSnapSparkles(sx, sy);
          }
        });
      }
    }

    this.scene.time.delayedCall(920, () => {
      if (!this.root?.active) return;
      this.assembling = false;
      this.completedTriggered = false;
      this.resetPuzzleBoardState();
      this.callbacks.onPuzzleComplete();
    });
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
        if (!wasHeld && !this.assembling) {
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
      if (!this.assembling) return;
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
