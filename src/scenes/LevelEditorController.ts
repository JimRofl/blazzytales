import Phaser from 'phaser';
import { getViewportSafeInsets } from '../display';
import { getTranslations } from '../i18n';
import type {
  ArmadilloDef,
  BatDef,
  EarthPlatformDef,
  EchidnaDef,
  HedgehogDef,
  LevelDef,
  MovingPlatformDef,
  MushroomDef,
  PointDef,
  RetractableSpikeDef,
  RockDropperDef,
} from '../levels';
import type { HudState } from '../types';

export type EditorToolId =
  | 'earth'
  | 'moving'
  | 'mushroom'
  | 'spike'
  | 'rock'
  | 'checkpoint'
  | 'spawn'
  | 'key'
  | 'door'
  | 'star'
  | 'hedgehog'
  | 'bat'
  | 'armadillo'
  | 'echidna'
  | 'eraser';

interface SavedCustomLevel {
  version: number;
  bgIndex: number;
  cells: Record<string, EditorToolId>;
}

export interface LevelEditorHost {
  makeBackButton: (
    vw: number,
    vh: number,
    compact: boolean,
    onClick: () => void
  ) => Phaser.GameObjects.Container;
  computeTopHudMetrics: (
    vw: number,
    vh: number,
    compact: boolean
  ) => {
    insets: ReturnType<typeof getViewportSafeInsets>;
    hudMarginTop: number;
    hudMarginRight: number;
    hudControlH: number;
    coinBarGap: number;
    backBtnX: number;
    hudRowY: number;
  };
  playSfx: (key: string, volume?: number) => void;
  showToast: (message: string, color?: string) => void;
  onTestLevel: (level: LevelDef) => void;
  onBackToSelector: () => void;
}

const STORAGE_KEY = 'dragon_leap_custom_level_v1';
const GRID_COLS = 32;
const GRID_ROWS = 16;
const CELL_W = 118;
const CELL_H = 60;
const WORLD_W = GRID_COLS * CELL_W;
const WORLD_H = GRID_ROWS * CELL_H;
const BG_COUNT = 8;

const TOOL_ORDER: EditorToolId[] = [
  'earth',
  'moving',
  'mushroom',
  'spike',
  'rock',
  'checkpoint',
  'spawn',
  'key',
  'door',
  'star',
  'hedgehog',
  'bat',
  'armadillo',
  'echidna',
  'eraser',
];

const VALID_TOOLS = new Set<string>(TOOL_ORDER);

let memorySavedLevel: SavedCustomLevel | null = null;

function createStarterTemplate(): SavedCustomLevel {
  const cells: Record<string, EditorToolId> = {};
  // Starting ground (cols 0..4, row 13)
  for (let c = 0; c <= 4; c++) cells[`${c},13`] = 'earth';
  cells['1,12'] = 'spawn';
  cells['3,12'] = 'mushroom';

  // Mid elevated ledge (cols 5..7, row 10)
  for (let c = 5; c <= 7; c++) cells[`${c},10`] = 'earth';
  cells['6,9'] = 'hedgehog';
  cells['6,8'] = 'star';

  // Moving platform gap
  cells['8,10'] = 'moving';

  // Key & checkpoint island (cols 11..13, row 10)
  for (let c = 11; c <= 13; c++) cells[`${c},10`] = 'earth';
  cells['11,9'] = 'checkpoint';
  cells['12,9'] = 'key';

  // Exit platform (cols 15..17, row 11)
  for (let c = 15; c <= 17; c++) cells[`${c},11`] = 'earth';
  cells['16,10'] = 'door';

  return {
    version: 1,
    bgIndex: 1,
    cells,
  };
}

function loadSavedCustomLevel(): SavedCustomLevel {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedCustomLevel>;
        if (parsed && typeof parsed === 'object' && parsed.cells && typeof parsed.cells === 'object') {
          const cleanCells: Record<string, EditorToolId> = {};
          for (const [k, v] of Object.entries(parsed.cells)) {
            if (typeof v === 'string' && VALID_TOOLS.has(v) && v !== 'eraser') {
              const [cs, rs] = k.split(',');
              const col = Number(cs);
              const row = Number(rs);
              if (
                Number.isInteger(col) &&
                Number.isInteger(row) &&
                col >= 0 &&
                col < GRID_COLS &&
                row >= 0 &&
                row < GRID_ROWS
              ) {
                cleanCells[`${col},${row}`] = v as EditorToolId;
              }
            }
          }
          const bgIdx =
            typeof parsed.bgIndex === 'number' && Number.isFinite(parsed.bgIndex)
              ? Phaser.Math.Clamp(Math.floor(parsed.bgIndex), 1, BG_COUNT)
              : 1;
          return { version: 1, bgIndex: bgIdx, cells: cleanCells };
        }
      }
    }
  } catch {
    // Ignore storage errors in sandboxed iframes
  }
  if (memorySavedLevel) {
    return {
      version: 1,
      bgIndex: memorySavedLevel.bgIndex,
      cells: { ...memorySavedLevel.cells },
    };
  }
  return createStarterTemplate();
}

function saveCustomLevelToStorage(data: SavedCustomLevel): void {
  const snapshot: SavedCustomLevel = {
    version: 1,
    bgIndex: data.bgIndex,
    cells: { ...data.cells },
  };
  memorySavedLevel = snapshot;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    }
  } catch {
    // Ignore storage errors
  }
}

export class LevelEditorController {
  private readonly scene: Phaser.Scene;
  private readonly overlayContainer: Phaser.GameObjects.Container;
  private readonly host: LevelEditorHost;

  private bgIndex = 1;
  private cells: Map<string, EditorToolId> = new Map();
  private selectedTool: EditorToolId = 'earth';
  private panMode = false;

  // Camera state in world coordinates (top-left of visible workspace)
  private camX = 0;
  private camY = 180;
  private viewZoom = 0.72;

  // Layout bounds for the workspace viewport
  private workLeft = 0;
  private workTop = 64;
  private workW = 1280;
  private workH = 540;
  private lastVw = 1280;
  private lastVh = 720;
  private lastCompact = false;
  private lastHudState: HudState | null = null;

  // Active display objects
  private rootContainer?: Phaser.GameObjects.Container;
  private bgImg?: Phaser.GameObjects.Image;
  private worldContainer?: Phaser.GameObjects.Container;
  private gridGfx?: Phaser.GameObjects.Graphics;
  private itemsContainer?: Phaser.GameObjects.Container;
  private hoverGfx?: Phaser.GameObjects.Graphics;
  private hoverCell: { col: number; row: number } | null = null;
  private statusText?: Phaser.GameObjects.Text;
  private bgBtnLabel?: Phaser.GameObjects.Text;
  private panBtnBg?: Phaser.GameObjects.Graphics;
  private panBtnLabel?: Phaser.GameObjects.Text;
  private panBtnSize = { w: 72, h: 36 };
  private paletteButtons: Map<
    EditorToolId,
    { bg: Phaser.GameObjects.Graphics; badge?: Phaser.GameObjects.Text; w: number; h: number }
  > = new Map();

