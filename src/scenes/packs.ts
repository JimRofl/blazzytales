import Phaser from 'phaser';

export const packs = {
  selector(this: Phaser.Scene): void {
    this.load.audio('bgm_selector', 'assets/audio/bgm_selector.mp3');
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
    this.load.image('selector_bg', 'assets/backgrounds/selector_bg.webp');
  },
  settings(this: Phaser.Scene): void {
    this.load.image('settings_panel_frame', 'assets/ui/settings_panel_frame.webp');
    this.load.image('settings_btn_red', 'assets/ui/settings_btn_red.png');
    this.load.image('settings_btn_green', 'assets/ui/settings_btn_green.png');
    this.load.image('settings_btn_orange', 'assets/ui/settings_btn_orange.png');
    this.load.image('settings_bg', 'assets/backgrounds/settings_bg.webp');
  },
  character(this: Phaser.Scene): void {
    this.load.audio('bgm_character', 'assets/audio/bgm_character.mp3');
    this.load.image('character_bg', 'assets/backgrounds/character_bg.webp');
    this.load.image('char_pedestal', 'assets/ui/char_pedestal.webp');
    this.load.image('char_dragon_boy', 'assets/ui/char_dragon_boy.webp');
    this.load.image('char_tab_sword', 'assets/ui/char_tab_sword.png');
    this.load.image('char_tab_flame', 'assets/ui/char_tab_flame.png');
    this.load.image('char_tab_backpack', 'assets/ui/char_tab_backpack.png');
    this.load.image('char_tab_eye', 'assets/ui/char_tab_eye.png');
    this.load.image('char_icon_reload', 'assets/ui/char_icon_reload.webp');
    this.load.image('char_icon_range', 'assets/ui/char_icon_range.webp');
    this.load.image('char_icon_speed', 'assets/ui/char_icon_speed.webp');
    this.load.image('char_icon_power', 'assets/ui/char_icon_power.webp');
    this.load.image('char_btn_buy', 'assets/ui/char_btn_buy.png');
    this.load.image('char_btn_no_money', 'assets/ui/char_btn_no_money.png');
    this.load.image('char_btn_coin', 'assets/ui/char_btn_coin.png');
    this.load.image('char_check', 'assets/ui/char_check.png');
    this.load.image('char_win_back_01', 'assets/ui/char_win_back_01.webp');
    this.load.image('char_win_back_02', 'assets/ui/char_win_back_02.webp');
    this.load.image('char_win_back_03', 'assets/ui/char_win_back_03.webp');
    this.load.image('char_win_back_04', 'assets/ui/char_win_back_04.webp');
    this.load.image('char_win_back_not_active', 'assets/ui/char_win_back_not_active.png');
    this.load.image('char_win_parametr_back', 'assets/ui/char_win_parametr_back.png');
    this.load.image('char_current_parametr', 'assets/ui/char_current_parametr.png');
    this.load.image('char_slot_filled', 'assets/ui/char_slot_filled.png');
    this.load.image('char_slot_empty', 'assets/ui/char_slot_empty.png');
    this.load.image('char_empty_swords', 'assets/ui/char_empty_swords.webp');
    this.load.image('char_empty_backpacks', 'assets/ui/char_empty_backpacks.webp');
    this.load.image('char_empty_amulets', 'assets/ui/char_empty_amulets.webp');
  },
  stories(this: Phaser.Scene): void {
    this.load.audio('bgm_stories', 'assets/audio/bgm_stories.mp3');
    const storiesAssets: Array<[string, string]> = [
      ['stories_bg', 'assets/backgrounds/stories_bg.webp'],
      ['stories_table', 'assets/backgrounds/stories_table.webp'],
      ['story_orb_locked', 'assets/ui/story_orb_locked.png'],
      ['story_orb_unlocked', 'assets/ui/story_orb_unlocked.png'],
      ['cutscene_hero_serious', 'assets/sprites/cutscene_hero_serious.png'],
      ['cutscene_hero_hurt', 'assets/sprites/cutscene_hero_hurt.png'],
      ['cutscene_bush', 'assets/sprites/cutscene_bush.png'],
    ];
    for (const [key, path] of storiesAssets) this.load.image(key, path);
  },
  dungeon(this: Phaser.Scene): void {
    this.load.audio('sfx_gate_grind', 'assets/audio/sfx_gate_grind.mp3');
    this.load.audio('bgm_dungeon', 'assets/audio/bgm_dungeon.mp3');
    this.load.image('dungeon_puzzle_start', 'assets/backgrounds/dungeon_puzzle_start.webp?v=16');
    this.load.image('dungeon_puzzle_finish', 'assets/backgrounds/dungeon_puzzle_finish.webp?v=16');
    this.load.image('dungeon_puzzle_closed', 'assets/backgrounds/dungeon_puzzle_closed.webp?v=16');
    this.load.image('dungeon_corridor', 'assets/backgrounds/dungeon_corridor.webp?v=16');
    this.load.image('dungeon_chamber', 'assets/backgrounds/dungeon_chamber.webp?v=16');
    this.load.image('dungeon_puzzle_icon', 'assets/ui/dungeon_puzzle_icon.png');
    this.load.image('puzzle_field', 'assets/ui/puzzle_field.webp?v=16');
    this.load.image('puzzle_full', 'assets/ui/puzzle_full.webp?v=16');
    this.load.image('dungeon_comic_panel_1', 'assets/ui/dungeon_comic_panel_1.webp?v=18');
    this.load.image('dungeon_comic_panel_2', 'assets/ui/dungeon_comic_panel_2.webp?v=18');
    this.load.image('dungeon_comic_panel_3', 'assets/ui/dungeon_comic_panel_3.webp?v=18');
    this.load.image('dungeon_comic_panel_4', 'assets/ui/dungeon_comic_panel_4.webp?v=18');
    this.load.image('puzzle_btn_exit', 'assets/ui/puzzle_btn_exit.webp');
    this.load.image('puzzle_btn_arrow_left', 'assets/ui/puzzle_btn_arrow_left.webp');
    this.load.image('puzzle_btn_arrow_right', 'assets/ui/puzzle_btn_arrow_right.webp');
  },
  level(this: Phaser.Scene): void {
    // Pre-rendered ribbon lettering avoids device-specific canvas text rendering.
    for (const key of ['lc_title_ru', 'lc_title_en', 'lf_title_ru', 'lf_title_en', 'lc_boss_title_ru', 'lc_boss_victory_en']) {
      this.load.image(key, `assets/ui/${key}.png`);
    }
    this.load.image('armadillo_walk', 'assets/sprites/armadillo_walk.png');
    this.load.image('armadillo_ball', 'assets/sprites/armadillo_ball.png');
    this.load.image('echidna_walk', 'assets/sprites/echidna_walk.png');
    this.load.image('echidna_needle', 'assets/sprites/echidna_needle.png');
    this.load.image('ground_spikes', 'assets/sprites/ground_spikes.png');
    this.load.image('stone_wall_block', 'assets/sprites/stone_wall_block.png');
    this.load.image('lc_card', 'assets/ui/lc_card.png');
    this.load.image('lc_ribbon', 'assets/ui/lc_ribbon.png');
    this.load.image('lc_boss_ribbon', 'assets/ui/lc_boss_ribbon.png');
    this.load.image('lc_star_empty', 'assets/ui/lc_star_empty.png');
    this.load.image('lc_btn_selector', 'assets/ui/lc_btn_selector.png');
    this.load.image('lc_btn_next', 'assets/ui/lc_btn_next.png');
    this.load.image('lf_ribbon', 'assets/ui/lf_ribbon.png');
    this.load.image('lf_hearts_empty', 'assets/ui/lf_hearts_empty.png');
    this.load.image('lf_btn_restart', 'assets/ui/lf_btn_restart.png');
    this.load.image('ruin_stone_block', 'assets/sprites/ruin_stone_block.webp');
    this.load.image('suspension_bridge', 'assets/sprites/suspension_bridge.png');
    this.load.image('wood_platform', 'assets/sprites/wood_platform.png');
    this.load.image('hollow_tree', 'assets/sprites/hollow_tree.webp');
    this.load.image('thorn_bramble', 'assets/sprites/thorn_bramble.png');
    this.load.image('ruin_arch_decor', 'assets/sprites/ruin_arch_decor.webp');
    this.load.image('glow_mushroom_pad', 'assets/sprites/glow_mushroom_pad.png');
    this.load.image('bg_level_2_3', 'assets/backgrounds/bg_level_2_3.webp');
    this.load.image('bg_level_1', 'assets/backgrounds/bg_level_1.webp');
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
    this.load.spritesheet('dragon_boy_run_sheet', 'assets/sprites/dragon_boy_run_sheet_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('dragon_boy_jump_sheet', 'assets/sprites/dragon_boy_jump_sheet_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('dragon_boy_flame_sheet', 'assets/sprites/dragon_boy_flame_sheet_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('boss_bull_charge_anim', 'assets/sprites/boss_bull_charge_anim_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('boss_bull_angry_anim', 'assets/sprites/boss_bull_angry_anim_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('boss_bull_jump_ram_anim', 'assets/sprites/boss_bull_jump_ram_anim_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('bat_fly_anim', 'assets/sprites/bat_fly_anim_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('exit_door', 'assets/sprites/exit_door_sheet_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('hedgehog_walk', 'assets/sprites/hedgehog_walk_8x4.webp', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('golden_key_anim', 'assets/sprites/golden_key_anim_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('berry_gem_anim', 'assets/sprites/berry_gem_anim_8x4.webp', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.audio('bgm_forest', 'assets/audio/bgm_forest.mp3');
    this.load.audio('bgm_boss', 'assets/audio/bgm_boss.mp3');
    this.load.audio('sfx_rock_warn', 'assets/audio/sfx_rock_warn.wav?v=15');
    this.load.audio('sfx_flame', 'assets/audio/sfx_flame.wav?v=15');
    this.load.audio('sfx_checkpoint', 'assets/audio/sfx_checkpoint.wav?v=15');
    this.load.audio('sfx_boss_charge', 'assets/audio/sfx_boss_charge.wav?v=15');
    this.load.audio('sfx_boss_hit', 'assets/audio/sfx_boss_hit.wav?v=15');
    this.load.audio('sfx_boss_victory', 'assets/audio/sfx_boss_victory.wav?v=15');
    this.load.audio('sfx_level_fail', 'assets/audio/sfx_level_fail.wav?v=15');
  },
};

export type Pack = keyof typeof packs;

export function createAnimations(this: Phaser.Scene): void {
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
