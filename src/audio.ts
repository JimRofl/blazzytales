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

export type BgmKey =
  | 'bgm_menu'
  | 'bgm_forest'
  | 'bgm_boss'
  | 'bgm_dungeon'
  | 'bgm_stories'
  | 'bgm_selector'
  | 'bgm_character';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private outgoingBgm?: Phaser.Sound.BaseSound;
  private currentBgmKey: BgmKey = 'bgm_menu';
  private bgmBaseVolume = 0.34;
  private musicVolume = 0.15;
  private sfxVolume = 0.15;
  private muted = false;
  private unlocked = false;
  private bgmFadeTween?: Phaser.Tweens.Tween;
  private outgoingBgmFadeTween?: Phaser.Tweens.Tween;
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

  private stopOutgoingBgm(): void {
    if (this.outgoingBgmFadeTween) {
      this.outgoingBgmFadeTween.stop();
      this.outgoingBgmFadeTween = undefined;
    }
    if (this.outgoingBgm) {
      this.outgoingBgm.stop();
      this.outgoingBgm.destroy();
      this.outgoingBgm = undefined;
    }
  }

  private setSoundVolume(sound: Phaser.Sound.BaseSound | undefined, vol: number): void {
    if (
      sound &&
      'setVolume' in sound &&
      typeof (sound as Phaser.Sound.WebAudioSound).setVolume === 'function'
    ) {
      (sound as Phaser.Sound.WebAudioSound).setVolume(Phaser.Math.Clamp(vol, 0, 1));
    }
  }

  private getSoundVolume(sound: Phaser.Sound.BaseSound | undefined, fallback: number): number {
    if (sound && 'volume' in sound) {
      const v = (sound as Phaser.Sound.WebAudioSound).volume;
      if (typeof v === 'number' && Number.isFinite(v)) return v;
    }
    return fallback;
  }

  private setRawBgmVolume(vol: number): void {
    this.setSoundVolume(this.bgm, vol);
  }

  private getRawBgmVolume(): number {
    return this.getSoundVolume(this.bgm, this.getEffectiveBgmVolume());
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
    if (this.musicVolume <= 0.001) {
      this.stopOutgoingBgm();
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

  public setBgmTrack(key: BgmKey, volume = 0.34, fadeInMs = 360): void {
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

    this.stopOutgoingBgm();
    if (this.bgm) {
      const prevBgm = this.bgm;
      this.bgm = undefined;
      const prevVol = this.getSoundVolume(prevBgm, 0);
      const crossfadeOutMs = Math.min(300, fadeInMs);
      if (
        prevBgm.isPlaying &&
        !this.muted &&
        prevVol > 0.001 &&
        crossfadeOutMs > 0 &&
        this.scene.tweens
      ) {
        this.outgoingBgm = prevBgm;
        this.outgoingBgmFadeTween = this.scene.tweens.addCounter({
          from: prevVol,
          to: 0,
          duration: crossfadeOutMs,
          ease: 'Sine.easeOut',
          onUpdate: (tw) => {
            if (this.outgoingBgm !== prevBgm) return;
            this.setSoundVolume(prevBgm, tw.getValue() ?? 0);
          },
          onComplete: () => {
            if (this.outgoingBgm === prevBgm) {
              this.outgoingBgmFadeTween = undefined;
              this.outgoingBgm = undefined;
            }
            prevBgm.stop();
            prevBgm.destroy();
          },
        });
      } else {
        prevBgm.stop();
        prevBgm.destroy();
      }
    }

    this.currentBgmKey = key;
    if (this.unlocked) {
      this.startCurrentBgm(fadeInMs);
    }
  }

  public fadeOutBgm(durationMs = 1000): void {
    this.bgmFadedOut = true;
    this.cancelBgmFade();
    this.stopOutgoingBgm();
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
    if (key === 'sfx_step') {
      this.playProceduralStep(eff, rate);
      return;
    }
    if (key === 'sfx_land') {
      this.playProceduralLand(eff, rate);
      return;
    }
    if (key === 'sfx_stone_place') {
      const ctx = this.getWebAudioContext();
      if (ctx) {
        playProceduralStonePlace(ctx, eff, rate);
      }
      return;
    }
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume: eff, rate });
    }
  }

  private getWebAudioContext(): AudioContext | null {
    const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (ctx.state !== 'running') return null;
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

  public isBgmPlaying(): boolean {
    return Boolean(this.bgm?.isPlaying);
  }

  public isBgmFadedOut(): boolean {
    return this.bgmFadedOut;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.scene.sound.mute = mute;
    if (mute) {
      this.stopOutgoingBgm();
    } else if (!this.bgmFadedOut && this.unlocked && this.bgm && !this.bgm.isPlaying) {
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
    this.stopOutgoingBgm();
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
  }
}

/**
 * Synthesizes a soft, pleasant, muffled deep stone slab thud when a puzzle piece locks into place.
 */
export function playProceduralStonePlace(ctx: AudioContext, volume: number, rate = 1.0): void {
  const now = ctx.currentTime;
  const pitchJitter = rate * (0.96 + Math.random() * 0.08);
  const master = ctx.createGain();
  // 3x louder than the previous 0.85 base gain (0.85 * 3 = 2.55)
  master.gain.setValueAtTime(Math.min(3.0, Math.max(0.001, volume * 2.55)), now);
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.setValueAtTime(-3, now);
  limiter.knee.setValueAtTime(6, now);
  limiter.ratio.setValueAtTime(10, now);
  limiter.attack.setValueAtTime(0.002, now);
  limiter.release.setValueAtTime(0.08, now);
  master.connect(limiter);
  limiter.connect(ctx.destination);

  // 1. Deep resonant stone body thud (low-passed warm sine sweep)
  const bodyDur = 0.24;
  const bodyOsc = ctx.createOscillator();
  const bodyFilter = ctx.createBiquadFilter();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'sine';
  bodyOsc.frequency.setValueAtTime(92 * pitchJitter, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(40 * pitchJitter, now + bodyDur);
  bodyFilter.type = 'lowpass';
  bodyFilter.frequency.setValueAtTime(220, now);
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.68, now + 0.009);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + bodyDur);
  bodyOsc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(master);
  bodyOsc.start(now);
  bodyOsc.stop(now + bodyDur + 0.02);

  // 2. Heavy slab settle harmonic (slightly delayed, warm triangle through lowpass)
  const settleStart = now + 0.012;
  const settleDur = 0.16;
  const settleOsc = ctx.createOscillator();
  const settleFilter = ctx.createBiquadFilter();
  const settleGain = ctx.createGain();
  settleOsc.type = 'triangle';
  settleOsc.frequency.setValueAtTime(148 * pitchJitter, settleStart);
  settleOsc.frequency.exponentialRampToValueAtTime(64 * pitchJitter, settleStart + settleDur);
  settleFilter.type = 'lowpass';
  settleFilter.frequency.setValueAtTime(260, settleStart);
  settleGain.gain.setValueAtTime(0.0001, settleStart);
  settleGain.gain.linearRampToValueAtTime(0.28, settleStart + 0.008);
  settleGain.gain.exponentialRampToValueAtTime(0.0001, settleStart + settleDur);
  settleOsc.connect(settleFilter);
  settleFilter.connect(settleGain);
  settleGain.connect(master);
  settleOsc.start(settleStart);
  settleOsc.stop(settleStart + settleDur + 0.02);

  // 3. Muffled stone-on-stone contact texture (heavily low-passed noise)
  const noiseDur = 0.13;
  const bufLen = Math.max(1, Math.floor(ctx.sampleRate * noiseDur));
  const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    const t = i / bufLen;
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  const noiseLp = ctx.createBiquadFilter();
  noiseLp.type = 'lowpass';
  noiseLp.frequency.setValueAtTime(320 * pitchJitter, now);
  noiseLp.Q.setValueAtTime(1.1, now);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.linearRampToValueAtTime(0.32, now + 0.006);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + noiseDur);
  noise.connect(noiseLp);
  noiseLp.connect(noiseGain);
  noiseGain.connect(master);
  noise.start(now);
}