  // Pointer interaction state
  private activePointerId: number | null = null;
  private isDraggingPan = false;
  private isDraggingPaint = false;
  private dragStartScreenX = 0;
  private dragStartScreenY = 0;
  private dragStartCamX = 0;
  private dragStartCamY = 0;
  private lastPaintedKey: string | null = null;

  // Keyboard panning
  private keysBound = false;
  private heldPanKeys = new Set<string>();
  private holdPanDirX = 0;
  private holdPanDirY = 0;

  // DOM wheel listener
  private wheelListener?: (e: WheelEvent) => void;
  private contextMenuListener?: (e: MouseEvent) => void;

  constructor(
    scene: Phaser.Scene,
    overlayContainer: Phaser.GameObjects.Container,
    host: LevelEditorHost
  ) {
    this.scene = scene;
    this.overlayContainer = overlayContainer;
    this.host = host;

    const loaded = loadSavedCustomLevel();
    this.bgIndex = loaded.bgIndex;
    this.cells = new Map(Object.entries(loaded.cells));
  }

  public isActive(): boolean {
    return Boolean(this.rootContainer?.active);
  }

  public destroy(): void {
    this.unbindRuntimeListeners();
    this.rootContainer = undefined;
    this.bgImg = undefined;
    this.worldContainer = undefined;
    this.gridGfx = undefined;
    this.itemsContainer = undefined;
    this.hoverGfx = undefined;
    this.statusText = undefined;
    this.bgBtnLabel = undefined;
    this.panBtnBg = undefined;
    this.panBtnLabel = undefined;
    this.paletteButtons.clear();
    this.activePointerId = null;
    this.isDraggingPan = false;
    this.isDraggingPaint = false;
    this.holdPanDirX = 0;
    this.holdPanDirY = 0;
    this.heldPanKeys.clear();
  }

  public resetViewOnClose(): void {
    this.unbindRuntimeListeners();
    this.activePointerId = null;
    this.isDraggingPan = false;
    this.isDraggingPaint = false;
    this.holdPanDirX = 0;
    this.holdPanDirY = 0;
    this.heldPanKeys.clear();
    this.hoverCell = null;
  }

  public refreshBackground(): void {
    if (!this.bgImg?.active) return;
    const key = this.getBgTextureKey();
    if (this.scene.textures.exists(key)) {
      this.bgImg.setTexture(key);
      this.fitBackgroundImage();
    }
  }

  private getBgTextureKey(): string {
    const desired = `bg_level_${this.bgIndex}`;
    return this.scene.textures.exists(desired) ? desired : 'bg_level_1';
  }

  private fitBackgroundImage(): void {
    if (!this.bgImg?.active) return;
    const iw = this.bgImg.width || 1280;
    const ih = this.bgImg.height || 720;
    const scale = Math.max(this.lastVw / iw, this.lastVh / ih);
    this.bgImg.setPosition(this.lastVw * 0.5, this.lastVh * 0.5).setScale(scale);
  }

  public update(dt: number): void {
    if (!this.rootContainer?.active) return;
    let dx = this.holdPanDirX;
    let dy = this.holdPanDirY;
    if (this.heldPanKeys.has('ArrowLeft') || this.heldPanKeys.has('KeyA')) dx -= 1;
    if (this.heldPanKeys.has('ArrowRight') || this.heldPanKeys.has('KeyD')) dx += 1;
    if (this.heldPanKeys.has('ArrowUp') || this.heldPanKeys.has('KeyW')) dy -= 1;
    if (this.heldPanKeys.has('ArrowDown') || this.heldPanKeys.has('KeyS')) dy += 1;
    if (dx !== 0 || dy !== 0) {
      const speed = 640 / Math.max(0.45, this.viewZoom);
      this.panBy(dx * speed * dt, dy * speed * dt);
    }
  }

  private panBy(deltaWorldX: number, deltaWorldY: number): void {
    const visW = this.workW / this.viewZoom;
    const visH = this.workH / this.viewZoom;
    const maxCamX = Math.max(0, WORLD_W - visW);
    const maxCamY = Math.max(0, WORLD_H - visH);
    this.camX = Phaser.Math.Clamp(this.camX + deltaWorldX, 0, maxCamX);
    this.camY = Phaser.Math.Clamp(this.camY + deltaWorldY, 0, maxCamY);
    this.syncWorldTransform();
  }

  private syncWorldTransform(): void {
    if (!this.worldContainer?.active) return;
    this.worldContainer.setPosition(
      Math.round(this.workLeft - this.camX * this.viewZoom),
      Math.round(this.workTop - this.camY * this.viewZoom)
    );
    this.worldContainer.setScale(this.viewZoom);
  }

  private screenToGrid(sx: number, sy: number): { col: number; row: number } | null {
    if (
      sx < this.workLeft ||
      sx > this.workLeft + this.workW ||
      sy < this.workTop ||
      sy > this.workTop + this.workH
    ) {
      return null;
    }
    const wx = this.camX + (sx - this.workLeft) / this.viewZoom;
    const wy = this.camY + (sy - this.workTop) / this.viewZoom;
    const col = Math.floor(wx / CELL_W);
    const row = Math.floor(wy / CELL_H);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return { col, row };
  }

  private bindRuntimeListeners(): void {
    if (this.keysBound) return;
    this.keysBound = true;

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    const canvas = this.scene.game.canvas;
    if (canvas) {
      this.wheelListener = (e: WheelEvent) => {
        if (!this.rootContainer?.active) return;
        e.preventDefault();
        const factor = 1 / Math.max(0.45, this.viewZoom);
        if (Math.abs(e.deltaX) > 0.5) {
          this.panBy(e.deltaX * factor, e.deltaY * factor);
        } else if (e.shiftKey) {
          this.panBy(e.deltaY * factor, 0);
        } else {
          this.panBy(e.deltaY * 0.85 * factor, 0);
        }
      };
      this.contextMenuListener = (e: MouseEvent) => {
        if (this.rootContainer?.active) {
          e.preventDefault();
        }
      };
      canvas.addEventListener('wheel', this.wheelListener, { passive: false });
      canvas.addEventListener('contextmenu', this.contextMenuListener);
    }

    this.scene.input.on('pointermove', this.onScenePointerMove);
    this.scene.input.on('pointerup', this.onScenePointerUp);
    this.scene.input.on('pointerupoutside', this.onScenePointerUp);
  }

