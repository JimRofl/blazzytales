import Phaser from 'phaser';
import { fitReplacementFont } from './fontLayout';
import {
  computeRenderDpr,
  getTextResolution,
  setDisplayMetrics,
} from './display';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { HudScene } from './scenes/HudScene';

declare const __BUILD_NUMBER__: string;

const textProto = Phaser.GameObjects.Text.prototype as Phaser.GameObjects.Text & {
  _crispPatched?: boolean;
};
if (!textProto._crispPatched) {
  textProto._crispPatched = true;
  const origUpdateText = textProto.updateText;
  textProto.updateText = function (this: Phaser.GameObjects.Text) {
    fitReplacementFont(this);
    const targetRes = getTextResolution();
    if (this.style && this.style.resolution < targetRes) {
      this.style.resolution = targetRes;
    }
    const ctx = (this as unknown as { context?: CanvasRenderingContext2D }).context;
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }
    const res = origUpdateText.call(this);
    if (this.texture) {
      this.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
    return res;
  };
}

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const renderer = game.renderer as Phaser.Renderer.WebGL.WebGLRenderer & {
    renderNodes?: { getNode?: (name: string) => unknown };
  };
  const nodes = renderer?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as unknown as
    | { _renderOptions: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as unknown as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          source?: { glTexture?: { wrapS?: number; wrapT?: number } };
          u0: number;
          v0: number;
          u1: number;
          v1: number;
        };
        uvMatrix: { quad: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

function measureViewport(): { cssW: number; cssH: number; dpr: number; backingW: number; backingH: number } {
  const container = document.getElementById('game-container');
  const cssW = Math.max(1, Math.round(container?.clientWidth || window.innerWidth || 1280));
  const cssH = Math.max(1, Math.round(container?.clientHeight || window.innerHeight || 720));
  const dpr = computeRenderDpr();
  return {
    cssW,
    cssH,
    dpr,
    backingW: Math.max(1, Math.round(cssW * dpr)),
    backingH: Math.max(1, Math.round(cssH * dpr)),
  };
}

let phaserGame: Phaser.Game | null = null;
let fontsReady = false;
let lastBackingW = 0;
let lastBackingH = 0;
let lastCssW = 0;
let lastCssH = 0;
let lastDpr = 0;

const orientationGate = document.getElementById('orientation-gate');
const gameContainer = document.getElementById('game-container');
const buildInfo = document.getElementById('build-info');

if (buildInfo) {
  buildInfo.textContent = `Build ${__BUILD_NUMBER__}`;
}

function isLandscape(): boolean {
  return window.innerWidth >= window.innerHeight;
}

function startGame(): Phaser.Game {
  const initial = measureViewport();
  setDisplayMetrics(initial.cssW, initial.cssH, initial.dpr);
  lastBackingW = initial.backingW;
  lastBackingH = initial.backingH;
  lastCssW = initial.cssW;
  lastCssH = initial.cssH;
  lastDpr = initial.dpr;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: initial.backingW,
    height: initial.backingH,
    backgroundColor: '#000000',
    pixelArt: false,
    antialias: true,
    antialiasGL: true,
    roundPixels: false,
    render: {
      antialias: true,
      antialiasGL: true,
      pixelArt: false,
      roundPixels: false,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance',
    },
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: initial.backingW,
      height: initial.backingH,
      zoom: 1 / initial.dpr,
    },
    callbacks: {
      postBoot: (game: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(game);
        const ctx2d = (game.renderer as { gameContext?: CanvasRenderingContext2D })?.gameContext;
        if (ctx2d) {
          ctx2d.imageSmoothingEnabled = true;
          ctx2d.imageSmoothingQuality = 'high';
        }
        if (game.canvas) {
          game.canvas.style.imageRendering = 'auto';
          game.canvas.style.width = `${initial.cssW}px`;
          game.canvas.style.height = `${initial.cssH}px`;
        }
        game.textures.on(Phaser.Textures.Events.ADD, (key: string) => {
          if (key === '__DEFAULT' || key === '__MISSING' || key === '__WHITE') return;
          game.textures.get(key)?.setFilter(Phaser.Textures.FilterMode.LINEAR);
        });
        game.scale.updateBounds();
      },
    },
    input: {
      activePointers: 5,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 1280 },
        debug: false,
      },
    },
    scene: [BootScene, GameScene, HudScene],
  };

  const game = new Phaser.Game(config);
  (window as unknown as { __phaserGame?: Phaser.Game }).__phaserGame = game;
  console.info(`[Blazzy Tales] Build ${__BUILD_NUMBER__}`);
  return game;
}

function syncCanvasResolution(): void {
  if (!phaserGame?.isBooted || !phaserGame.scale) return;
  const m = measureViewport();
  if (
    m.backingW === lastBackingW &&
    m.backingH === lastBackingH &&
    m.cssW === lastCssW &&
    m.cssH === lastCssH &&
    m.dpr === lastDpr
  ) {
    return;
  }
  lastBackingW = m.backingW;
  lastBackingH = m.backingH;
  lastCssW = m.cssW;
  lastCssH = m.cssH;
  lastDpr = m.dpr;

  setDisplayMetrics(m.cssW, m.cssH, m.dpr);
  phaserGame.scale.zoom = 1 / m.dpr;
  phaserGame.scale.resize(m.backingW, m.backingH);
  if (phaserGame.canvas) {
    phaserGame.canvas.style.width = `${m.cssW}px`;
    phaserGame.canvas.style.height = `${m.cssH}px`;
  }
  phaserGame.scale.updateBounds();
}

function applyOrientation(): void {
  const landscape = isLandscape();
  document.body.classList.toggle('portrait-blocked', !landscape);
  orientationGate?.setAttribute('aria-hidden', String(landscape));
  gameContainer?.setAttribute('aria-hidden', String(!landscape));

  if (!landscape) {
    phaserGame?.loop.sleep();
    phaserGame?.sound?.pauseAll();
    return;
  }

  if (!phaserGame) {
    if (!fontsReady) return;
    phaserGame = startGame();
    return;
  }

  phaserGame.loop.wake();
  phaserGame.sound?.resumeAll();
}

function handleViewportChange(): void {
  applyOrientation();
  if (isLandscape()) syncCanvasResolution();
}

window.addEventListener('resize', handleViewportChange);
window.addEventListener('orientationchange', handleViewportChange);
document.addEventListener('fullscreenchange', handleViewportChange);
document.addEventListener('webkitfullscreenchange', handleViewportChange);
if (typeof ResizeObserver !== 'undefined') {
  const container = document.getElementById('game-container');
  if (container) {
    const ro = new ResizeObserver(() => handleViewportChange());
    ro.observe(container);
  }
}

// Load both fonts before measuring labels or building game UI.
void Promise.all([
  document.fonts.load("400 24px 'Baloo Cyrillic'", 'Play Играть'),
  document.fonts.load("700 24px 'Balsamiq Layout Reference'", 'Play Играть'),
]).catch(() => undefined).then(() => {
  fontsReady = true;
  applyOrientation();
});

window.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});

export { phaserGame as default };
