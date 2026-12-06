import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_jump'
  | 'sfx_bounce'
  | 'sfx_key'
  | 'sfx_door'
  | 'sfx_gem'
  | 'sfx_hurt'
  | 'sfx_rock_warn'
  | 'sfx_click'
  | 'sfx_flame'
  | 'sfx_enemy_poof'
  | 'sfx_checkpoint'
  | 'sfx_boss_charge'
  | 'sfx_boss_hit';

export type BgmKey = 'bgm_menu' | 'bgm_forest' | 'bgm_boss';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private currentBgmKey: BgmKey = 'bgm_menu';
  private bgmVolume = 0.34;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
    this.scene.sound.mute = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      } else if (!this.bgm) {
        this.startCurrentBgm();
      }
      return;
    }
    this.unlocked = true;
    const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    this.startCurrentBgm();
  }

  private startCurrentBgm(): void {
    if (!this.scene.cache.audio.exists(this.currentBgmKey)) return;
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
    this.bgm = this.scene.sound.add(this.currentBgmKey, { loop: true, volume: this.bgmVolume });
    if (!this.muted) {
      this.bgm.play();
    }
  }

  public setBgmTrack(key: BgmKey, volume = 0.34): void {
    this.bgmVolume = volume;
    if (this.currentBgmKey === key && this.bgm) {
      if ('setVolume' in this.bgm && typeof (this.bgm as Phaser.Sound.WebAudioSound).setVolume === 'function') {
        (this.bgm as Phaser.Sound.WebAudioSound).setVolume(volume);
      }
      if (this.unlocked && !this.muted && !this.bgm.isPlaying) {
        this.bgm.play();
      }
      return;
    }

    this.currentBgmKey = key;
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
    if (this.unlocked) {
      this.startCurrentBgm();
    }
  }

  public getCurrentBgmKey(): BgmKey {
    return this.currentBgmKey;
  }

  public playSfx(key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume, rate });
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.scene.sound.mute = mute;
    if (!mute && this.unlocked && this.bgm && !this.bgm.isPlaying) {
      this.bgm.play();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
  }
}
