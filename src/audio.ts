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
  | 'sfx_star_place';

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
    const eff = this.getEffectiveBgmVolume();
    if (this.bgm && 'setVolume' in this.bgm && typeof (this.bgm as Phaser.Sound.WebAudioSound).setVolume === 'function') {
      (this.bgm as Phaser.Sound.WebAudioSound).setVolume(eff);
    }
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
    this.bgm = this.scene.sound.add(this.currentBgmKey, {
      loop: true,
      volume: this.getEffectiveBgmVolume(),
    });
    if (!this.muted) {
      this.bgm.play();
    }
  }

  public setBgmTrack(key: BgmKey, volume = 0.34): void {
    this.bgmBaseVolume = volume;
    const eff = this.getEffectiveBgmVolume();
    if (this.currentBgmKey === key && this.bgm) {
      if ('setVolume' in this.bgm && typeof (this.bgm as Phaser.Sound.WebAudioSound).setVolume === 'function') {
        (this.bgm as Phaser.Sound.WebAudioSound).setVolume(eff);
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
    const eff = this.getEffectiveSfxVolume(volume);
    if (eff <= 0.001) return;
    if (key === 'sfx_step') {
      this.playProceduralStep(eff, rate);
      return;
    }
    if (key === 'sfx_land') {
      this.playProceduralLand(eff, rate);
      return;
    }
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume: eff, rate });
    }
  }

  private getWebAudioContext(): AudioContext | null {
    const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
    if (!ctx || ctx.state !== 'running') return null;
    return ctx;
  }

  private playProceduralStep(volume: number, rate: number): void {
    const ctx = this.getWebAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.062;

    // Soft warm low-mid thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185 * rate, now);
    osc.frequency.exponentialRampToValueAtTime(78 * rate, now + dur);
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(volume * 0.42, now + 0.005);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);

    // Subtle grassy brush tap (filtered noise)
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.045));
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920 * rate, now);
    filter.Q.setValueAtTime(1.4, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(volume * 0.22, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  }

  private playProceduralLand(volume: number, rate: number): void {
    const ctx = this.getWebAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.11;

    // Soft cushiony landing thud
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145 * rate, now);
    osc.frequency.exponentialRampToValueAtTime(48 * rate, now + dur);
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(volume * 0.58, now + 0.006);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);

    // Gentle mossy earth pat
    const bufLen = Math.max(1, Math.floor(ctx.sampleRate * 0.075));
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.5);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(640 * rate, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(volume * 0.28, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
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
