import Phaser from 'phaser';
import { syncUiCamera } from '../display';
import { getTranslations } from '../i18n';
import { getInitialLanguage, loadSaveData } from '../platform';
import type { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  private loadingElements: Phaser.GameObjects.GameObject[] = [];
  private loadingResizeHandler?: () => void;
  private savePromise?: Promise<SaveData | undefined>;

  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    this.cameras.main.setBackgroundColor('#000000');

    let progressValue = 0;
    const bgRect = this.add.rectangle(0, 0, 1, 1, 0x000000, 1).setOrigin(0, 0).setDepth(0);
    const box = this.add.graphics().setDepth(2);
    const fill = this.add.graphics().setDepth(3);

    const initialLang = getInitialLanguage();
    const label = this.add
      .text(0, 0, getTranslations(initialLang).loadingForest, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '20px',
        color: '#f4f1e6',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(3);

    let logoImg: Phaser.GameObjects.Image | undefined;
    let barLeft = 0;
    let barTop = 0;
    let barW = 320;
    let barH = 20;
    let lastLabelFontSize = 0;

    const drawProgressFill = (): void => {
      if (!fill.active) return;
      fill.clear();
      if (progressValue > 0) {
        fill.fillStyle(0xffffff, 1);
        fill.fillRoundedRect(barLeft, barTop, Math.max(8, barW * progressValue), barH, 6);
      }
    };

    const layoutLoadingUi = (): void => {
      if (!bgRect.active || !this.cameras?.main) return;
      const { width: vw, height: vh } = syncUiCamera(this);
      const compact = Math.min(vw, vh) < 520;

      bgRect.setPosition(0, 0).setSize(vw, vh);

      barW = Math.min(compact ? 300 : 380, Math.max(180, vw - 56));
      barH = compact ? 16 : 20;
      const boxPad = compact ? 6 : 8;
      const boxW = barW + boxPad * 2;
      const boxH = barH + boxPad * 2;
      const bottomMargin = compact ? 22 : 40;
      const barCenterY = vh - bottomMargin - boxH * 0.5;
      barLeft = vw * 0.5 - barW * 0.5;
      barTop = barCenterY - barH * 0.5;
      const boxTop = barCenterY - boxH * 0.5;

      box.clear();
      box.fillStyle(0x000000, 1);
      box.fillRoundedRect(vw * 0.5 - boxW * 0.5, boxTop, boxW, boxH, 10);
      box.lineStyle(2, 0xffffff, 1);
      box.strokeRoundedRect(vw * 0.5 - boxW * 0.5, boxTop, boxW, boxH, 10);

      drawProgressFill();

      const labelFontSize = compact ? 16 : 20;
      if (labelFontSize !== lastLabelFontSize) {
        lastLabelFontSize = labelFontSize;
        label.setFontSize(labelFontSize);
      }
      label.setPosition(vw * 0.5, boxTop - (compact ? 10 : 14));

      if (logoImg && logoImg.active) {
        const labelTopY = label.y - label.displayHeight;
        const availableH = Math.max(80, labelTopY - (compact ? 24 : 44));
        const maxLogoW = Math.min(vw * (compact ? 0.56 : 0.48), 440);
        const maxLogoH = Math.min(availableH * 0.72, 290);
        const scale = Math.min(maxLogoW / logoImg.width, maxLogoH / logoImg.height);
        logoImg.setScale(scale);
        logoImg.setPosition(vw * 0.5, Math.round(labelTopY * 0.52));
      }
    };

    const showLogo = (): void => {
      if (!bgRect.active || logoImg || !this.textures.exists('jb_games_logo')) return;
      this.textures.get('jb_games_logo').setFilter(Phaser.Textures.FilterMode.LINEAR);
      logoImg = this.add.image(0, 0, 'jb_games_logo').setOrigin(0.5).setDepth(1);
      this.loadingElements.push(logoImg);
      layoutLoadingUi();
    };

    this.loadingElements = [bgRect, box, fill, label];
    layoutLoadingUi();

    this.loadingResizeHandler = () => layoutLoadingUi();
    this.scale.on('resize', this.loadingResizeHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.loadingResizeHandler) {
        this.scale.off('resize', this.loadingResizeHandler);
        this.loadingResizeHandler = undefined;
      }
    });

    if (this.textures.exists('jb_games_logo')) {
      showLogo();
    } else {
      this.load.once('filecomplete-image-jb_games_logo', showLogo);
      this.load.image('jb_games_logo', 'assets/ui/jb_games_logo.png');
    }

    this.savePromise = Promise.race([
      loadSaveData(),
      new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 150)),
    ]);
    void this.savePromise.then((save) => {
      if (save && label.active && save.language !== initialLang) {
        label.setText(getTranslations(save.language).loadingForest);
        layoutLoadingUi();
      }
    });

    if (document.fonts) {
      void Promise.all([
        document.fonts.load("400 20px 'Baloo Cyrillic'"),
        document.fonts.load("400 24px 'Baloo Cyrillic'", 'Приключения'),
        document.fonts.ready,
      ]).then(() => {
        if (label.active) {
          label.updateText();
          layoutLoadingUi();
        }
      });
    }

    this.load.on('progress', (val: number) => {
      progressValue = Phaser.Math.Clamp(val, 0, 1);
      drawProgressFill();
    });

    // Backgrounds (bg_level_2..8 lazy-load immediately after boot for instant startup)
    this.load.image('title_bg_nologo', 'assets/backgrounds/title_bg_nologo.jpg');
    this.load.image('selector_bg', 'assets/backgrounds/selector_bg.jpg');
    this.load.image('character_bg', 'assets/backgrounds/character_bg.jpg');
    this.load.image('forest_sky', 'assets/backgrounds/forest_sky.png');
    this.load.image('forest_mid', 'assets/backgrounds/forest_mid.png');
    this.load.image('bg_level_1', 'assets/backgrounds/bg_level_1.jpg');

    // Menu & Selector UI assets
    this.load.image('title_logo', 'assets/ui/title_logo.png');
    this.load.image('btn_menu_settings', 'assets/ui/btn_menu_settings.png');
    this.load.image('btn_menu_shop', 'assets/ui/btn_menu_shop.png');
    this.load.image('btn_menu_map', 'assets/ui/btn_menu_map.png');
    this.load.image('btn_menu_play', 'assets/ui/btn_menu_play.png');
    this.load.image('btn_exit2', 'assets/ui/btn_exit2.png');
    this.load.image('selector_panel', 'assets/ui/selector_panel.png');
    this.load.image('selector_title_back', 'assets/ui/selector_title_back.png');
    this.load.image('selector_star_counter_back', 'assets/ui/selector_star_counter_back.png');
    this.load.image('lvl_btn_gold', 'assets/ui/lvl_btn_gold.png');
    this.load.image('lvl_btn_open', 'assets/ui/lvl_btn_open.png');
    this.load.image('lvl_btn_locked', 'assets/ui/lvl_btn_locked.png');
    this.load.image('lvl_btn_padlock', 'assets/ui/lvl_btn_padlock.png');
    this.load.image('selector_star_gold', 'assets/ui/selector_star_gold.png');
    this.load.image('selector_star_gray', 'assets/ui/selector_star_gray.png');
    this.load.image('selector_chest_closed', 'assets/ui/selector_chest_closed.png');
    this.load.image('selector_chest_closed_body', 'assets/ui/selector_chest_closed_body.png');
    this.load.image('selector_chest_lock', 'assets/ui/selector_chest_lock.png');
    this.load.image('selector_chest_open', 'assets/ui/selector_chest_open.png');
    this.load.image('selector_guardian', 'assets/ui/selector_guardian.png');
    this.load.image('selector_guardian_defeated', 'assets/ui/selector_guardian_defeated.png');
    this.load.image('selector_pedestal', 'assets/ui/selector_pedestal.png');
    this.load.image('selector_arrow_left', 'assets/ui/selector_arrow_left.png');
    this.load.image('selector_arrow_right', 'assets/ui/selector_arrow_right.png');
    this.load.image('selector_dot_active', 'assets/ui/selector_dot_active.png');
    this.load.image('selector_dot_inactive', 'assets/ui/selector_dot_inactive.png');

    // In-level HUD & Mobile Touch UI assets
    this.load.image('hud_pill_outer', 'assets/ui/hud_pill_outer.png');
    this.load.image('hud_pill_slot', 'assets/ui/hud_pill_slot.png');
    this.load.image('hud_heart', 'assets/ui/hud_heart.png');
    this.load.image('hud_star', 'assets/ui/hud_star.png');
    this.load.image('hud_coin', 'assets/ui/hud_coin.png');
    this.load.image('hud_key_gold', 'assets/ui/hud_key_gold.png');
    this.load.image('hud_key_empty', 'assets/ui/hud_key_empty.png');
    this.load.image('hud_btn_sound_off', 'assets/ui/hud_btn_sound_off.png');
    this.load.image('hud_btn_sound_on', 'assets/ui/hud_btn_sound_on.png');
    this.load.image('hud_btn_back', 'assets/ui/hud_btn_back.png');
    this.load.image('hud_btn_pause', 'assets/ui/hud_btn_pause.png');
    this.load.image('hud_btn_pause_active', 'assets/ui/hud_btn_pause_active.png');
    this.load.image('hud_btn_settings', 'assets/ui/hud_btn_settings.png');
    this.load.image('pause_btn_restart', 'assets/ui/pause_btn_restart.png');
    this.load.image('pause_btn_resume', 'assets/ui/pause_btn_resume.png');
    this.load.image('pause_btn_selector', 'assets/ui/pause_btn_selector.png');
    this.load.image('pause_icon_sound', 'assets/ui/pause_icon_sound.png');
    this.load.image('pause_icon_music', 'assets/ui/pause_icon_music.png');
    this.load.image('pause_slider_track', 'assets/ui/pause_slider_track.png');
    this.load.image('pause_slider_fill', 'assets/ui/pause_slider_fill.png');
    this.load.image('pause_slider_knob', 'assets/ui/pause_slider_knob.png');
    this.load.image('touch_dpad_base', 'assets/ui/touch_dpad_base.png');
    this.load.image('touch_dpad_knob', 'assets/ui/touch_dpad_knob.png');
    this.load.image('touch_btn_fire', 'assets/ui/touch_btn_fire.png');
    this.load.image('touch_btn_jump', 'assets/ui/touch_btn_jump.png');

    // Level Complete window UI assets
    this.load.image('lc_card', 'assets/ui/lc_card.png');
    this.load.image('lc_ribbon', 'assets/ui/lc_ribbon.png');
    this.load.image('lc_boss_ribbon', 'assets/ui/lc_boss_ribbon.png');
    this.load.image('lc_boss_victory_en', 'assets/ui/lc_boss_victory_en.png');
    this.load.image('lc_star_gold', 'assets/ui/lc_star_gold.png');
    this.load.image('lc_star_empty', 'assets/ui/lc_star_empty.png');
    this.load.image('lc_btn_selector', 'assets/ui/lc_btn_selector.png');
    this.load.image('lc_btn_next', 'assets/ui/lc_btn_next.png');
    for (let i = 1; i <= 10; i++) {
      const num = String(i).padStart(2, '0');
      this.load.image(`lc_blazzy_pose_${num}`, `assets/ui/lc_blazzy_pose_${num}.png`);
    }
    for (let i = 1; i <= 3; i++) {
      const num = String(i).padStart(2, '0');
      this.load.image(`lc_boss_defeat_pose_${num}`, `assets/ui/lc_boss_defeat_pose_${num}.png`);
    }

    // Level Failed window UI assets
    this.load.image('lf_ribbon', 'assets/ui/lf_ribbon.png');
    this.load.image('lf_hearts_empty', 'assets/ui/lf_hearts_empty.png');
    this.load.image('lf_btn_restart', 'assets/ui/lf_btn_restart.png');
    for (let i = 1; i <= 4; i++) {
      const num = String(i).padStart(2, '0');
      this.load.image(`lf_blazzy_pose_${num}`, `assets/ui/lf_blazzy_pose_${num}.png`);
    }

    // Static sprites
    this.load.image('dragon_boy_idle', 'assets/sprites/dragon_boy_idle.png');
    this.load.image('dragon_boy_happy', 'assets/sprites/dragon_boy_happy.png');
    this.load.image('dragon_boy_key_raise', 'assets/sprites/dragon_boy_key_raise.png');
    this.load.image('hedgehog', 'assets/sprites/hedgehog.png');
    this.load.image('bat', 'assets/sprites/bat.png');
    this.load.image('boss_bull', 'assets/sprites/boss_bull.png');
    this.load.image('checkpoint_pole_v3', 'assets/sprites/checkpoint_pole_v3.png');
    this.load.image('checkpoint_flag_v3', 'assets/sprites/checkpoint_flag_v3.png');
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
    this.load.audio('sfx_level_complete', 'assets/audio/sfx_level_complete.wav');
    this.load.audio('sfx_boss_victory', 'assets/audio/sfx_boss_victory.wav');
    this.load.audio('sfx_level_fail', 'assets/audio/sfx_level_fail.wav');
    this.load.audio('sfx_star_place', 'assets/audio/sfx_star_place.wav');
  }

  public async create(): Promise<void> {
    // Ensure every loaded texture uses smooth LINEAR filtering (with automatic LINEAR_MIPMAP_LINEAR on POT textures)
    for (const key of this.textures.getTextureKeys()) {
      if (key === '__DEFAULT' || key === '__MISSING' || key === '__WHITE') continue;
      this.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
    }

    this.createParticleTextures();
    this.createAnimations();

    // Explicitly trigger and await Baloo Cyrillic (700) before creating HudScene text
    try {
      if (document.fonts) {
        await Promise.race([
          Promise.all([
            document.fonts.load("400 16px 'Baloo Cyrillic'"),
            document.fonts.load("400 24px 'Baloo Cyrillic'"),
            document.fonts.load(
              "400 32px 'Baloo Cyrillic'",
              'Приключения Играть Уровень пройден Победа Босс повержен Уровень провален Закончились жизни Селектор Дальше Заново'
            ),
            document.fonts.ready,
          ]),
          new Promise((resolve) => setTimeout(resolve, 200)),
        ]);
      }
    } catch {
      // Proceed even if font readiness check errors
    }

    const save = await (this.savePromise ??
      Promise.race([
        loadSaveData(),
        new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 100)),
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

  private enableHighQualitySmoothing(ctx: CanvasRenderingContext2D): void {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('sparkle_px')) {
      const tex = this.textures.createCanvas('sparkle_px', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 32, 32);
        const glow = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
        glow.addColorStop(0.35, 'rgba(255, 245, 180, 0.92)');
        glow.addColorStop(0.7, 'rgba(255, 213, 79, 0.35)');
        glow.addColorStop(1, 'rgba(255, 213, 79, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 32, 32);

        ctx.fillStyle = '#fffdf0';
        ctx.beginPath();
        ctx.moveTo(16, 2);
        ctx.quadraticCurveTo(18, 14, 30, 16);
        ctx.quadraticCurveTo(18, 18, 16, 30);
        ctx.quadraticCurveTo(14, 18, 2, 16);
        ctx.quadraticCurveTo(14, 14, 16, 2);
        ctx.closePath();
        ctx.fill();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    if (!this.textures.exists('dust_px')) {
      const tex = this.textures.createCanvas('dust_px', 16, 16);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 16, 16);
        const puff = ctx.createRadialGradient(8, 8, 1, 8, 8, 7.5);
        puff.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
        puff.addColorStop(0.55, 'rgba(245, 240, 220, 0.85)');
        puff.addColorStop(1, 'rgba(245, 240, 220, 0)');
        ctx.fillStyle = puff;
        ctx.beginPath();
        ctx.arc(8, 8, 7.5, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    if (!this.textures.exists('warn_px')) {
      const tex = this.textures.createCanvas('warn_px', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 128, 128);
        ctx.fillStyle = '#5d241b';
        ctx.beginPath();
        ctx.arc(64, 64, 56, 0, Math.PI * 2);
        ctx.fill();

        const badgeGrad = ctx.createLinearGradient(0, 14, 0, 114);
        badgeGrad.addColorStop(0, '#ff8a73');
        badgeGrad.addColorStop(1, '#e84d35');
        ctx.fillStyle = badgeGrad;
        ctx.beginPath();
        ctx.arc(64, 64, 48, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff8dc';
        ctx.beginPath();
        ctx.roundRect(56, 28, 16, 44, 8);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(64, 92, 9, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    if (!this.textures.exists('flame_proj')) {
      const tex = this.textures.createCanvas('flame_proj', 160, 96);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 160, 96);
        ctx.save();
        ctx.scale(4, 4);

        const outerGrad = ctx.createLinearGradient(0, 12, 39, 12);
        outerGrad.addColorStop(0, '#d9230f');
        outerGrad.addColorStop(0.55, '#ff4d1a');
        outerGrad.addColorStop(1, '#ff8824');
        ctx.fillStyle = outerGrad;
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

        ctx.fillStyle = '#ffa62e';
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
        ctx.restore();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // 8-frame seamless animated fireball/flame stream spritesheet (1024x256 POT -> 4x2 frames of 256x128)
    if (!this.textures.exists('flame_stream_sheet')) {
      const tex = this.textures.createCanvas('flame_stream_sheet', 1024, 256);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 1024, 256);

        const fw = 256;
        const fh = 128;

        for (let i = 0; i < 8; i++) {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const ox = col * fw;
          const oy = row * fh;
          const phase = (i / 8) * Math.PI * 2;

          ctx.save();
          ctx.translate(ox, oy);
          ctx.beginPath();
          ctx.rect(0, 0, fw, fh);
          ctx.clip();

          const cy = fh * 0.5;
          const noseX = 228 + Math.sin(phase) * 3.5;
          const w1 = Math.sin(phase) * 9;
          const w2 = Math.sin(phase + 1.9) * 10;
          const w3 = Math.cos(phase + 0.7) * 8;
          const w4 = Math.sin(phase + 3.4) * 7;

          // 1. Soft outer deep red-orange heat halo baked gently around the flame silhouette
          const haloGrad = ctx.createRadialGradient(184, cy, 12, 166, cy, 88);
          haloGrad.addColorStop(0, 'rgba(255, 130, 32, 0.42)');
          haloGrad.addColorStop(0.55, 'rgba(232, 54, 16, 0.22)');
          haloGrad.addColorStop(1, 'rgba(196, 26, 8, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.ellipse(166, cy, 88, 52, 0, 0, Math.PI * 2);
          ctx.fill();

          // 2. Deep red-orange outer flame envelope with animated licking tendrils
          const outerGrad = ctx.createLinearGradient(16, cy, noseX, cy);
          outerGrad.addColorStop(0, 'rgba(186, 22, 10, 0.08)');
          outerGrad.addColorStop(0.18, 'rgba(214, 34, 12, 0.82)');
          outerGrad.addColorStop(0.55, '#f24312');
          outerGrad.addColorStop(0.84, '#ff6e1a');
          outerGrad.addColorStop(1, '#ff9d2e');
          ctx.fillStyle = outerGrad;
          ctx.beginPath();
          ctx.moveTo(noseX, cy);
          // Upper contour: plump curved nose -> undulating tendrils -> pointed tail tip
          ctx.bezierCurveTo(noseX - 6, cy - 30, 186, cy - 42 + w1 * 0.4, 146, cy - 36 + w2 * 0.55);
          ctx.quadraticCurveTo(126, cy - 48 + w1 * 0.8, 104, cy - 33 + w3 * 0.6);
          ctx.quadraticCurveTo(86, cy - 42 + w2 * 0.85, 62, cy - 22 + w4 * 0.7);
          ctx.quadraticCurveTo(42, cy - 26 + w1 * 0.75, 18 + Math.sin(phase) * 6, cy - 6 + w3 * 0.65);
          ctx.quadraticCurveTo(44, cy - 2 + w2 * 0.4, 12 + Math.cos(phase + 1.2) * 7, cy + w1 * 0.55);
          ctx.quadraticCurveTo(44, cy + 5 + w3 * 0.4, 22 + Math.cos(phase) * 6, cy + 12 + w4 * 0.6);
          // Lower contour: symmetrical yet out-of-phase flame licks back to nose
          ctx.quadraticCurveTo(50, cy + 29 - w2 * 0.75, 74, cy + 23 - w1 * 0.7);
          ctx.quadraticCurveTo(96, cy + 42 - w3 * 0.85, 122, cy + 33 - w4 * 0.6);
          ctx.quadraticCurveTo(148, cy + 47 - w2 * 0.65, 168, cy + 37 - w1 * 0.45);
          ctx.bezierCurveTo(194, cy + 38, noseX - 6, cy + 30, noseX, cy);
          ctx.closePath();
          ctx.fill();

          // 3. Detached curling outer flame wisps peeling off top and bottom shoulders
          const peelTopX = 96 - ((i * 11) % 58);
          const peelTopY = cy - 36 - Math.sin(phase + 0.6) * 7;
          ctx.fillStyle = 'rgba(255, 92, 22, 0.84)';
          ctx.beginPath();
          ctx.ellipse(peelTopX, peelTopY, 13, 5.5, -0.32, 0, Math.PI * 2);
          ctx.fill();

          const peelBotX = 112 - (((i + 4) * 11) % 58);
          const peelBotY = cy + 35 + Math.cos(phase + 0.4) * 7;
          ctx.fillStyle = 'rgba(255, 84, 20, 0.82)';
          ctx.beginPath();
          ctx.ellipse(peelBotX, peelBotY, 12, 5, 0.3, 0, Math.PI * 2);
          ctx.fill();

          // 4. Vibrant orange-amber mid flame layer
          const midGrad = ctx.createLinearGradient(56, cy, noseX - 8, cy);
          midGrad.addColorStop(0, 'rgba(255, 96, 18, 0.25)');
          midGrad.addColorStop(0.28, '#ff7d1c');
          midGrad.addColorStop(0.68, '#ffb32b');
          midGrad.addColorStop(1, '#ffe066');
          ctx.fillStyle = midGrad;
          ctx.beginPath();
          ctx.moveTo(noseX - 6, cy);
          ctx.bezierCurveTo(noseX - 10, cy - 22, 182, cy - 30 - w2 * 0.3, 146, cy - 23 + w3 * 0.45);
          ctx.quadraticCurveTo(118, cy - 32 + w4 * 0.6, 92, cy - 16 + w1 * 0.55);
          ctx.quadraticCurveTo(68, cy - 14 + w2 * 0.5, 48 + Math.cos(phase) * 6, cy + w3 * 0.45);
          ctx.quadraticCurveTo(72, cy + 15 - w1 * 0.5, 98, cy + 17 - w4 * 0.55);
          ctx.quadraticCurveTo(124, cy + 31 - w2 * 0.55, 152, cy + 23 - w3 * 0.4);
          ctx.bezierCurveTo(186, cy + 28, noseX - 10, cy + 22, noseX - 6, cy);
          ctx.closePath();
          ctx.fill();

          // 5. Luminous golden-yellow inner flame tongue
          const innerGrad = ctx.createLinearGradient(108, cy, noseX - 14, cy);
          innerGrad.addColorStop(0, 'rgba(255, 210, 74, 0.25)');
          innerGrad.addColorStop(0.35, '#ffe066');
          innerGrad.addColorStop(0.75, '#fff5b0');
          innerGrad.addColorStop(1, '#fffef0');
          ctx.fillStyle = innerGrad;
          ctx.beginPath();
          ctx.moveTo(noseX - 13, cy);
          ctx.bezierCurveTo(noseX - 16, cy - 15, 182, cy - 19 + w1 * 0.2, 154, cy - 12 - w2 * 0.3);
          ctx.quadraticCurveTo(126, cy - 14 + w3 * 0.35, 102 + Math.sin(phase) * 5, cy + w4 * 0.3);
          ctx.quadraticCurveTo(128, cy + 14 - w1 * 0.35, 156, cy + 12 + w2 * 0.3);
          ctx.bezierCurveTo(184, cy + 18, noseX - 16, cy + 15, noseX - 13, cy);
          ctx.closePath();
          ctx.fill();

          // 6. Hot white-gold radiant core right near the nose
          const coreR = 24 + Math.sin(phase * 2) * 2.5;
          const coreGrad = ctx.createRadialGradient(192, cy, 2, 188, cy, coreR);
          coreGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
          coreGrad.addColorStop(0.42, 'rgba(255, 252, 214, 0.95)');
          coreGrad.addColorStop(0.78, 'rgba(255, 224, 110, 0.45)');
          coreGrad.addColorStop(1, 'rgba(255, 190, 60, 0)');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.ellipse(190, cy, coreR * 1.18, coreR * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
          tex.add(i, 0, ox, oy, fw, fh);
        }

        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Deep red-orange additive outer aura glow (128x128 POT)
    if (!this.textures.exists('flame_aura_glow')) {
      const tex = this.textures.createCanvas('flame_aura_glow', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 128, 128);
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 228, 140, 0.85)');
        grad.addColorStop(0.32, 'rgba(255, 126, 32, 0.56)');
        grad.addColorStop(0.68, 'rgba(232, 46, 14, 0.22)');
        grad.addColorStop(1, 'rgba(200, 24, 8, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Intense white-gold additive core flare (64x64 POT)
    if (!this.textures.exists('flame_core_tex')) {
      const tex = this.textures.createCanvas('flame_core_tex', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 64, 64);
        const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.32, 'rgba(255, 252, 206, 0.94)');
        grad.addColorStop(0.64, 'rgba(255, 188, 66, 0.42)');
        grad.addColorStop(1, 'rgba(255, 110, 20, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Painterly flame tongue / trailing wisp (64x64 POT, oriented facing right, tintable)
    if (!this.textures.exists('flame_wisp_tex')) {
      const tex = this.textures.createCanvas('flame_wisp_tex', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 64, 64);
        const grad = ctx.createLinearGradient(4, 32, 60, 32);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.72)');
        grad.addColorStop(0.72, 'rgba(255, 255, 255, 0.96)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(60, 32);
        ctx.bezierCurveTo(58, 16, 40, 12, 24, 18);
        ctx.quadraticCurveTo(12, 22, 4, 32);
        ctx.quadraticCurveTo(12, 42, 24, 46);
        ctx.bezierCurveTo(40, 52, 58, 48, 60, 32);
        ctx.closePath();
        ctx.fill();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Heat-wave / fiery shockwave glow ring (128x128 POT)
    if (!this.textures.exists('flame_ring_tex')) {
      const tex = this.textures.createCanvas('flame_ring_tex', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 128, 128);
        const outerRing = ctx.createRadialGradient(64, 64, 28, 64, 64, 60);
        outerRing.addColorStop(0, 'rgba(255, 160, 48, 0)');
        outerRing.addColorStop(0.45, 'rgba(255, 128, 28, 0.55)');
        outerRing.addColorStop(0.68, 'rgba(255, 232, 130, 0.92)');
        outerRing.addColorStop(0.84, 'rgba(255, 112, 24, 0.45)');
        outerRing.addColorStop(1, 'rgba(255, 72, 16, 0)');
        ctx.fillStyle = outerRing;
        ctx.beginPath();
        ctx.arc(64, 64, 60, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 252, 224, 0.92)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(64, 64, 46, 0, Math.PI * 2);
        ctx.stroke();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Streaked luminous spark for directional muzzle/trail/impact bursts (32x16 POT)
    if (!this.textures.exists('flame_spark_tex')) {
      const tex = this.textures.createCanvas('flame_spark_tex', 32, 16);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 32, 16);
        const grad = ctx.createLinearGradient(2, 8, 30, 8);
        grad.addColorStop(0, 'rgba(255, 110, 24, 0)');
        grad.addColorStop(0.45, 'rgba(255, 198, 72, 0.9)');
        grad.addColorStop(0.82, 'rgba(255, 255, 236, 1)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(30, 8);
        ctx.quadraticCurveTo(22, 3, 2, 8);
        ctx.quadraticCurveTo(22, 13, 30, 8);
        ctx.closePath();
        ctx.fill();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Soft warm smoke wisp for flame trail & dissipation (64x64 POT)
    if (!this.textures.exists('flame_smoke_tex')) {
      const tex = this.textures.createCanvas('flame_smoke_tex', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 64, 64);
        const lobes: Array<[number, number, number, number]> = [
          [32, 32, 22, 0.52],
          [23, 30, 15, 0.4],
          [40, 34, 15, 0.38],
          [32, 23, 14, 0.35],
        ];
        for (const [lx, ly, lr, la] of lobes) {
          const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr);
          g.addColorStop(0, `rgba(255, 246, 236, ${la})`);
          g.addColorStop(0.6, `rgba(232, 218, 206, ${la * 0.45})`);
          g.addColorStop(1, 'rgba(210, 196, 188, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();
        }
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    if (!this.textures.exists('ember_px')) {
      const tex = this.textures.createCanvas('ember_px', 16, 16);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 16, 16);
        const ember = ctx.createRadialGradient(8, 8, 1, 8, 8, 7.5);
        ember.addColorStop(0, 'rgba(255, 250, 196, 1)');
        ember.addColorStop(0.45, 'rgba(255, 148, 36, 0.92)');
        ember.addColorStop(1, 'rgba(255, 84, 20, 0)');
        ctx.fillStyle = ember;
        ctx.beginPath();
        ctx.arc(8, 8, 7.5, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    const drawRefHeart = (
      key: string,
      size: number,
      topColor: string,
      midColor: string,
      bottomColor: string,
      hiColor: string,
      rimColor: string,
      outlineColor: string
    ) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, size, size);
      if (!tex) return;
      const ctx = tex.getContext();
      this.enableHighQualitySmoothing(ctx);
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      const s = size / 256;
      ctx.scale(s, s);

      const heartPath = () => {
        ctx.beginPath();
        ctx.moveTo(128, 224);
        ctx.bezierCurveTo(56, 174, 24, 128, 24, 84);
        ctx.bezierCurveTo(24, 44, 54, 24, 86, 24);
        ctx.bezierCurveTo(106, 24, 120, 36, 128, 52);
        ctx.bezierCurveTo(136, 36, 150, 24, 170, 24);
        ctx.bezierCurveTo(202, 24, 232, 44, 232, 84);
        ctx.bezierCurveTo(232, 128, 200, 174, 128, 224);
        ctx.closePath();
      };

      // Bold crisp outer outline
      heartPath();
      ctx.lineWidth = 30;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = outlineColor;
      ctx.stroke();

      // Plump coral-red gradient fill
      heartPath();
      const grad = ctx.createLinearGradient(0, 24, 0, 224);
      grad.addColorStop(0, topColor);
      grad.addColorStop(0.55, midColor);
      grad.addColorStop(1, bottomColor);
      ctx.fillStyle = grad;
      ctx.fill();

      // Inner highlights clipped to heart silhouette
      ctx.save();
      heartPath();
      ctx.clip();

      // Soft upper-left curved gloss highlight
      ctx.fillStyle = hiColor;
      ctx.beginPath();
      ctx.ellipse(78, 72, 28, 17, -0.58, 0, Math.PI * 2);
      ctx.fill();

      // Gentle upper-right lobe blush
      ctx.fillStyle = rimColor;
      ctx.beginPath();
      ctx.ellipse(174, 68, 20, 11, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Subtle warm bottom-right rim catchlight
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(136, 208);
      ctx.bezierCurveTo(190, 168, 218, 126, 218, 86);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    };

    drawRefHeart(
      'heart_full',
      64,
      '#ff6e82',
      '#ff4c68',
      '#e3284b',
      'rgba(255, 222, 230, 0.82)',
      'rgba(255, 175, 190, 0.36)',
      '#5c1322'
    );
    drawRefHeart(
      'hud_heart',
      256,
      '#ff6e82',
      '#ff4c68',
      '#e3284b',
      'rgba(255, 222, 230, 0.82)',
      'rgba(255, 175, 190, 0.36)',
      '#5c1322'
    );
    drawRefHeart(
      'heart_empty',
      64,
      '#523e3b',
      '#42312e',
      '#322422',
      'rgba(255, 255, 255, 0.16)',
      'rgba(255, 255, 255, 0.08)',
      '#221513'
    );

    const drawRefCoin = (key: string, size: number) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, size, size);
      if (!tex) return;
      const ctx = tex.getContext();
      this.enableHighQualitySmoothing(ctx);
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      const s = size / 256;
      ctx.scale(s, s);

      // Bold dark brown outline
      ctx.beginPath();
      ctx.arc(128, 128, 102, 0, Math.PI * 2);
      ctx.lineWidth = 30;
      ctx.strokeStyle = '#5e3d0a';
      ctx.stroke();

      // Smooth bright gold outer rim
      const outerGrad = ctx.createLinearGradient(44, 34, 212, 222);
      outerGrad.addColorStop(0, '#fff7ad');
      outerGrad.addColorStop(0.45, '#ffe052');
      outerGrad.addColorStop(1, '#e6a117');
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(128, 128, 102, 0, Math.PI * 2);
      ctx.fill();

      // Subtle inner recessed disc (clean, no vertical bar — exact match to reference)
      const innerGrad = ctx.createLinearGradient(64, 56, 192, 200);
      innerGrad.addColorStop(0, '#ffe34f');
      innerGrad.addColorStop(0.55, '#ffd026');
      innerGrad.addColorStop(1, '#f2b114');
      ctx.fillStyle = innerGrad;
      ctx.beginPath();
      ctx.arc(128, 128, 72, 0, Math.PI * 2);
      ctx.fill();

      // Crisp warm-amber recessed inner ring
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#c98612';
      ctx.beginPath();
      ctx.arc(128, 128, 72, 0, Math.PI * 2);
      ctx.stroke();

      // Delicate top-left specular crescent along outer rim
      ctx.strokeStyle = 'rgba(255, 254, 225, 0.72)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(128, 128, 88, Math.PI * 1.06, Math.PI * 1.48, false);
      ctx.stroke();

      ctx.restore();
      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    };

    drawRefCoin('coin_gold', 64);
    drawRefCoin('hud_coin', 256);

    const drawRefKey = (
      key: string,
      size: number,
      topColor: string,
      midColor: string,
      bottomColor: string,
      hiColor: string,
      outlineColor: string
    ) => {
      if (this.textures.exists(key)) return;
      const tex = this.textures.createCanvas(key, size, size);
      if (!tex) return;
      const ctx = tex.getContext();
      this.enableHighQualitySmoothing(ctx);
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      const s = size / 256;
      ctx.scale(s, s);
      ctx.translate(128, 128);
      ctx.rotate(-Math.PI / 4);

      const bowX = 46;
      const bowR = 58;
      const holeR = 22;

      const drawBodyShapes = (mode: 'stroke' | 'fill') => {
        // Shaft
        ctx.beginPath();
        ctx.roundRect(-98, -17, 122, 34, 11);
        if (mode === 'stroke') ctx.stroke();
        else ctx.fill();

        // Outer tip tooth (down-right)
        ctx.beginPath();
        ctx.roundRect(-90, 6, 25, 40, 7);
        if (mode === 'stroke') ctx.stroke();
        else ctx.fill();

        // Inner second tooth (down-right)
        ctx.beginPath();
        ctx.roundRect(-53, 6, 22, 35, 7);
        if (mode === 'stroke') ctx.stroke();
        else ctx.fill();

        // Circular bow
        ctx.beginPath();
        ctx.arc(bowX, 0, bowR, 0, Math.PI * 2);
        if (mode === 'stroke') ctx.stroke();
        else ctx.fill();
      };

      // 1. Unified outer outline (drawn first so internal joints disappear under fill)
      ctx.lineWidth = 30;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = outlineColor;
      drawBodyShapes('stroke');

      // 2. Smooth metallic or golden fill
      const fillGrad = ctx.createLinearGradient(-96, -54, 102, 54);
      fillGrad.addColorStop(0, topColor);
      fillGrad.addColorStop(0.5, midColor);
      fillGrad.addColorStop(1, bottomColor);
      ctx.fillStyle = fillGrad;
      drawBodyShapes('fill');

      // 3. Subtle top-edge specular sheen along shaft and bow
      ctx.strokeStyle = hiColor;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-84, -7);
      ctx.lineTo(-4, -7);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bowX, 0, bowR - 11, Math.PI * 1.08, Math.PI * 1.72, false);
      ctx.stroke();

      // 4. Punch out clean circular bow hole
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(bowX, 0, holeR, 0, Math.PI * 2);
      ctx.fill();

      // 5. Crisp dark outline around inner bow hole
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 13;
      ctx.strokeStyle = outlineColor;
      ctx.beginPath();
      ctx.arc(bowX, 0, holeR + 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    };

    // Uncollected key: cool silver-grey with crisp dark outline (exact match to reference)
    drawRefKey(
      'hud_key_empty',
      256,
      '#d5dfe4',
      '#a6b1b7',
      '#808b91',
      'rgba(255, 255, 255, 0.55)',
      '#1e282a'
    );
    // Collected key: luminous golden-yellow matching the star and coin
    drawRefKey(
      'hud_key_gold',
      256,
      '#fff7a6',
      '#ffd83d',
      '#e39b12',
      'rgba(255, 255, 232, 0.72)',
      '#5e3d0a'
    );

    // Split arched double-door leaves cleanly down the center seam (x=128)
    const doorLeafSrc = this.textures.exists('door_leaf')
      ? (this.textures.get('door_leaf').getSourceImage() as CanvasImageSource)
      : null;
    if (doorLeafSrc) {
      if (!this.textures.exists('door_leaf_left')) {
        const tex = this.textures.createCanvas('door_leaf_left', 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 256, 256);
          ctx.drawImage(doorLeafSrc, 0, 0, 128, 256, 0, 0, 128, 256);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = 'rgba(72, 34, 14, 0.45)';
          ctx.fillRect(126, 0, 2, 256);
          ctx.globalCompositeOperation = 'source-over';
          tex.refresh();
          tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
        }
      }
      if (!this.textures.exists('door_leaf_right')) {
        const tex = this.textures.createCanvas('door_leaf_right', 256, 256);
        if (tex) {
          const ctx = tex.getContext();
          this.enableHighQualitySmoothing(ctx);
          ctx.clearRect(0, 0, 256, 256);
          ctx.drawImage(doorLeafSrc, 128, 0, 128, 256, 128, 0, 128, 256);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = 'rgba(72, 34, 14, 0.45)';
          ctx.fillRect(128, 0, 2, 256);
          ctx.globalCompositeOperation = 'source-over';
          tex.refresh();
          tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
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
        this.enableHighQualitySmoothing(ctx);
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
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Soft additive-friendly threshold aura behind the open doorway
    if (!this.textures.exists('door_threshold_aura')) {
      const tex = this.textures.createCanvas('door_threshold_aura', 256, 256);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 256, 256);
        const aura = ctx.createRadialGradient(128, 152, 12, 128, 152, 118);
        aura.addColorStop(0, 'rgba(255, 244, 178, 0.62)');
        aura.addColorStop(0.45, 'rgba(255, 214, 98, 0.26)');
        aura.addColorStop(1, 'rgba(255, 195, 70, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, 256, 256);
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Crisp golden ring for key unlock burst (128x128 HD)
    if (!this.textures.exists('unlock_ring_px')) {
      const tex = this.textures.createCanvas('unlock_ring_px', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 128, 128);
        ctx.strokeStyle = 'rgba(255, 215, 64, 0.85)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(64, 64, 48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fffce0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(64, 64, 48, 0, Math.PI * 2);
        ctx.stroke();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Soft warm golden glow aura for checkpoint flagpole activation (128x128 POT HD)
    if (!this.textures.exists('checkpoint_glow')) {
      const tex = this.textures.createCanvas('checkpoint_glow', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 128, 128);
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 252, 220, 0.95)');
        grad.addColorStop(0.28, 'rgba(255, 224, 112, 0.62)');
        grad.addColorStop(0.62, 'rgba(255, 186, 66, 0.22)');
        grad.addColorStop(1, 'rgba(255, 168, 48, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Crisp rounded confetti ribbon for checkpoint celebration (16x16 POT HD)
    if (!this.textures.exists('confetti_px')) {
      const tex = this.textures.createCanvas('confetti_px', 16, 16);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 16, 16);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(2, 4, 12, 8, 2.5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(3, 5, 10, 2);
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    const drawUiStar = (
      key: string,
      fillTop: string,
      fillMid: string,
      fillBottom: string,
      strokeCol: string,
      glossAlpha: number
    ) => {
      if (this.textures.exists(key)) return;
      const size = 256;
      const tex = this.textures.createCanvas(key, size, size);
      if (!tex) return;
      const ctx = tex.getContext();
      this.enableHighQualitySmoothing(ctx);
      ctx.clearRect(0, 0, size, size);

      const cx = size * 0.5;
      const cy = size * 0.53;
      const outerR = 104;
      const innerR = 52;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        pts.push({
          x: cx + Math.cos(angle) * r,
          y: cy + Math.sin(angle) * r,
        });
      }

      // Softly rounded star contour using quadratic curves at each vertex
      const traceRoundedStar = () => {
        ctx.beginPath();
        const n = pts.length;
        for (let i = 0; i < n; i++) {
          const prev = pts[(i - 1 + n) % n];
          const curr = pts[i];
          const next = pts[(i + 1) % n];
          // Round outer tips slightly more than inner valleys for a plump cartoon silhouette
          const t = i % 2 === 0 ? 0.24 : 0.16;
          const p1x = curr.x + (prev.x - curr.x) * t;
          const p1y = curr.y + (prev.y - curr.y) * t;
          const p2x = curr.x + (next.x - curr.x) * t;
          const p2y = curr.y + (next.y - curr.y) * t;
          if (i === 0) ctx.moveTo(p1x, p1y);
          else ctx.lineTo(p1x, p1y);
          ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
        }
        ctx.closePath();
      };

      // Bold warm outline drawn first so fill sits cleanly inside
      traceRoundedStar();
      ctx.lineWidth = 30;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = strokeCol;
      ctx.stroke();

      // Vibrant sunny-yellow to rich golden-amber gradient fill
      traceRoundedStar();
      const grad = ctx.createLinearGradient(0, cy - outerR, 0, cy + outerR);
      grad.addColorStop(0, fillTop);
      grad.addColorStop(0.5, fillMid);
      grad.addColorStop(1, fillBottom);
      ctx.fillStyle = grad;
      ctx.fill();

      // Soft upper-left facet highlight clipped inside the star
      if (glossAlpha > 0) {
        ctx.save();
        traceRoundedStar();
        ctx.clip();
        const hiGrad = ctx.createRadialGradient(cx - 18, cy - 36, 8, cx - 10, cy - 22, 84);
        hiGrad.addColorStop(0, `rgba(255, 255, 232, ${glossAlpha})`);
        hiGrad.addColorStop(0.65, `rgba(255, 252, 200, ${glossAlpha * 0.35})`);
        hiGrad.addColorStop(1, 'rgba(255, 252, 200, 0)');
        ctx.fillStyle = hiGrad;
        ctx.fillRect(0, 0, size, size);
        ctx.restore();
      }

      tex.refresh();
      tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    };

    drawUiStar('hud_star', '#fff9ad', '#ffde45', '#f2ad12', '#5e3d0a', 0.72);
    drawUiStar('ui_star_filled', '#fff9ad', '#ffde45', '#f2ad12', '#5e3d0a', 0.72);
    drawUiStar('ui_star_empty', '#cbc7b8', '#b0ab9a', '#8f8a79', '#5c5749', 0.2);

    // Horizontally seamless soft forest mist texture for the start screen (512x256 POT)
    if (!this.textures.exists('title_mist_tex')) {
      const tex = this.textures.createCanvas('title_mist_tex', 512, 256);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 512, 256);
        const puffs: Array<[number, number, number, number, number]> = [
          [70, 148, 128, 56, 0.28],
          [190, 134, 152, 64, 0.24],
          [322, 154, 140, 58, 0.27],
          [448, 140, 136, 60, 0.25],
          [125, 178, 118, 44, 0.20],
          [268, 172, 132, 48, 0.22],
          [402, 176, 122, 46, 0.20],
          [24, 166, 108, 42, 0.18],
        ];
        for (const [px, py, rx, ry, a] of puffs) {
          for (const wrapX of [-512, 0, 512]) {
            ctx.save();
            ctx.translate(px + wrapX, py);
            ctx.scale(1, ry / rx);
            const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
            grad.addColorStop(0, `rgba(215, 255, 248, ${a})`);
            grad.addColorStop(0.5, `rgba(165, 240, 232, ${a * 0.52})`);
            grad.addColorStop(1, 'rgba(140, 230, 224, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, rx, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        // Soft vertical fade-out at top and bottom edges so mist never forms a hard band
        ctx.globalCompositeOperation = 'destination-in';
        const vFade = ctx.createLinearGradient(0, 0, 0, 256);
        vFade.addColorStop(0, 'rgba(255,255,255,0)');
        vFade.addColorStop(0.28, 'rgba(255,255,255,1)');
        vFade.addColorStop(0.76, 'rgba(255,255,255,1)');
        vFade.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = vFade;
        ctx.fillRect(0, 0, 512, 256);
        ctx.globalCompositeOperation = 'source-over';
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Soft glowing firefly orb texture (32x32 POT)
    if (!this.textures.exists('title_firefly_tex')) {
      const tex = this.textures.createCanvas('title_firefly_tex', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 32, 32);
        const g = ctx.createRadialGradient(16, 16, 0.5, 16, 16, 15);
        g.addColorStop(0, 'rgba(255, 255, 255, 1)');
        g.addColorStop(0.24, 'rgba(255, 255, 240, 0.92)');
        g.addColorStop(0.55, 'rgba(255, 255, 255, 0.32)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Soft pill halo behind the green Play CTA button (256x128 POT)
    if (!this.textures.exists('title_play_glow')) {
      const tex = this.textures.createCanvas('title_play_glow', 256, 128);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 256, 128);
        ctx.save();
        ctx.translate(128, 64);
        ctx.scale(1, 0.5);
        const g = ctx.createRadialGradient(0, 0, 18, 0, 0, 122);
        g.addColorStop(0, 'rgba(154, 255, 140, 0.9)');
        g.addColorStop(0.48, 'rgba(92, 232, 118, 0.45)');
        g.addColorStop(0.78, 'rgba(255, 236, 128, 0.16)');
        g.addColorStop(1, 'rgba(92, 232, 118, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 122, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }

    // Crisp bright 8-point star glint/flash texture for the start screen logo (128x128 POT)
    if (!this.textures.exists('title_star_flash')) {
      const tex = this.textures.createCanvas('title_star_flash', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        this.enableHighQualitySmoothing(ctx);
        ctx.clearRect(0, 0, 128, 128);

        // Soft warm-white outer bloom
        const bloom = ctx.createRadialGradient(64, 64, 2, 64, 64, 54);
        bloom.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        bloom.addColorStop(0.22, 'rgba(255, 246, 198, 0.72)');
        bloom.addColorStop(0.55, 'rgba(255, 218, 108, 0.22)');
        bloom.addColorStop(1, 'rgba(255, 200, 72, 0)');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, 128, 128);

        // Secondary diagonal 4-point star rays (45 deg)
        ctx.save();
        ctx.translate(64, 64);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = 'rgba(255, 248, 212, 0.82)';
        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.quadraticCurveTo(3.5, -3.5, 28, 0);
        ctx.quadraticCurveTo(3.5, 3.5, 0, 28);
        ctx.quadraticCurveTo(-3.5, 3.5, -28, 0);
        ctx.quadraticCurveTo(-3.5, -3.5, 0, -28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Primary long sharp 4-point star rays (horizontal + vertical)
        ctx.save();
        ctx.translate(64, 64);
        ctx.fillStyle = 'rgba(255, 255, 250, 0.98)';
        ctx.beginPath();
        ctx.moveTo(0, -60);
        ctx.quadraticCurveTo(5.5, -5.5, 60, 0);
        ctx.quadraticCurveTo(5.5, 5.5, 0, 60);
        ctx.quadraticCurveTo(-5.5, 5.5, -60, 0);
        ctx.quadraticCurveTo(-5.5, -5.5, 0, -60);
        ctx.closePath();
        ctx.fill();

        // Hot pure-white center flare
        const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 14);
        core.addColorStop(0, 'rgba(255, 255, 255, 1)');
        core.addColorStop(0.55, 'rgba(255, 255, 245, 0.85)');
        core.addColorStop(1, 'rgba(255, 255, 245, 0)');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        tex.refresh();
        tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      }
    }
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
        frameRate: 15,
        repeat: 0,
      });
    }

    if (!this.anims.exists('flame_stream_loop')) {
      this.anims.create({
        key: 'flame_stream_loop',
        frames: Array.from({ length: 8 }, (_, frame) => ({
          key: 'flame_stream_sheet',
          frame,
        })),
        frameRate: 22,
        repeat: -1,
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