  private unbindRuntimeListeners(): void {
    if (!this.keysBound) return;
    this.keysBound = false;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    const canvas = this.scene.game.canvas;
    if (canvas) {
      if (this.wheelListener) canvas.removeEventListener('wheel', this.wheelListener);
      if (this.contextMenuListener) canvas.removeEventListener('contextmenu', this.contextMenuListener);
    }
    this.wheelListener = undefined;
    this.contextMenuListener = undefined;
    this.scene.input.off('pointermove', this.onScenePointerMove);
    this.scene.input.off('pointerup', this.onScenePointerUp);
    this.scene.input.off('pointerupoutside', this.onScenePointerUp);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (!this.rootContainer?.active) return;
    if (
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'KeyA' ||
      e.code === 'KeyD' ||
      e.code === 'KeyW' ||
      e.code === 'KeyS'
    ) {
      this.heldPanKeys.add(e.code);
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.heldPanKeys.delete(e.code);
  };

  private onScenePointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (!this.rootContainer?.active) return;
    const sx = pointer.worldX;
    const sy = pointer.worldY;

    if (this.activePointerId === pointer.id) {
      if (this.isDraggingPan) {
        const dx = (this.dragStartScreenX - sx) / this.viewZoom;
        const dy = (this.dragStartScreenY - sy) / this.viewZoom;
        const visW = this.workW / this.viewZoom;
        const visH = this.workH / this.viewZoom;
        this.camX = Phaser.Math.Clamp(this.dragStartCamX + dx, 0, Math.max(0, WORLD_W - visW));
        this.camY = Phaser.Math.Clamp(this.dragStartCamY + dy, 0, Math.max(0, WORLD_H - visH));
        this.syncWorldTransform();
        return;
      }
      if (this.isDraggingPaint) {
        const cell = this.screenToGrid(sx, sy);
        if (cell) {
          const key = `${cell.col},${cell.row}`;
          if (key !== this.lastPaintedKey) {
            this.lastPaintedKey = key;
            this.applyToolAtCell(cell.col, cell.row, true);
          }
        }
      }
    }

    const hovered = this.screenToGrid(sx, sy);
    this.hoverCell = hovered;
    this.drawHoverHighlight();
  };

  private onScenePointerUp = (pointer: Phaser.Input.Pointer): void => {
    if (this.activePointerId === pointer.id) {
      this.activePointerId = null;
      this.isDraggingPan = false;
      this.isDraggingPaint = false;
      this.lastPaintedKey = null;
    }
  };

  private onWorkspacePointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (!this.rootContainer?.active) return;
    const sx = pointer.worldX;
    const sy = pointer.worldY;
    const isRightOrMiddle = pointer.rightButtonDown() || pointer.middleButtonDown();

    if (this.panMode || isRightOrMiddle) {
      this.activePointerId = pointer.id;
      this.isDraggingPan = true;
      this.isDraggingPaint = false;
      this.dragStartScreenX = sx;
      this.dragStartScreenY = sy;
      this.dragStartCamX = this.camX;
      this.dragStartCamY = this.camY;
      return;
    }

    const cell = this.screenToGrid(sx, sy);
    if (!cell) return;

