import Phaser from 'phaser';
import { getTranslations } from '../i18n';
import { getInitialLanguage, loadSaveData } from '../platform';
import type { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  private loadingElements: Phaser.GameObjects.GameObject[] = [];
  private savePromise?: Promise<SaveData | undefined>;

  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;
    const barW = Math.min(320, vw - 60);
    const box = this.add.graphics();
    box.fillStyle(0x23382b, 0.9);
    box.fillRoundedRect(vw * 0.5 - barW * 0.5 - 8, vh * 0.5 - 24, barW + 16, 48, 10);
    box.lineStyle(2, 0xe8c47c, 1);
    box.strokeRoundedRect(vw * 0.5 - barW * 0.5 - 8, vh * 0.5 - 24, barW + 16, 48, 10);

    const fill = this.add.graphics();
    const initialLang = getInitialLanguage();
    const label = this.add
      .text(vw * 0.5, vh * 0.5 - 44, getTranslations(initialLang).loadingForest, {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '20px',
        color: '#23382b',
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5);

    this.loadingElements = [box, fill, label];

    this.savePromise = Promise.race([
      loadSaveData(),
      new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 150)),
    ]);
    void this.savePromise.then((save) => {
      if (save && label.active && save.language !== initialLang) {
        label.setText(getTranslations(save.language).loadingForest);
      }
    });

    void document.fonts?.ready.then(() => {
      if (label.active) {
        label.updateText();
      }
    });

    this.load.on('progress', (val: number) => {
      fill.clear();
      fill.fillStyle(0xffd95e, 1);
      fill.fillRoundedRect(vw * 0.5 - barW * 0.5, vh * 0.5 - 12, Math.max(8, barW * val), 24, 6);
    });

    // Backgrounds
    this.load.image('title_bg', 'assets/backgrounds/title_bg.jpg');
    this.load.image('selector_bg', 'assets/backgrounds/selector_bg.jpg');
    this.load.image('forest_sky', 'assets/backgrounds/forest_sky.png');
    this.load.image('forest_mid', 'assets/backgrounds/forest_mid.png');
    this.load.image('bg_forest_green', 'assets/backgrounds/bg_forest_green.jpg');
    this.load.image('bg_forest_waterfall', 'assets/backgrounds/bg_forest_waterfall.jpg');
    this.load.image('bg_forest_autumn', 'assets/backgrounds/bg_forest_autumn.jpg');
    this.load.image('bg_forest_twilight', 'assets/backgrounds/bg_forest_twilight.jpg');
    this.load.image('bg_forest_storm', 'assets/backgrounds/bg_forest_storm.jpg');

    // Menu & Selector UI assets
    this.load.image('btn_menu_settings', 'assets/ui/btn_menu_settings.png');
    this.load.image('btn_menu_shop', 'assets/ui/btn_menu_shop.png');
    this.load.image('btn_menu_map', 'assets/ui/btn_menu_map.png');
    this.load.image('btn_menu_play', 'assets/ui/btn_menu_play.png');
    this.load.image('btn_exit2', 'assets/ui/btn_exit2.png');
    this.load.image('lvl_button_01', 'assets/ui/lvl_button_01.png');
    this.load.image('lvl_button_02', 'assets/ui/lvl_button_02.png');
    this.load.image('lvl_button_03', 'assets/ui/lvl_button_03.png');
    this.load.image('lvl_button_lock', 'assets/ui/lvl_button_lock.png');
    this.load.image('selector_guardian', 'assets/ui/selector_guardian.png');

    // Static sprites
    this.load.image('dragon_boy_idle', 'assets/sprites/dragon_boy_idle.png');
    this.load.image('dragon_boy_happy', 'assets/sprites/dragon_boy_happy.png');
    this.load.image('dragon_boy_key_raise', 'assets/sprites/dragon_boy_key_raise.png');
    this.load.image('hedgehog', 'assets/sprites/hedgehog.png');
    this.load.image('bat', 'assets/sprites/bat.png');
    this.load.image('boss_bull', 'assets/sprites/boss_bull.png');
    this.load.image('checkpoint_pole', 'assets/sprites/checkpoint_pole.png');
    this.load.image('checkpoint_flag', 'assets/sprites/checkpoint_flag.png');
    this.load.image('earth_block', 'assets/sprites/earth_block.png');
    this.load.image('moving_platform', 'assets/sprites/moving_platform.png');
    this.load.image('mushroom_pad', 'assets/sprites/mushroom_pad.png');
    this.load.image('golden_key', 'assets/sprites/golden_key.png');
    this.load.image('falling_rock', 'assets/sprites/falling_rock.png');
    this.load.image('berry_gem', 'assets/sprites/berry_gem.png');
    this.load.image('door_arch', 'assets/sprites/door_arch.png');
    this.load.image('door_glow', 'assets/sprites/door_glow.png');
    this.load.image('door_leaf', 'assets/sprites/door_leaf.png');
    this.load.image('door_leaf_open', 'assets/sprites/door_leaf_open.png');
    this.load.image('door_lock', 'assets/sprites/door_lock.png');

    // Spritesheets
    this.load.spritesheet('dragon_boy_run_sheet', 'assets/sprites/dragon_boy_run_sheet_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('dragon_boy_jump_sheet', 'assets/sprites/dragon_boy_jump_sheet_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('dragon_boy_flame_sheet', 'assets/sprites/dragon_boy_flame_sheet_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('boss_bull_charge_anim', 'assets/sprites/boss_bull_charge_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('boss_bull_angry_anim', 'assets/sprites/boss_bull_angry_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('boss_bull_jump_ram_anim', 'assets/sprites/boss_bull_jump_ram_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('bat_fly_anim', 'assets/sprites/bat_fly_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('exit_door', 'assets/sprites/exit_door_sheet_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('hedgehog_walk', 'assets/sprites/hedgehog_walk_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('golden_key_anim', 'assets/sprites/golden_key_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('berry_gem_anim', 'assets/sprites/berry_gem_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Audio
    this.load.audio('bgm_menu', 'assets/audio/bgm_menu.mp3');
    this.load.audio('bgm_forest', 'assets/audio/bgm_forest.mp3');
    this.load.audio('bgm_boss', 'assets/audio/bgm_boss.mp3');
    this.load.audio('sfx_jump', 'assets/audio/sfx_jump.wav');
    this.load.audio('sfx_bounce', 'assets/audio/sfx_bounce.wav');
    this.load.audio('sfx_key', 'assets/audio/sfx_key.wav');
    this.load.audio('sfx_door', 'assets/audio/sfx_door.wav');
    this.load.audio('sfx_gem', 'assets/audio/sfx_gem.wav');
    this.load.audio('sfx_hurt', 'assets/audio/sfx_hurt.wav');
    this.load.audio('sfx_rock_warn', 'assets/audio/sfx_rock_warn.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_flame', 'assets/audio/sfx_flame.wav');
    this.load.audio('sfx_enemy_poof', 'assets/audio/sfx_enemy_poof.wav');
    this.load.audio('sfx_checkpoint', 'assets/audio/sfx_checkpoint.wav');
    this.load.audio('sfx_boss_charge', 'assets/audio/sfx_boss_charge.wav');
    this.load.audio('sfx_boss_hit', 'assets/audio/sfx_boss_hit.wav');
  }

  public async create(): Promise<void> {
    // Keep crisp smooth cartoon linework on the dragon boy, grass block, bat, boss, UI, and level backgrounds even with pixelArt=true
    for (const key of [
      'dragon_boy_idle',
      'dragon_boy_happy',
      'dragon_boy_key_raise',
      'dragon_boy_run_sheet',
      'dragon_boy_jump_sheet',
      'dragon_boy_flame_sheet',
      'earth_block',
      'moving_platform',
      'bat',
      'bat_fly_anim',
      'boss_bull',
      'boss_bull_charge_anim',
      'boss_bull_angry_anim',
      'boss_bull_jump_ram_anim',
      'bg_forest_green',
      'bg_forest_waterfall',
      'bg_forest_autumn',
      'bg_forest_twilight',
      'bg_forest_storm',
      'title_bg',
      'selector_bg',
      'btn_menu_settings',
      'btn_menu_shop',
      'btn_menu_map',
      'btn_menu_play',
      'btn_exit2',
      'lvl_button_01',
      'lvl_button_02',
      'lvl_button_03',
      'lvl_button_lock',
      'selector_guardian',
    ]) {
      if (this.textures.exists(key)) {
        this.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    this.createParticleTextures();
    this.createAnimations();

    // Explicitly trigger and await Tovari Sans font before creating HudScene text
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load("16px 'Tovari Sans'"),
          document.fonts.load("24px 'Tovari Sans'"),
          document.fonts.ready,
        ]),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed even if font readiness check errors
    }

    const save = await (this.savePromise ??
      Promise.race([
        loadSaveData(),
        new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 150)),
      ]));

    for (const el of this.loadingElements) {
      if (el.active) el.destroy();
    }
    this.loadingElements = [];

    if (!this.scene.isActive('GameScene')) {
      this.scene.start('GameScene', { save });
    }
    if (!this.scene.isActive('HudScene')) {
      this.scene.launch('HudScene');
    }
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('sparkle_px')) {
      const tex = this.textures.createCanvas('sparkle_px', 16, 16);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 16, 16);
        ctx.fillStyle = '#fff9c4';
        ctx.fillRect(6, 1, 4, 14);
        ctx.fillRect(1, 6, 14, 4);
        ctx.fillStyle = '#ffd54f';
        ctx.fillRect(4, 4, 8, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6, 6, 4, 4);
        tex.refresh();
      }
    }

    if (!this.textures.exists('dust_px')) {
      const tex = this.textures.createCanvas('dust_px', 12, 12);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 12, 12);
        ctx.fillStyle = '#f5f0dc';
        ctx.fillRect(2, 2, 8, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(4, 4, 4, 4);
        tex.refresh();
      }
    }

    if (!this.textures.exists('warn_px')) {
      const tex = this.textures.createCanvas('warn_px', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 32, 32);
        ctx.fillStyle = '#5d241b';
        ctx.fillRect(10, 2, 12, 28);
        ctx.fillRect(6, 6, 20, 20);
        ctx.fillRect(2, 10, 28, 12);
        ctx.fillStyle = '#ff7058';
        ctx.fillRect(11, 4, 10, 24);
        ctx.fillRect(4, 11, 24, 10);
        ctx.fillRect(7, 7, 18, 18);
        ctx.fillStyle = '#fff8dc';
        ctx.fillRect(14, 7, 4, 11);
        ctx.fillRect(14, 21, 4, 4);
        tex.refresh();
      }
    }

    if (!this.textures.exists('flame_proj')) {
      const tex = this.textures.createCanvas('flame_proj', 40, 24);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 40, 24);
        ctx.fillStyle = '#ff3d1f';
        ctx.beginPath();
        ctx.moveTo(39, 12);
        ctx.quadraticCurveTo(28, 1, 14, 3);
        ctx.lineTo(2, 6);
        ctx.lineTo(8, 10);
        ctx.lineTo(0, 12);
        ctx.lineTo(8, 14);
        ctx.lineTo(2, 18);
        ctx.lineTo(14, 21);
        ctx.quadraticCurveTo(28, 23, 39, 12);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ff9224';
        ctx.beginPath();
        ctx.moveTo(36, 12);
        ctx.quadraticCurveTo(27, 4, 16, 6);
        ctx.lineTo(8, 9);
        ctx.lineTo(12, 12);
        ctx.lineTo(8, 15);
        ctx.lineTo(16, 18);
        ctx.quadraticCurveTo(27, 20, 36, 12);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff49c';
        ctx.beginPath();
        ctx.ellipse(27, 12, 7, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(29, 12, 3.5, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
      }
    }

    if (!this.textures.exists('ember_px')) {
      const tex = this.textures.createCanvas('ember_px', 12, 12);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 12, 12);
        ctx.fillStyle = '#ff8c24';
        ctx.fillRect(2, 2, 8, 8);
        ctx.fillStyle = '#fff5a8';
        ctx.fillRect(4, 4, 4, 4);
        tex.refresh();
      }
    }

    const drawPixelHeart = (key: string, fill: string, hi: string, outline: string) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, 16, 16);
      if (!tex) return;
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, 16, 16);
      const rows = [
        '................',
        '..oooo....oooo..',
        '.oFFFFo..oFFFFo.',
        'oFFhhFFooFFFFFFo',
        'oFFhFFFFFFFFFFFo',
        'oFFFFFFFFFFFFFFo',
        'oFFFFFFFFFFFFFFo',
        '.oFFFFFFFFFFFFo.',
        '..oFFFFFFFFFFo..',
        '...oFFFFFFFFo...',
        '....oFFFFFFo....',
        '.....oFFFFo.....',
        '......oFFo......',
        '.......oo.......',
        '................',
        '................',
      ];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const ch = rows[y][x];
          if (ch === '.') continue;
          ctx.fillStyle = ch === 'o' ? outline : ch === 'h' ? hi : fill;
          ctx.fillRect(x, y, 1, 1);
        }
      }
      tex.refresh();
    };
    drawPixelHeart('heart_full', '#ff4f70', '#ffd1dc', '#3a141d');
    drawPixelHeart('heart_empty', '#3d2d2b', '#523e3b', '#221513');

    // Split arched double-door leaves cleanly down the center seam (x=128)
    const doorLeafSrc = this.textures.exists('door_leaf')
      ? (this.textures.get('door_leaf').getSourceImage() as CanvasImageSource)
      : null;
    if (doorLeafSrc) {
      if (!this.textures.exists('door_leaf_left')) {
        const tex = this.textures.createCanvas('door_leaf_left', 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 256, 256);
          ctx.drawImage(doorLeafSrc, 0, 0, 128, 256, 0, 0, 128, 256);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = 'rgba(72, 34, 14, 0.45)';
          ctx.fillRect(126, 0, 2, 256);
          ctx.globalCompositeOperation = 'source-over';
          tex.refresh();
        }
      }
      if (!this.textures.exists('door_leaf_right')) {
        const tex = this.textures.createCanvas('door_leaf_right', 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 256, 256);
          ctx.drawImage(doorLeafSrc, 128, 0, 128, 256, 128, 0, 128, 256);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = 'rgba(72, 34, 14, 0.45)';
          ctx.fillRect(128, 0, 2, 256);
          ctx.globalCompositeOperation = 'source-over';
          tex.refresh();
        }
      }
    }

    // Rich warm golden portal interior clipped strictly to the arch silhouette
    const doorGlowSrc = this.textures.exists('door_glow')
      ? (this.textures.get('door_glow').getSourceImage() as CanvasImageSource)
      : null;
    if (doorGlowSrc && !this.textures.exists('door_portal_glow')) {
      const tex = this.textures.createCanvas('door_portal_glow', 256, 256);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 256, 256);
        ctx.drawImage(doorGlowSrc, 0, 0);
        ctx.globalCompositeOperation = 'source-atop';

        const rad = ctx.createRadialGradient(128, 150, 10, 128, 148, 108);
        rad.addColorStop(0, '#fffdf0');
        rad.addColorStop(0.32, '#ffef9c');
        rad.addColorStop(0.72, '#ffc94d');
        rad.addColorStop(1, '#d97a28');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, 256, 256);

        // Soft warm diagonal sunbeams inside the portal
        ctx.fillStyle = 'rgba(255, 252, 224, 0.28)';
        ctx.beginPath();
        ctx.moveTo(96, 42);
        ctx.lineTo(132, 42);
        ctx.lineTo(106, 244);
        ctx.lineTo(66, 244);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 250, 210, 0.22)';
        ctx.beginPath();
        ctx.moveTo(142, 42);
        ctx.lineTo(170, 42);
        ctx.lineTo(186, 244);
        ctx.lineTo(144, 244);
        ctx.closePath();
        ctx.fill();

        // Subtle arched inner shadow along top/sides for depth
        const edge = ctx.createLinearGradient(58, 0, 198, 0);
        edge.addColorStop(0, 'rgba(130, 58, 14, 0.35)');
        edge.addColorStop(0.14, 'rgba(130, 58, 14, 0)');
        edge.addColorStop(0.86, 'rgba(130, 58, 14, 0)');
        edge.addColorStop(1, 'rgba(130, 58, 14, 0.35)');
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, 256, 256);

        ctx.globalCompositeOperation = 'source-over';
        tex.refresh();
      }
    }

    // Soft additive-friendly threshold aura behind the open doorway
    if (!this.textures.exists('door_threshold_aura')) {
      const tex = this.textures.createCanvas('door_threshold_aura', 256, 256);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 256, 256);
        const aura = ctx.createRadialGradient(128, 152, 12, 128, 152, 118);
        aura.addColorStop(0, 'rgba(255, 244, 178, 0.62)');
        aura.addColorStop(0.45, 'rgba(255, 214, 98, 0.26)');
        aura.addColorStop(1, 'rgba(255, 195, 70, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 256, 256);
        tex.refresh();
      }
    }

    // Crisp golden ring for key unlock burst
    if (!this.textures.exists('unlock_ring_px')) {
      const tex = this.textures.createCanvas('unlock_ring_px', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 64, 64);
        ctx.strokeStyle = 'rgba(255, 215, 64, 0.85)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(32, 32, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fffce0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(32, 32, 24, 0, Math.PI * 2);
        ctx.stroke();
        tex.refresh();
      }
    }

    const drawUiStar = (key: string, fillTop: string, fillBottom: string, strokeCol: string, glossAlpha: number) => {
      if (this.textures.exists(key)) return;
      const size = 48;
      const tex = this.textures.createCanvas(key, size, size);
      if (!tex) return;
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, size, size);
      const cx = size * 0.5;
      const cy = size * 0.52;
      const outerR = 19;
      const innerR = 8.8;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, cy - outerR, 0, cy + outerR);
      grad.addColorStop(0, fillTop);
      grad.addColorStop(1, fillBottom);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = strokeCol;
      ctx.stroke();

      if (glossAlpha > 0) {
        ctx.fillStyle = `rgba(255,255,255,${glossAlpha})`;
        ctx.beginPath();
        ctx.ellipse(cx - 3, cy - 6, 4.5, 2.5, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    };

    drawUiStar('ui_star_filled', '#fff078', '#f5a60a', '#7c4700', 0.65);
    drawUiStar('ui_star_empty', '#c8c4b4', '#9e9988', '#6b6554', 0.2);
  }

  private createAnimations(): void {
    if (!this.anims.exists('dragon_boy_run_start')) {
      this.anims.create({
        key: 'dragon_boy_run_start',
        frames: this.anims.generateFrameNumbers('dragon_boy_run_sheet', {
          frames: [0, 1, 2, 3],
        }),
        frameRate: 18,
        repeat: 0,
      });
    }

    if (!this.anims.exists('dragon_boy_run_loop')) {
      this.anims.create({
        key: 'dragon_boy_run_loop',
        frames: this.anims.generateFrameNumbers('dragon_boy_run_sheet', {
          frames: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        }),
        frameRate: 14,
        repeat: -1,
      });
    }

    if (!this.anims.exists('dragon_boy_run_stop')) {
      this.anims.create({
        key: 'dragon_boy_run_stop',
        frames: this.anims.generateFrameNumbers('dragon_boy_run_sheet', {
          frames: [23, 24, 25],
        }),
        frameRate: 18,
        repeat: 0,
      });
    }

    if (!this.anims.exists('dragon_boy_jump_rise')) {
      this.anims.create({
        key: 'dragon_boy_jump_rise',
        frames: this.anims.generateFrameNumbers('dragon_boy_jump_sheet', {
          frames: [1, 2, 3, 4, 7, 8, 9],
        }),
        frameRate: 16,
        repeat: 0,
      });
    }

    if (!this.anims.exists('dragon_boy_jump_apex')) {
      this.anims.create({
        key: 'dragon_boy_jump_apex',
        frames: this.anims.generateFrameNumbers('dragon_boy_jump_sheet', {
          frames: [9, 10, 11],
        }),
        frameRate: 10,
        repeat: -1,
      });
    }

    if (!this.anims.exists('dragon_boy_jump_fall')) {
      this.anims.create({
        key: 'dragon_boy_jump_fall',
        frames: this.anims.generateFrameNumbers('dragon_boy_jump_sheet', {
          frames: [12, 13, 14, 15, 16, 18],
        }),
        frameRate: 14,
        repeat: 0,
      });
    }

    if (!this.anims.exists('dragon_boy_jump_land')) {
      this.anims.create({
        key: 'dragon_boy_jump_land',
        frames: this.anims.generateFrameNumbers('dragon_boy_jump_sheet', {
          frames: [19, 20, 21, 22, 25, 26, 27],
        }),
        frameRate: 22,
        repeat: 0,
      });
    }

    if (!this.anims.exists('dragon_boy_breath')) {
      this.anims.create({
        key: 'dragon_boy_breath',
        frames: this.anims.generateFrameNumbers('dragon_boy_flame_sheet', {
          frames: [0, 1, 1, 1, 0],
        }),
        frameRate: 16,
        repeat: 0,
      });
    }

    if (!this.anims.exists('hedgehog_patrol')) {
      this.anims.create({
        key: 'hedgehog_patrol',
        frames: this.anims.generateFrameNumbers('hedgehog_walk', { start: 6, end: 21 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    if (!this.anims.exists('key_float')) {
      this.anims.create({
        key: 'key_float',
        frames: this.anims.generateFrameNumbers('golden_key_anim', { start: 0, end: 23 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    if (!this.anims.exists('star_float')) {
      this.anims.create({
        key: 'star_float',
        frames: this.anims.generateFrameNumbers('berry_gem_anim', { start: 0, end: 23 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    if (!this.anims.exists('boss_bull_charge')) {
      this.anims.create({
        key: 'boss_bull_charge',
        frames: this.anims.generateFrameNumbers('boss_bull_charge_anim', {
          frames: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        }),
        frameRate: 14,
        repeat: -1,
      });
    }

    if (!this.anims.exists('boss_bull_angry')) {
      this.anims.create({
        key: 'boss_bull_angry',
        frames: this.anims.generateFrameNumbers('boss_bull_angry_anim', {
          start: 3,
          end: 18,
        }),
        frameRate: 14,
        repeat: -1,
      });
    }

    if (!this.anims.exists('boss_bull_recover')) {
      this.anims.create({
        key: 'boss_bull_recover',
        frames: this.anims.generateFrameNumbers('boss_bull_angry_anim', {
          frames: [24, 25, 26, 27],
        }),
        frameRate: 10,
        repeat: 0,
      });
    }

    if (!this.anims.exists('boss_bull_jump_windup')) {
      this.anims.create({
        key: 'boss_bull_jump_windup',
        frames: this.anims.generateFrameNumbers('boss_bull_jump_ram_anim', {
          frames: [2, 3, 4, 5, 6],
        }),
        frameRate: 12,
        repeat: 0,
      });
    }

    if (!this.anims.exists('boss_bull_jump_leap')) {
      this.anims.create({
        key: 'boss_bull_jump_leap',
        frames: this.anims.generateFrameNumbers('boss_bull_jump_ram_anim', {
          frames: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
        }),
        frameRate: 14,
        repeat: 0,
      });
    }

    if (!this.anims.exists('boss_bull_jump_land')) {
      this.anims.create({
        key: 'boss_bull_jump_land',
        frames: this.anims.generateFrameNumbers('boss_bull_jump_ram_anim', {
          frames: [22, 23, 24, 25, 26, 27, 28],
        }),
        frameRate: 14,
        repeat: 0,
      });
    }

    if (!this.anims.exists('bat_fly')) {
      this.anims.create({
        key: 'bat_fly',
        frames: this.anims.generateFrameNumbers('bat_fly_anim', {
          frames: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25],
        }),
        frameRate: 12,
        repeat: -1,
      });
    }
  }
}
