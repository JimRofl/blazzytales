import Phaser from 'phaser';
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
    if (this.style && this.style.resolution === 1) {
      this.style.resolution = 2;
    }
    const res = origUpdateText.call(this);
    if (this.texture) {
      this.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
    return res;
  };
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#a6e3d3',
  antialias: true,
  antialiasGL: true,
  pixelArt: false,
  roundPixels: false,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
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

let phaserGame: Phaser.Game | null = null;

const orientationGate = document.getElementById('orientation-gate');
const gameContainer = document.getElementById('game-container');
const buildInfo = document.getElementById('build-info');

if (buildInfo) {
  buildInfo.textContent = `Build ${__BUILD_NUMBER__}`;
}

const isLandscape = (): boolean => window.innerWidth >= window.innerHeight;

const startGame = (): Phaser.Game => {
  const game = new Phaser.Game({
    ...config,
    width: window.innerWidth,
    height: window.innerHeight,
  });
  (window as unknown as { __phaserGame?: Phaser.Game }).__phaserGame = game;
  console.info(`[Blazzy Tales] Build ${__BUILD_NUMBER__}`);
  return game;
};

const applyOrientation = (): void => {
  const landscape = isLandscape();
  document.body.classList.toggle('portrait-blocked', !landscape);
  orientationGate?.setAttribute('aria-hidden', String(landscape));
  gameContainer?.setAttribute('aria-hidden', String(!landscape));

  if (!landscape) {
    phaserGame?.loop.sleep();
    phaserGame?.sound.pauseAll();
    return;
  }

  if (!phaserGame) {
    phaserGame = startGame();
    return;
  }

  phaserGame.scale.resize(window.innerWidth, window.innerHeight);
  phaserGame.loop.wake();
  phaserGame.sound.resumeAll();
};

window.addEventListener('orientationchange', applyOrientation);
window.addEventListener('resize', applyOrientation);
applyOrientation();

window.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});

export default phaserGame;
