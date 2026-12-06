import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { HudScene } from './scenes/HudScene';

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
  pixelArt: true,
  roundPixels: true,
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

const phaserGame = new Phaser.Game(config);
(window as unknown as { __phaserGame?: Phaser.Game }).__phaserGame = phaserGame;

window.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});

export default phaserGame;
