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
  | 'sfx_boss_hit'
  | 'sfx_step'
  | 'sfx_land'
  | 'sfx_level_complete'
  | 'sfx_boss_victory'
  | 'sfx_level_fail'
  | 'sfx_star_place'
  | 'sfx_cash_register'
  | 'sfx_warning'
  | 'sfx_stone_place';

export type BgmKey = 'bgm_menu' | 'bgm_forest' | 'bgm_boss';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private currentBgmKey: BgmKey = 'bgm_menu';
  private bgmBaseVolume = 0.34;
  private musicVolume = 0.15;
  private sfxVolume = 0.15;
  private muted = false;
  private unlocked = false;
  private bgmFadeTween?: Phaser.Tweens.Tween;
  private bgmFadedOut = false;

  constructor(
    scene: Phaser.Scene,
    initialMuted = false,
    initialMusicVolume = 0.15,
    initialSfxVolume = 0.15
  ) {
    this.scene = scene;
    this.muted = initialMuted;
    this.musicVolume = Phaser.Math.Clamp(initialMusicVolume, 0, 1);
    this.sfxVolume = Phaser.Math.Clamp(initialSfxVolume, 0, 1);
    this.scene.sound.mute = initialMuted;
  }

  private getEffectiveBgmVolume(): number {
    if (this.musicVolume <= 0.001) return 0;
    return Phaser.Math.Clamp(this.bgmBaseVolume * (this.musicVolume / 0.5), 0, 1);
  }

  private getEffectiveSfxVolume(baseVolume: number): number {
    if (this.sfxVolume <= 0.001) return 0;
    return Phaser.Math.Clamp(baseVolume * (this.sfxVolume / 0.5), 0, 1);
  }

  private cancelBgmFade(): void {
    if (this.bgmFadeTween) {
      this.bgmFadeTween.stop();
      this.bgmFadeTween = undefined;
    }
  }

  private setRawBgmVolume(vol: number): void {
    if (
      this.bgm &&
      'setVolume' in this.bgm &&
      typeof (this.bgm as Phaser.Sound.WebAudioSound).setVolume === 'function'
    ) {
      (this.bgm as Phaser.Sound.WebAudioSound).setVolume(Phaser.Math.Clamp(vol, 0, 1));
    }
  }

  private getRawBgmVolume(): number {
    if (this.bgm && 'volume' in this.bgm) {
      const v = (this.bgm as Phaser.Sound.WebAudioSound).volume;
      if (typeof v === 'number' && Number.isFinite(v)) return v;
    }
    return this.getEffectiveBgmVolume();
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = Phaser.Math.Clamp(volume, 0, 1);
    if (this.muted && this.musicVolume > 0.001) {
      this.setMuted(false);
    }
    if (this.bgmFadedOut) return;
    this.cancelBgmFade();
    const eff = this.getEffectiveBgmVolume();
    this.setRawBgmVolume(eff);
    if (this.unlocked && !this.muted && eff > 0 && this.bgm && !this.bgm.isPlaying) {
      this.bgm.play();
    }
  }

  public setSfxVolume(volume: number): void {
    this.sfxVolume = Phaser.Math.Clamp(volume, 0, 1);
    if (this.muted && this.sfxVolume > 0.001) {
      this.setMuted(false);
    }
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (!this.bgmFadedOut) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.setRawBgmVolume(this.getEffectiveBgmVolume());
          this.bgm.play();
        } else if (!this.bgm) {
          this.startCurrentBgm();
        }
      }
      return;
    }
    this.unlocked = true;
    const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (!this.bgmFadedOut) {
      this.startCurrentBgm();
    }
  }

  private startCurrentBgm(fadeInMs = 0): void {
    if (!this.scene.cache.audio.exists(this.currentBgmKey)) return;
    this.cancelBgmFade();
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
    const targetVol = this.getEffectiveBgmVolume();
    const startVol = fadeInMs > 0 ? 0.0001 : targetVol;
    this.bgm = this.scene.sound.add(this.currentBgmKey, {
      loop: true,
      volume: startVol,
    });
    if (!this.muted) {
      this.bgm.play();
      if (fadeInMs > 0 && targetVol > 0.001 && this.scene.tweens) {
        const bgmRef = this.bgm;
        this.bgmFadeTween = this.scene.tweens.addCounter({
          from: 0,
          to: 1,
          duration: fadeInMs,
          ease: 'Sine.easeOut',
          onUpdate: (tw) => {
            if (this.bgm !== bgmRef || this.bgmFadedOut) return;
            const p = tw.getValue() ?? 1;
            this.setRawBgmVolume(this.getEffectiveBgmVolume() * p);
          },
          onComplete: () => {
            this.bgmFadeTween = undefined;
            if (this.bgm === bgmRef && !this.bgmFadedOut) {
              this.setRawBgmVolume(this.getEffectiveBgmVolume());
            }
          },
        });
      }
    }
  }

  public setBgmTrack(key: BgmKey, volume = 0.34, fadeInMs = 320): void {
    const wasFadedOut = this.bgmFadedOut;
    this.bgmFadedOut = false;
    this.cancelBgmFade();
    this.bgmBaseVolume = volume;
    const eff = this.getEffectiveBgmVolume();
    if (this.currentBgmKey === key && this.bgm) {
      if (this.unlocked && !this.muted && !this.bgm.isPlaying) {
        if (wasFadedOut && fadeInMs > 0 && eff > 0.001 && this.scene.tweens) {
          const bgmRef = this.bgm;
          this.setRawBgmVolume(0.0001);
          this.bgm.play();
          this.bgmFadeTween = this.scene.tweens.addCounter({
            from: 0,
            to: 1,
            duration: fadeInMs,
            ease: 'Sine.easeOut',
            onUpdate: (tw) => {
              if (this.bgm !== bgmRef || this.bgmFadedOut) return;
              const p = tw.getValue() ?? 1;
              this.setRawBgmVolume(this.getEffectiveBgmVolume() * p);
            },
            onComplete: () => {
              this.bgmFadeTween = undefined;
              if (this.bgm === bgmRef && !this.bgmFadedOut) {
                this.setRawBgmVolume(this.getEffectiveBgmVolume());
              }
            },
          });
        } else {
          this.setRawBgmVolume(eff);
          this.bgm.play();
        }
      } else {
        this.setRawBgmVolume(eff);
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
      this.startCurrentBgm(fadeInMs);
    }
  }

  public fadeOutBgm(durationMs = 1000): void {
    this.bgmFadedOut = true;
    this.cancelBgmFade();
    if (!this.bgm || !this.bgm.isPlaying) {
      if (this.bgm) {
        this.setRawBgmVolume(0);
        this.bgm.stop();
      }
      return;
    }
    const bgmRef = this.bgm;
    const startVol = this.getRawBgmVolume();
    if (startVol <= 0.001 || durationMs <= 0 || !this.scene.tweens) {
      this.setRawBgmVolume(0);
      bgmRef.stop();
      return;
    }
    this.bgmFadeTween = this.scene.tweens.addCounter({
      from: startVol,
      to: 0,
      duration: durationMs,
      ease: 'Sine.easeOut',
      onUpdate: (tw) => {
        if (this.bgm !== bgmRef) return;
        const val = tw.getValue() ?? 0;
        this.setRawBgmVolume(val);
      },
      onComplete: () => {
        this.bgmFadeTween = undefined;
        if (this.bgm === bgmRef) {
          this.setRawBgmVolume(0);
          bgmRef.stop();
        }
      },
    });
  }

  public getCurrentBgmKey(): BgmKey {
    return this.currentBgmKey;
  }

  public playSfx(key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    const eff = this.getEffectiveSfxVolume(volume);
    if (eff <= 0.001) return;
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume: eff, rate });
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isBgmPlaying(): boolean {
    return Boolean(this.bgm?.isPlaying);
  }

  public isBgmFadedOut(): boolean {
    return this.bgmFadedOut;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.scene.sound.mute = mute;
    if (!mute && !this.bgmFadedOut && this.unlocked && this.bgm && !this.bgm.isPlaying) {
      this.setRawBgmVolume(this.getEffectiveBgmVolume());
      this.bgm.play();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public destroy(): void {
    this.cancelBgmFade();
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
  }
}