    this.activePointerId = pointer.id;
    this.isDraggingPan = false;
    this.isDraggingPaint = this.selectedTool === 'earth' || this.selectedTool === 'eraser';
    this.lastPaintedKey = `${cell.col},${cell.row}`;
    this.applyToolAtCell(cell.col, cell.row, false);
  };

  private countTool(tool: EditorToolId): number {
    let n = 0;
    for (const v of this.cells.values()) {
      if (v === tool) n++;
    }
    return n;
  }

  private applyToolAtCell(col: number, row: number, isDrag: boolean): void {
    const key = `${col},${row}`;
    const tool = this.selectedTool;
    const lang = this.lastHudState?.language ?? 'ru';
    const t = getTranslations(lang);

    if (tool === 'eraser') {
      if (this.cells.has(key)) {
        this.cells.delete(key);
        this.host.playSfx('sfx_click', 0.32);
        this.persistSilently();
        this.rebuildPlacedItems();
        this.refreshPaletteBadges();
        this.refreshStatusText();
      }
      return;
    }

    // If clicking the exact same tool on a non-drag tap, toggle-erase for quick fixes
    if (!isDrag && this.cells.get(key) === tool && tool !== 'earth') {
      this.cells.delete(key);
      this.host.playSfx('sfx_click', 0.32);
      this.persistSilently();
      this.rebuildPlacedItems();
      this.refreshPaletteBadges();
      this.refreshStatusText();
      return;
    }

    // Unique objects: only 1 spawn, 1 key, 1 door per level
    if (tool === 'spawn' || tool === 'key' || tool === 'door') {
      for (const [existingKey, existingTool] of Array.from(this.cells.entries())) {
        if (existingTool === tool && existingKey !== key) {
          this.cells.delete(existingKey);
        }
      }
    }

    // Stars: max 3 per level
    if (tool === 'star' && this.cells.get(key) !== 'star') {
      const existingStars: string[] = [];
      for (const [k, v] of this.cells.entries()) {
        if (v === 'star') existingStars.push(k);
      }
      if (existingStars.length >= 3) {
        this.cells.delete(existingStars[0]);
        this.host.showToast(t.editorMaxStarsToast, '#ffe285');
      }
    }

    if (this.cells.get(key) !== tool) {
      this.cells.set(key, tool);
      this.host.playSfx('sfx_click', isDrag ? 0.24 : 0.42);
      this.persistSilently();
      this.rebuildPlacedItems();
      this.refreshPaletteBadges();
      this.refreshStatusText();
    }
  }

  private persistSilently(): void {
    const cellsObj: Record<string, EditorToolId> = {};
    for (const [k, v] of this.cells.entries()) {
      cellsObj[k] = v;
    }
    saveCustomLevelToStorage({
      version: 1,
      bgIndex: this.bgIndex,
      cells: cellsObj,
    });
  }

  public saveWithFeedback(): void {
    this.persistSilently();
    const lang = this.lastHudState?.language ?? 'ru';
    const t = getTranslations(lang);
    this.host.playSfx('sfx_checkpoint', 0.55);
    this.host.showToast(t.editorSavedToast, '#b8ffcf');
  }

  public clearWorkspace(): void {
    this.cells.clear();
    this.persistSilently();
    this.rebuildPlacedItems();
    this.refreshPaletteBadges();
    this.refreshStatusText();
    const lang = this.lastHudState?.language ?? 'ru';
    const t = getTranslations(lang);
    this.host.playSfx('sfx_click', 0.55);
    this.host.showToast(t.editorClearedToast, '#ffd2a6');
  }

  public cycleBackground(): void {
    this.bgIndex = (this.bgIndex % BG_COUNT) + 1;
    this.persistSilently();
    this.refreshBackground();
    const lang = this.lastHudState?.language ?? 'ru';
    const t = getTranslations(lang);
    if (this.bgBtnLabel?.active) {
      this.bgBtnLabel.setText(`${t.editorBgBtn} ${this.bgIndex}/${BG_COUNT}`);
    }
    this.host.playSfx('sfx_click', 0.48);
  }

  public compileToLevelDef(): { level?: LevelDef; error?: string } {
    const lang = this.lastHudState?.language ?? 'ru';
    const t = getTranslations(lang);

    let spawnPos: PointDef | null = null;
    let keyPos: PointDef | null = null;
    let doorPos: PointDef | null = null;

    // 1. Collect earth blocks by row and merge contiguous runs into EarthPlatformDef
    const earthGrid = new Set<string>();
    for (const [k, tool] of this.cells.entries()) {
      if (tool === 'earth') earthGrid.add(k);
    }

    const platforms: EarthPlatformDef[] = [];
    const platformSpanAtCell = new Map<string, { minX: number; maxX: number; y: number }>();

    for (let row = 0; row < GRID_ROWS; row++) {
      let col = 0;
      while (col < GRID_COLS) {
        if (!earthGrid.has(`${col},${row}`)) {
          col++;
          continue;
        }
        const startCol = col;
        while (col < GRID_COLS && earthGrid.has(`${col},${row}`)) {
          col++;
        }
        const endCol = col - 1;
        const blocks = endCol - startCol + 1;
        const centerX = Math.round(((startCol + endCol + 1) * 0.5) * CELL_W);
        const topY = row * CELL_H;
        platforms.push({ x: centerX, y: topY, blocks });

        const halfW = (blocks * CELL_W + 6) * 0.5;
        const span = {
          minX: Math.round(centerX - halfW + 26),
          maxX: Math.round(centerX + halfW - 26),
          y: topY,
        };
        for (let c = startCol; c <= endCol; c++) {
          platformSpanAtCell.set(`${c},${row}`, span);
        }
      }
    }

    const movingPlatforms: MovingPlatformDef[] = [];
    const mushrooms: MushroomDef[] = [];
    const retractableSpikes: RetractableSpikeDef[] = [];
    const rockDroppers: RockDropperDef[] = [];
    const checkpoints: PointDef[] = [];
    const stars: PointDef[] = [];
    const hedgehogs: HedgehogDef[] = [];
    const bats: BatDef[] = [];
    const armadillos: ArmadilloDef[] = [];
    const echidnas: EchidnaDef[] = [];

    for (const [k, tool] of this.cells.entries()) {
      const [cs, rs] = k.split(',');
      const col = Number(cs);
      const row = Number(rs);
      const cx = Math.round((col + 0.5) * CELL_W);
      const cy = Math.round((row + 0.5) * CELL_H);
      const bottomY = (row + 1) * CELL_H;
      const topY = row * CELL_H;

      const getPatrolBounds = (): { minX: number; maxX: number } => {
        const below = platformSpanAtCell.get(`${col},${row + 1}`);
        if (below && below.maxX - below.minX >= 36) {
          return {
            minX: Math.min(below.minX, cx),
            maxX: Math.max(below.maxX, cx),
          };
        }
        return {
          minX: Math.max(60, cx - 105),
          maxX: Math.min(WORLD_W - 60, cx + 105),
        };
      };

      switch (tool) {
        case 'spawn':
          spawnPos = { x: cx, y: bottomY };
          break;
        case 'key':
          keyPos = { x: cx, y: cy };
          break;
        case 'door':
          doorPos = { x: cx, y: bottomY };
          break;
        case 'moving':
          movingPlatforms.push({
            x: cx,
            y: cy,
            endX: Math.min(WORLD_W - 90, cx + CELL_W * 2),
            endY: cy,
            speed: 86,
          });
          break;
        case 'mushroom':
          mushrooms.push({ x: cx, y: bottomY, bounceVy: -840 });
          break;
        case 'spike':
          retractableSpikes.push({
            x: cx,
            y: bottomY,
            upDuration: 1.55,
            downDuration: 1.8,
            initialOffsetSec: (col % 3) * 0.45,
          });
          break;
        case 'rock':
          rockDroppers.push({
            x: cx,
            spawnY: Math.max(24, topY),
            warnY: Math.max(62, topY + 30),
            intervalSec: 3.1,
            initialDelaySec: 0.7 + (col % 3) * 0.45,
            fallSpeed: 325,
          });
          break;
        case 'checkpoint':
          checkpoints.push({ x: cx, y: bottomY });
          break;
        case 'star':
          if (stars.length < 3) {
            stars.push({ x: cx, y: cy });
          }
          break;
        case 'hedgehog': {
          const { minX, maxX } = getPatrolBounds();
          hedgehogs.push({ x: cx, y: bottomY, minX, maxX, speed: 64 });
          break;
        }
        case 'bat':
          bats.push({
            x: cx,
            y: cy,
            minX: Math.max(80, cx - 150),
            maxX: Math.min(WORLD_W - 80, cx + 150),
            speed: 88,
            ampY: 22,
            freqY: 3.2,
          });
          break;
        case 'armadillo': {
          const { minX, maxX } = getPatrolBounds();
          armadillos.push({ x: cx, y: bottomY, minX, maxX, speed: 58 });
          break;
        }
        case 'echidna': {
          const { minX, maxX } = getPatrolBounds();
          echidnas.push({ x: cx, y: bottomY, minX, maxX, speed: 62 });
          break;
        }
        default:
          break;
      }
    }

    if (!spawnPos) return { error: t.editorNeedSpawn };
    if (!keyPos) return { error: t.editorNeedKey };
    if (!doorPos) return { error: t.editorNeedDoor };

    const level: LevelDef = {
      id: 99,
      name: t.editorCustomLevelName,
      subtitle: '',
      worldWidth: WORLD_W,
      worldHeight: WORLD_H,
      background: { type: 'image', key: `bg_level_${this.bgIndex}` },
      spawn: spawnPos,
      spawnFacing: 1,
      keyPos,
      doorPos,
      checkpoints,
      platforms,
      movingPlatforms,
      mushrooms,
      hedgehogs,
      bats,
      armadillos,
      echidnas,
      retractableSpikes,
      rockDroppers,
      stars,
    };

    return { level };
  }

  public launchTest(): void {
    this.persistSilently();
    const { level, error } = this.compileToLevelDef();
    if (error || !level) {
      this.host.playSfx('sfx_warning', 0.65);
      this.host.showToast(error ?? 'Error', '#ffb4a2');
      return;
    }
    this.host.playSfx('sfx_click', 0.55);
    this.host.onTestLevel(level);
  }

  public render(vw: number, vh: number, compact: boolean, hudState: HudState): void {
    this.lastVw = vw;
    this.lastVh = vh;
    this.lastCompact = compact;
    this.lastHudState = hudState;
    this.paletteButtons.clear();

    const t = getTranslations(hudState.language);
    const { insets, hudMarginTop, hudMarginRight, hudControlH, backBtnX, hudRowY } =
      this.host.computeTopHudMetrics(vw, vh, compact);

    const root = this.scene.add.container(0, 0);
    this.rootContainer = root;

    // 1. Background image matching selected level bg_level_1..8
    const baseRect = this.scene.add.rectangle(vw * 0.5, vh * 0.5, vw, vh, 0x0d1b22, 1);
    const bgImg = this.scene.add.image(vw * 0.5, vh * 0.5, this.getBgTextureKey()).setOrigin(0.5);
    this.bgImg = bgImg;
    this.fitBackgroundImage();
    const bgTint = this.scene.add.rectangle(vw * 0.5, vh * 0.5, vw, vh, 0x07131a, 0.24);
    root.add([baseRect, bgImg, bgTint]);

    // 2. Layout metrics for Top Bar, Workspace, and Bottom Palette
    const narrow = vw < 860;
    const topBarH = Math.max(compact ? 54 : 62, Math.round(insets.top + hudMarginTop + hudControlH * 0.5 + (compact ? 24 : 30)));
    const paletteRows = narrow ? 2 : 1;
    const tileSize = narrow
      ? Math.max(38, Math.min(48, Math.floor((vw - 24) / 8) - 4))
      : Math.max(46, Math.min(58, Math.floor((vw - 36) / TOOL_ORDER.length) - 5));
    const palettePadY = compact ? 6 : 8;
    const statusBarH = compact ? 20 : 22;
    const bottomBarH =
      insets.bottom + palettePadY * 2 + paletteRows * tileSize + (paletteRows - 1) * 5 + statusBarH;

    this.workLeft = insets.left;
    this.workTop = topBarH;
    this.workW = Math.max(120, vw - insets.left - insets.right);
    this.workH = Math.max(120, vh - topBarH - bottomBarH);

    // Choose a clean zoom so ~8-11 rows fit comfortably inside workH
    const idealZoom = this.workH / (10.5 * CELL_H);
    this.viewZoom = Phaser.Math.Clamp(idealZoom, 0.42, 0.92);

    // Clamp camera to valid range for current viewport
    const visW = this.workW / this.viewZoom;
    const visH = this.workH / this.viewZoom;
    this.camX = Phaser.Math.Clamp(this.camX, 0, Math.max(0, WORLD_W - visW));
    this.camY = Phaser.Math.Clamp(this.camY, 0, Math.max(0, WORLD_H - visH));

    // 3. Interactive workspace hit zone + world container (clipped conceptually behind top/bottom bars)
    const workZone = this.scene.add
      .zone(this.workLeft + this.workW * 0.5, this.workTop + this.workH * 0.5, this.workW, this.workH)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    workZone.on('pointerdown', this.onWorkspacePointerDown);
    root.add(workZone);

    const worldContainer = this.scene.add.container(0, 0);
    this.worldContainer = worldContainer;

    const gridGfx = this.scene.add.graphics();
    this.gridGfx = gridGfx;
    this.drawGrid(gridGfx);

    const itemsContainer = this.scene.add.container(0, 0);
    this.itemsContainer = itemsContainer;

    const hoverGfx = this.scene.add.graphics();
    this.hoverGfx = hoverGfx;

    worldContainer.add([gridGfx, itemsContainer, hoverGfx]);
    root.add(worldContainer);
    this.syncWorldTransform();
    this.rebuildPlacedItems();

    // 4. Left & Right quick-pan arrows floating at workspace edges (great for touch & mouse)
    const panArrowSize = compact ? 42 : 48;
    const panArrowY = this.workTop + this.workH * 0.5;
    const leftPanBtn = this.makePanArrowButton(
      this.workLeft + panArrowSize * 0.5 + 8,
      panArrowY,
      panArrowSize,
      '◀',
      -1
    );
    const rightPanBtn = this.makePanArrowButton(
      this.workLeft + this.workW - panArrowSize * 0.5 - 8,
      panArrowY,
      panArrowSize,
      '▶',
      1
    );
    root.add([leftPanBtn, rightPanBtn]);

    // 5. Top Action Bar (dark translucent forest panel + golden border)
    const topBarBg = this.scene.add.graphics();
    topBarBg.fillStyle(0x10221c, 0.9);
    topBarBg.fillRect(0, 0, vw, topBarH);
    topBarBg.lineStyle(2, 0xe8c47c, 0.85);
    topBarBg.lineBetween(0, topBarH, vw, topBarH);
    // Block workspace clicks behind top bar
    const topBarBlocker = this.scene.add
      .zone(vw * 0.5, topBarH * 0.5, vw, topBarH)
      .setOrigin(0.5)
      .setInteractive();
    root.add([topBarBlocker, topBarBg]);

    // Top-right Back button matching existing selector back button
    const backBtn = this.host.makeBackButton(vw, vh, compact, () => {
      this.persistSilently();
      this.host.onBackToSelector();
    });

    // Action buttons on top bar (left of Back button)
    const availActionRight = backBtnX - hudControlH * 0.5 - (compact ? 10 : 14);
    const availActionLeft = insets.left + (compact ? 10 : 16);
    const availActionW = Math.max(180, availActionRight - availActionLeft);
    const actionBtnH = Math.max(compact ? 36 : 40, Math.min(46, Math.round(topBarH - insets.top - 14)));
    const actionY = Math.round(insets.top + (topBarH - insets.top) * 0.5);
    const actionGap = compact ? 6 : 10;

    // 5 buttons: Test, BG, Save, Clear, Pan
    const btnCount = 5;
    const maxPerBtnW = Math.floor((availActionW - actionGap * (btnCount - 1)) / btnCount);
    const testW = Math.min(compact ? 96 : 124, Math.max(66, maxPerBtnW));
    const bgW = Math.min(compact ? 94 : 118, Math.max(66, maxPerBtnW));
    const saveW = Math.min(compact ? 96 : 124, Math.max(66, maxPerBtnW));
    const clearW = Math.min(compact ? 90 : 114, Math.max(62, maxPerBtnW));
    const panW = Math.min(compact ? 92 : 114, Math.max(62, maxPerBtnW));

    const totalBtnsW = testW + bgW + saveW + clearW + panW + actionGap * 4;
    const scaleDown = totalBtnsW > availActionW ? availActionW / totalBtnsW : 1;
    const wTest = Math.floor(testW * scaleDown);
    const wBg = Math.floor(bgW * scaleDown);
    const wSave = Math.floor(saveW * scaleDown);
    const wClear = Math.floor(clearW * scaleDown);
    const wPan = Math.floor(panW * scaleDown);

    let cursorX = availActionLeft;

    const testBtn = this.makeActionButton(
      cursorX + wTest * 0.5,
      actionY,
      wTest,
      actionBtnH,
      `▶ ${t.editorPlayBtn}`,
      0x2f8f4e,
      0x9ff5b3,
      () => this.launchTest()
    );
    cursorX += wTest + actionGap;

    const bgBtnObj = this.makeActionButton(
      cursorX + wBg * 0.5,
      actionY,
      wBg,
      actionBtnH,
      `${t.editorBgBtn} ${this.bgIndex}/${BG_COUNT}`,
      0x2a5f7a,
      0x9ce2ff,
      () => this.cycleBackground()
    );
    this.bgBtnLabel = bgBtnObj.label;
    cursorX += wBg + actionGap;

    const saveBtn = this.makeActionButton(
      cursorX + wSave * 0.5,
      actionY,
      wSave,
      actionBtnH,
      t.editorSaveBtn,
      0xb57622,
      0xffe49e,
      () => this.saveWithFeedback()
    );
    cursorX += wSave + actionGap;

    const clearBtn = this.makeActionButton(
      cursorX + wClear * 0.5,
      actionY,
      wClear,
      actionBtnH,
      t.editorClearBtn,
      0x8c332d,
      0xffb4a8,
      () => this.clearWorkspace()
    );
    cursorX += wClear + actionGap;

    const panBtnObj = this.makeActionButton(
      cursorX + wPan * 0.5,
      actionY,
      wPan,
      actionBtnH,
      this.panMode ? `✋ ${t.editorPanBtn}` : `✋ ${t.editorPanBtn}`,
      this.panMode ? 0x3b869e : 0x2c3c45,
      this.panMode ? 0x9ef0ff : 0xc9d7df,
      () => {
        this.panMode = !this.panMode;
        this.host.playSfx('sfx_click', 0.45);
        this.redrawPanButton();
        this.refreshStatusText();
      }
    );
    this.panBtnBg = panBtnObj.bg;
    this.panBtnLabel = panBtnObj.label;
    this.panBtnSize = { w: wPan, h: actionBtnH };

    root.add([testBtn.container, bgBtnObj.container, saveBtn.container, clearBtn.container, panBtnObj.container, backBtn]);

    // 6. Bottom Palette Bar
    const bottomTopY = vh - bottomBarH;
    const bottomBlocker = this.scene.add
      .zone(vw * 0.5, bottomTopY + bottomBarH * 0.5, vw, bottomBarH)
      .setOrigin(0.5)
      .setInteractive();
    const bottomBg = this.scene.add.graphics();
    bottomBg.fillStyle(0x10221c, 0.93);
    bottomBg.fillRect(0, bottomTopY, vw, bottomBarH);
    bottomBg.lineStyle(2, 0xe8c47c, 0.85);
    bottomBg.lineBetween(0, bottomTopY, vw, bottomTopY);
    root.add([bottomBlocker, bottomBg]);

    // Selected tool status label along top edge of bottom bar
    const statusText = this.scene.add
      .text(vw * 0.5, bottomTopY + statusBarH * 0.5 + 1, '', {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${compact ? 12 : 14}px`,
        color: '#fff2c9',
        padding: { x: 6, y: 1 },
      })
      .setOrigin(0.5, 0.5);
    this.statusText = statusText;
    root.add(statusText);

    // Palette icon grid (1 row on desktop, 2 rows on narrow/phone)
    const row1Count = paletteRows === 1 ? TOOL_ORDER.length : Math.ceil(TOOL_ORDER.length / 2);
    const tileGap = narrow ? 4 : 5;
    const firstRowY = bottomTopY + statusBarH + palettePadY + tileSize * 0.5;

    for (let i = 0; i < TOOL_ORDER.length; i++) {
      const toolId = TOOL_ORDER[i];
      const r = paletteRows === 1 ? 0 : i < row1Count ? 0 : 1;
      const colInRow = r === 0 ? i : i - row1Count;
      const itemsInThisRow = r === 0 ? row1Count : TOOL_ORDER.length - row1Count;
      const rowTotalW = itemsInThisRow * tileSize + (itemsInThisRow - 1) * tileGap;
      const startX = (vw - rowTotalW) * 0.5 + tileSize * 0.5;
      const tx = startX + colInRow * (tileSize + tileGap);
      const ty = firstRowY + r * (tileSize + 5);
      const tileContainer = this.makePaletteButton(toolId, tx, ty, tileSize);
      root.add(tileContainer);
    }

    this.refreshPaletteSelection();
    this.refreshPaletteBadges();
    this.refreshStatusText();

    // Ensure hudRowY usage doesn't trigger unused variable warning
    void hudMarginRight;
    void hudRowY;

    this.overlayContainer.add(root);
    this.bindRuntimeListeners();
  }

  private drawGrid(gfx: Phaser.GameObjects.Graphics): void {
    gfx.clear();
    // Subtle dark backing outside world bounds is handled by bg; draw crisp cell lines
    gfx.lineStyle(1, 0xffffff, 0.14);
    for (let c = 0; c <= GRID_COLS; c++) {
      const x = c * CELL_W;
      gfx.lineBetween(x, 0, x, WORLD_H);
    }
    for (let r = 0; r <= GRID_ROWS; r++) {
      const y = r * CELL_H;
      gfx.lineBetween(0, y, WORLD_W, y);
    }
    // Outer world border
    gfx.lineStyle(3, 0xffe49e, 0.55);
    gfx.strokeRect(0, 0, WORLD_W, WORLD_H);
  }

  private drawHoverHighlight(): void {
    if (!this.hoverGfx?.active) return;
    this.hoverGfx.clear();
    if (!this.hoverCell || this.panMode) return;
    const x = this.hoverCell.col * CELL_W;
    const y = this.hoverCell.row * CELL_H;
    const isEraser = this.selectedTool === 'eraser';
    this.hoverGfx.fillStyle(isEraser ? 0xff5a5a : 0xffe57f, 0.22);
    this.hoverGfx.fillRect(x + 2, y + 2, CELL_W - 4, CELL_H - 4);
    this.hoverGfx.lineStyle(2.5, isEraser ? 0xff7b7b : 0xfff0a6, 0.9);
    this.hoverGfx.strokeRect(x + 2, y + 2, CELL_W - 4, CELL_H - 4);
  }

  private rebuildPlacedItems(): void {
    if (!this.itemsContainer?.active) return;
    this.itemsContainer.removeAll(true);

    for (const [k, tool] of this.cells.entries()) {
      const [cs, rs] = k.split(',');
      const col = Number(cs);
      const row = Number(rs);
      const cx = (col + 0.5) * CELL_W;
      const cy = (row + 0.5) * CELL_H;
      const topY = row * CELL_H;
      const bottomY = (row + 1) * CELL_H;

      switch (tool) {
        case 'earth': {
          const img = this.scene.add.image(cx, topY - 8, 'earth_block').setOrigin(0.5, 0).setScale(0.25);
          this.itemsContainer.add(img);
          break;
        }
        case 'moving': {
          const endX = Math.min(WORLD_W - 90, cx + CELL_W * 2);
          const track = this.scene.add.graphics();
          track.lineStyle(3, 0x9ef0ff, 0.65);
          track.lineBetween(cx, cy, endX, cy);
          track.fillStyle(0x9ef0ff, 0.8);
          track.fillCircle(endX, cy, 6);
          const img = this.scene.add.image(cx, cy, 'moving_platform').setOrigin(0.5, 0.5).setScale(0.28);
          this.itemsContainer.add([track, img]);
          break;
        }
        case 'mushroom': {
          const img = this.scene.add.image(cx, bottomY, 'mushroom_pad').setOrigin(0.5, 1).setScale(0.27);
          this.itemsContainer.add(img);
          break;
        }
        case 'spike': {
          const img = this.scene.add.image(cx, bottomY, 'ground_spikes').setOrigin(0.5, 1).setScale(0.34);
          this.itemsContainer.add(img);
          break;
        }
        case 'rock': {
          const guide = this.scene.add.graphics();
          guide.lineStyle(3, 0xff7058, 0.55);
          guide.lineBetween(cx, topY + 24, cx, Math.min(WORLD_H, topY + 220));
          const rock = this.scene.add.image(cx, topY + 22, 'falling_rock').setOrigin(0.5, 0.5).setScale(0.14);
          const warn = this.scene.add.image(cx + 26, topY + 18, 'warn_px').setOrigin(0.5, 0.5).setScale(0.22);
          this.itemsContainer.add([guide, rock, warn]);
          break;
        }
        case 'checkpoint': {
          const pole = this.scene.add.image(cx, bottomY + 5, 'checkpoint_pole_v3').setOrigin(0.5, 1).setScale(0.62);
          const flag = this.scene.add.image(cx + 2, bottomY - 56, 'checkpoint_flag_v3').setOrigin(0, 0.5).setScale(0.16);
          this.itemsContainer.add([pole, flag]);
          break;
        }
        case 'spawn': {
          const ring = this.scene.add.ellipse(cx, bottomY - 4, 62, 16, 0x58ff9a, 0.45);
          const img = this.scene.add.image(cx, bottomY, 'dragon_boy_idle').setOrigin(0.5, 1).setScale(0.155);
          this.itemsContainer.add([ring, img]);
          break;
        }
        case 'key': {
          const img = this.scene.add.image(cx, cy, 'golden_key').setOrigin(0.5, 0.5).setScale(0.16);
          this.itemsContainer.add(img);
          break;
        }
        case 'door': {
          const img = this.scene.add.image(cx, bottomY + 6, 'door_arch').setOrigin(0.5, 1).setScale(0.36);
          const lock = this.scene.add.image(cx, bottomY - 30, 'door_lock').setOrigin(0.5, 0.5).setScale(0.36);
          this.itemsContainer.add([img, lock]);
          break;
        }
        case 'star': {
          const img = this.scene.add.image(cx, cy, 'hud_star').setOrigin(0.5, 0.5).setScale(0.68);
          this.itemsContainer.add(img);
          break;
        }
        case 'hedgehog': {
          const img = this.scene.add.image(cx, bottomY, 'hedgehog').setOrigin(0.5, 1).setScale(0.21);
          this.itemsContainer.add(img);
          break;
        }
        case 'bat': {
          const img = this.scene.add.image(cx, cy, 'bat').setOrigin(0.5, 0.5).setScale(0.155);
          this.itemsContainer.add(img);
          break;
        }
        case 'armadillo': {
          const img = this.scene.add.image(cx, bottomY + 2, 'armadillo_walk').setOrigin(0.5, 1).setScale(0.28);
          this.itemsContainer.add(img);
          break;
        }
        case 'echidna': {
          const img = this.scene.add.image(cx, bottomY + 2, 'echidna_walk').setOrigin(0.5, 1).setScale(0.28);
          this.itemsContainer.add(img);
          break;
        }
        default:
          break;
      }
    }
  }

  private makePanArrowButton(
    x: number,
    y: number,
    size: number,
    glyph: string,
    dirX: -1 | 1
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();
    bg.fillStyle(0x10221c, 0.78);
    bg.fillRoundedRect(-size * 0.5, -size * 0.5, size, size, 12);
    bg.lineStyle(2, 0xe8c47c, 0.85);
    bg.strokeRoundedRect(-size * 0.5, -size * 0.5, size, size, 12);
    const txt = this.scene.add
      .text(0, 0, glyph, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${Math.round(size * 0.45)}px`,
        color: '#fff4d2',
      })
      .setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(size, size);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => {
      this.holdPanDirX = dirX;
      c.setScale(0.9);
      this.panBy(dirX * CELL_W * 1.4, 0);
    });
    const release = () => {
      if (this.holdPanDirX === dirX) this.holdPanDirX = 0;
      c.setScale(1);
    };
    c.on('pointerup', release);
    c.on('pointerout', release);
    return c;
  }

  private makeActionButton(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    fillColor: number,
    borderColor: number,
    onClick: () => void
  ): {
    container: Phaser.GameObjects.Container;
    bg: Phaser.GameObjects.Graphics;
    label: Phaser.GameObjects.Text;
  } {
    const c = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();
    bg.fillStyle(fillColor, 0.96);
    bg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
    bg.lineStyle(2, borderColor, 0.95);
    bg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);

    const fontSize = Math.max(12, Math.min(16, Math.round(h * 0.39)));
    const label = this.scene.add
      .text(0, 0, text, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${fontSize}px`,
        color: '#ffffff',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setShadow(0, 1, 'rgba(0,0,0,0.65)', 3, false, true);

    if (label.width > w - 10 && label.width > 0) {
      label.setScale((w - 10) / label.width);
    }

    c.add([bg, label]);
    c.setSize(Math.max(44, w), Math.max(44, h));
    c.setInteractive({ useHandCursor: true });

    let pressed = false;
    c.on('pointerover', () => {
      if (!pressed) {
        this.scene.tweens.killTweensOf(c);
        this.scene.tweens.add({ targets: c, scaleX: 1.04, scaleY: 1.04, duration: 70, ease: 'Quad.easeOut' });
      }
    });
    c.on('pointerout', () => {
      pressed = false;
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 80, ease: 'Quad.easeOut' });
    });
    c.on('pointerdown', () => {
      pressed = true;
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 0.92, scaleY: 0.92, duration: 50, ease: 'Quad.easeOut' });
    });
    c.on('pointerup', () => {
      if (!pressed) return;
      pressed = false;
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 80, ease: 'Back.easeOut' });
      onClick();
    });

    return { container: c, bg, label };
  }

  private redrawPanButton(): void {
    if (!this.panBtnBg?.active) return;
    const { w, h } = this.panBtnSize;
    this.panBtnBg.clear();
    this.panBtnBg.fillStyle(this.panMode ? 0x2c8bb3 : 0x2c3c45, 0.96);
    this.panBtnBg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
    this.panBtnBg.lineStyle(2, this.panMode ? 0x9ef0ff : 0xc9d7df, 0.95);
    this.panBtnBg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
  }

  private makePaletteButton(
    toolId: EditorToolId,
    x: number,
    y: number,
    size: number
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();
    c.add(bg);

    const iconMax = size - 10;
    const texKey = this.getPaletteTextureKey(toolId);
    if (texKey && this.scene.textures.exists(texKey)) {
      const icon = this.scene.add.image(0, 0, texKey).setOrigin(0.5);
      const iw = icon.width || 64;
      const ih = icon.height || 64;
      const sc = Math.min(iconMax / iw, iconMax / ih);
      icon.setScale(sc);
      c.add(icon);
    } else {
      // Eraser visual (crisp red X)
      const xTxt = this.scene.add
        .text(0, 0, '✕', {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${Math.round(size * 0.54)}px`,
          color: '#ff8a80',
        })
        .setOrigin(0.5);
      c.add(xTxt);
    }

    let badge: Phaser.GameObjects.Text | undefined;
    if (toolId === 'spawn' || toolId === 'key' || toolId === 'door' || toolId === 'star') {
      badge = this.scene.add
        .text(size * 0.44, -size * 0.44, '', {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${Math.max(9, Math.round(size * 0.22))}px`,
          color: '#fff6c4',
          backgroundColor: '#1b2b24',
          padding: { x: 2, y: 0 },
        })
        .setOrigin(1, 0);
      c.add(badge);
    }

    this.paletteButtons.set(toolId, { bg, badge, w: size, h: size });

    c.setSize(Math.max(40, size), Math.max(40, size));
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => {
      this.selectedTool = toolId;
      this.panMode = false;
      this.host.playSfx('sfx_click', 0.42);
      this.redrawPanButton();
      this.refreshPaletteSelection();
      this.refreshStatusText();
      this.drawHoverHighlight();
      this.scene.tweens.killTweensOf(c);
      c.setScale(0.88);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 95, ease: 'Back.easeOut' });
    });

    return c;
  }

  private getPaletteTextureKey(toolId: EditorToolId): string | null {
    switch (toolId) {
      case 'earth':
        return 'earth_block';
      case 'moving':
        return 'moving_platform';
      case 'mushroom':
        return 'mushroom_pad';
      case 'spike':
        return 'ground_spikes';
      case 'rock':
        return 'falling_rock';
      case 'checkpoint':
        return 'checkpoint_pole_v3';
      case 'spawn':
        return 'dragon_boy_idle';
      case 'key':
        return 'golden_key';
      case 'door':
        return 'door_arch';
      case 'star':
        return 'hud_star';
      case 'hedgehog':
        return 'hedgehog';
      case 'bat':
        return 'bat';
      case 'armadillo':
        return 'armadillo_walk';
      case 'echidna':
        return 'echidna_walk';
      case 'eraser':
        return null;
    }
  }

  private getToolLabel(toolId: EditorToolId): string {
    const lang = this.lastHudState?.language ?? 'ru';
    const t = getTranslations(lang);
    switch (toolId) {
      case 'earth':
        return t.editorToolEarth;
      case 'moving':
        return t.editorToolMoving;
      case 'mushroom':
        return t.editorToolMushroom;
      case 'spike':
        return t.editorToolSpike;
      case 'rock':
        return t.editorToolRock;
      case 'checkpoint':
        return t.editorToolCheckpoint;
      case 'spawn':
        return t.editorToolSpawn;
      case 'key':
        return t.editorToolKey;
      case 'door':
        return t.editorToolDoor;
      case 'star':
        return t.editorToolStar;
      case 'hedgehog':
        return t.editorToolHedgehog;
      case 'bat':
        return t.editorToolBat;
      case 'armadillo':
        return t.editorToolArmadillo;
      case 'echidna':
        return t.editorToolEchidna;
      case 'eraser':
        return t.editorToolEraser;
    }
  }

  private refreshPaletteSelection(): void {
    for (const [toolId, entry] of this.paletteButtons.entries()) {
      const selected = !this.panMode && this.selectedTool === toolId;
      const { bg, w, h } = entry;
      if (!bg.active) continue;
      bg.clear();
      if (selected) {
        bg.fillStyle(toolId === 'eraser' ? 0x7d2929 : 0x3b7d4f, 0.98);
        bg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 9);
        bg.lineStyle(2.5, 0xffe484, 1);
        bg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 9);
      } else {
        bg.fillStyle(0x1b332b, 0.9);
        bg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 9);
        bg.lineStyle(1.5, 0x6f9687, 0.7);
        bg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 9);
      }
    }
  }

  private refreshPaletteBadges(): void {
    const updateBadge = (tool: EditorToolId, max: number) => {
      const entry = this.paletteButtons.get(tool);
      if (!entry?.badge?.active) return;
      const count = this.countTool(tool);
      entry.badge.setText(`${count}/${max}`);
      entry.badge.setColor(count >= max ? '#98ffad' : '#ffe285');
    };
    updateBadge('spawn', 1);
    updateBadge('key', 1);
    updateBadge('door', 1);
    updateBadge('star', 3);
  }

  private refreshStatusText(): void {
    if (!this.statusText?.active) return;
    const lang = this.lastHudState?.language ?? 'ru';
    const t = getTranslations(lang);
    const activeName = this.panMode ? t.editorPanHint : this.getToolLabel(this.selectedTool);
    this.statusText.setText(`${t.editorTitle}  •  ${activeName}`);
    const maxW = Math.max(120, this.lastVw - 24);
    this.statusText.setScale(1);
    if (this.statusText.width > maxW && this.statusText.width > 0) {
      this.statusText.setScale(maxW / this.statusText.width);
    }
  }
}
