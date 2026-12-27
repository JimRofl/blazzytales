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
  | 'sfx_stone_place'
  | 'sfx_sword_fanfare'
  | 'sfx_stone_slab_drop';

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
    if (key === 'sfx_sword_fanfare') {
      const ctx = this.getWebAudioContext();
      if (ctx) {
        playProceduralSwordFanfare(ctx, eff);
      }
      return;
    }
    if (key === 'sfx_stone_slab_drop') {
      const ctx = this.getWebAudioContext();
      if (ctx) {
        playProceduralStoneSlabDrop(ctx, eff);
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
 * Synthesizes a juicy, tactile, pleasant stone-lock + subtle magical chime when a puzzle piece snaps into place.
 */
export function playProceduralStonePlace(ctx: AudioContext, volume: number, rate = 1.0): void {
  const now = ctx.currentTime;
  const pitchJitter = rate * (0.97 + Math.random() * 0.06);
  const master = ctx.createGain();
  // Balanced full-spectrum loudness matching standard .wav SFX across desktop and mobile speakers
  master.gain.setValueAtTime(Math.min(2.6, Math.max(0.001, volume * 2.15)), now);
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.setValueAtTime(-1.5, now);
  limiter.knee.setValueAtTime(4, now);
  limiter.ratio.setValueAtTime(8, now);
  limiter.attack.setValueAtTime(0.002, now);
  limiter.release.setValueAtTime(0.07, now);
  master.connect(limiter);
  limiter.connect(ctx.destination);

  // 1. Punchy warm stone-seat thud (audible on phone/laptop speakers + rich low body)
  const bodyDur = 0.21;
  const bodyOsc = ctx.createOscillator();
  const bodyFilter = ctx.createBiquadFilter();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'triangle';
  bodyOsc.frequency.setValueAtTime(195 * pitchJitter, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(68 * pitchJitter, now + bodyDur);
  bodyFilter.type = 'lowpass';
  bodyFilter.frequency.setValueAtTime(520, now);
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.72, now + 0.006);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + bodyDur);
  bodyOsc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(master);
  bodyOsc.start(now);
  bodyOsc.stop(now + bodyDur + 0.02);

  // 2. Crisp tactile stone-on-stone lock-in click transient
  const clickDur = 0.065;
  const bufLen = Math.max(1, Math.floor(ctx.sampleRate * clickDur));
  const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    const t = i / bufLen;
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.4);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  const clickBp = ctx.createBiquadFilter();
  clickBp.type = 'bandpass';
  clickBp.frequency.setValueAtTime(1150 * pitchJitter, now);
  clickBp.Q.setValueAtTime(1.4, now);
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.0001, now);
  clickGain.gain.linearRampToValueAtTime(0.56, now + 0.003);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + clickDur);
  noise.connect(clickBp);
  clickBp.connect(clickGain);
  clickGain.connect(master);
  noise.start(now);

  // 3. Juicy, pleasant warm crystalline chime (D5 -> A5 + delicate E6 sparkle)
  const chimeNotes = [
    { freq: 587.33 * pitchJitter, delay: 0.008, dur: 0.24, amp: 0.34, type: 'sine' as OscillatorType },
    { freq: 880.0 * pitchJitter, delay: 0.042, dur: 0.28, amp: 0.30, type: 'sine' as OscillatorType },
    { freq: 1318.5 * pitchJitter, delay: 0.072, dur: 0.22, amp: 0.16, type: 'triangle' as OscillatorType },
  ];
  for (const n of chimeNotes) {
    const start = now + n.delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = n.type;
    osc.frequency.setValueAtTime(n.freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(n.amp, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + n.dur + 0.02);
  }
}

/**
 * Synthesizes a unique celebratory, triumphant orchestral + magical harp fanfare
 * played when the 4th Dungeon comic panel (hero raising the glowing sword) appears.
 */
export function playProceduralSwordFanfare(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(Math.min(2.2, Math.max(0.001, volume * 1.75)), now);

  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.setValueAtTime(-2.0, now);
  limiter.knee.setValueAtTime(6, now);
  limiter.ratio.setValueAtTime(6, now);
  limiter.attack.setValueAtTime(0.003, now);
  limiter.release.setValueAtTime(0.12, now);
  master.connect(limiter);
  limiter.connect(ctx.destination);

  // Helper: warm heroic brass-like voice (detuned sawtooth + triangle through resonant lowpass)
  const playBrassNote = (
    freq: number,
    delay: number,
    dur: number,
    amp: number,
    attack = 0.022
  ): void => {
    const start = now + delay;
    const stop = start + dur;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(1.6, start);
    filter.frequency.setValueAtTime(Math.min(4800, freq * 1.8), start);
    filter.frequency.exponentialRampToValueAtTime(Math.min(6200, freq * 5.2), start + attack + 0.06);
    filter.frequency.exponentialRampToValueAtTime(Math.min(3400, freq * 2.4), stop);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(amp, start + attack);
    env.gain.setValueAtTime(amp * 0.88, start + Math.max(attack + 0.02, dur * 0.62));
    env.gain.exponentialRampToValueAtTime(0.0001, stop);

    filter.connect(env);
    env.connect(master);

    const saw1 = ctx.createOscillator();
    saw1.type = 'sawtooth';
    saw1.frequency.setValueAtTime(freq, start);

    const saw2 = ctx.createOscillator();
    saw2.type = 'sawtooth';
    saw2.frequency.setValueAtTime(freq * 1.0045, start);

    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq * 0.5, start);

    const saw1Gain = ctx.createGain();
    saw1Gain.gain.setValueAtTime(0.42, start);
    const saw2Gain = ctx.createGain();
    saw2Gain.gain.setValueAtTime(0.36, start);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.32, start);

    saw1.connect(saw1Gain);
    saw2.connect(saw2Gain);
    body.connect(bodyGain);
    saw1Gain.connect(filter);
    saw2Gain.connect(filter);
    bodyGain.connect(filter);

    saw1.start(start);
    saw2.start(start);
    body.start(start);
    saw1.stop(stop + 0.03);
    saw2.stop(stop + 0.03);
    body.stop(stop + 0.03);
  };

  // Helper: orchestral timpani boom for ceremonial weight
  const playTimpani = (freq: number, delay: number, dur: number, amp: number): void => {
    const start = now + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.35, start);
    osc.frequency.exponentialRampToValueAtTime(freq, start + 0.045);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.82, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(amp, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  };

  // Helper: shimmering magical harp / bell sparkle note
  const playSparkleBell = (freq: number, delay: number, dur: number, amp: number): void => {
    const start = now + delay;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const g = ctx.createGain();
    const og = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2.0, start);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(amp, start + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    og.gain.setValueAtTime(0.0001, start);
    og.gain.linearRampToValueAtTime(amp * 0.28, start + 0.006);
    og.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.55);

    osc.connect(g);
    overtone.connect(og);
    g.connect(master);
    og.connect(master);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + dur + 0.02);
    overtone.stop(start + dur * 0.6 + 0.02);
  };

  // 1. Regal ascending heroic brass fanfare motif (D major: A4 -> D5 -> F#5 -> A5 -> triumphant D6 chord)
  playBrassNote(440.0, 0.0, 0.14, 0.24, 0.015); // A4 pickup
  playBrassNote(587.33, 0.11, 0.14, 0.27, 0.015); // D5
  playBrassNote(739.99, 0.22, 0.15, 0.29, 0.015); // F#5
  playBrassNote(880.0, 0.34, 0.18, 0.31, 0.018); // A5

  // 2. Grand triumphant sustained D major climax chord (D5 + F#5 + A5 + D6)
  playBrassNote(587.33, 0.48, 1.18, 0.26, 0.032); // D5
  playBrassNote(739.99, 0.49, 1.16, 0.22, 0.035); // F#5
  playBrassNote(880.0, 0.50, 1.16, 0.23, 0.035); // A5
  playBrassNote(1174.66, 0.50, 1.24, 0.28, 0.038); // D6 soaring top voice

  // 3. Ceremonial timpani punctuation (pickup + climax downbeat)
  playTimpani(110.0, 0.0, 0.26, 0.42); // A2
  playTimpani(146.83, 0.48, 0.52, 0.58); // D3

  // 4. Shimmering magical sword-awakening harp/bell cascade over the climax chord
  const sparkleScale = [
    { freq: 1174.66, delay: 0.48, dur: 0.65, amp: 0.22 }, // D6
    { freq: 1318.51, delay: 0.56, dur: 0.62, amp: 0.18 }, // E6
    { freq: 1479.98, delay: 0.64, dur: 0.68, amp: 0.20 }, // F#6
    { freq: 1760.0, delay: 0.72, dur: 0.74, amp: 0.22 }, // A6
    { freq: 1975.53, delay: 0.81, dur: 0.72, amp: 0.17 }, // B6
    { freq: 2349.32, delay: 0.90, dur: 0.92, amp: 0.24 }, // D7 crowning shimmer
    { freq: 2959.96, delay: 1.02, dur: 0.82, amp: 0.14 }, // F#7 delicate starlight tail
  ];
  for (const s of sparkleScale) {
    playSparkleBell(s.freq, s.delay, s.dur, s.amp);
  }
}

/**
 * Synthesizes a heavy, cavernous stone slab dropping and slamming shut
 * (stone grinding slide -> massive seismic bass thud -> rocky impact crunch & pebble rumble).
 */
export function playProceduralStoneSlabDrop(ctx: AudioContext, volume: number): void {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(Math.min(2.6, Math.max(0.001, volume * 2.1)), now);

  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.setValueAtTime(-2.0, now);
  limiter.knee.setValueAtTime(5, now);
  limiter.ratio.setValueAtTime(8, now);
  limiter.attack.setValueAtTime(0.002, now);
  limiter.release.setValueAtTime(0.14, now);
  master.connect(limiter);
  limiter.connect(ctx.destination);

  // 1. Brief heavy stone grinding descent right before impact (0.00s -> 0.34s)
  const slideDur = 0.36;
  const slideLen = Math.max(1, Math.floor(ctx.sampleRate * slideDur));
  const slideBuf = ctx.createBuffer(1, slideLen, ctx.sampleRate);
  const slideData = slideBuf.getChannelData(0);
  let lastVal = 0;
  for (let i = 0; i < slideLen; i++) {
    const p = i / slideLen;
    const white = Math.random() * 2 - 1;
    lastVal = lastVal * 0.84 + white * 0.16;
    const env = Math.sin(Math.min(1, p * 1.15) * Math.PI * 0.5);
    slideData[i] = lastVal * env * 2.8;
  }
  const slideSrc = ctx.createBufferSource();
  slideSrc.buffer = slideBuf;
  const slideFilter = ctx.createBiquadFilter();
  slideFilter.type = 'bandpass';
  slideFilter.frequency.setValueAtTime(340, now);
  slideFilter.frequency.exponentialRampToValueAtTime(160, now + slideDur);
  slideFilter.Q.setValueAtTime(1.1, now);
  const slideGain = ctx.createGain();
  slideGain.gain.setValueAtTime(0.0001, now);
  slideGain.gain.linearRampToValueAtTime(0.42, now + 0.08);
  slideGain.gain.linearRampToValueAtTime(0.55, now + slideDur - 0.04);
  slideGain.gain.exponentialRampToValueAtTime(0.0001, now + slideDur + 0.04);
  slideSrc.connect(slideFilter);
  slideFilter.connect(slideGain);
  slideGain.connect(master);
  slideSrc.start(now);

  // 2. Massive seismic stone slam impact at t = 0.32s
  const slamAt = now + 0.32;

  // 2a. Deep sub-bass seismic drop
  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(102, slamAt);
  subOsc.frequency.exponentialRampToValueAtTime(31, slamAt + 0.52);
  subGain.gain.setValueAtTime(0.0001, slamAt);
  subGain.gain.linearRampToValueAtTime(0.95, slamAt + 0.012);
  subGain.gain.exponentialRampToValueAtTime(0.0001, slamAt + 0.72);
  subOsc.connect(subGain);
  subGain.connect(master);
  subOsc.start(slamAt);
  subOsc.stop(slamAt + 0.76);

  // 2b. Punchy low-mid stone slab body thud (audible on phone/laptop speakers)
  const bodyOsc = ctx.createOscillator();
  const bodyFilter = ctx.createBiquadFilter();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'triangle';
  bodyOsc.frequency.setValueAtTime(185, slamAt);
  bodyOsc.frequency.exponentialRampToValueAtTime(48, slamAt + 0.34);
  bodyFilter.type = 'lowpass';
  bodyFilter.frequency.setValueAtTime(420, slamAt);
  bodyFilter.frequency.exponentialRampToValueAtTime(140, slamAt + 0.38);
  bodyGain.gain.setValueAtTime(0.0001, slamAt);
  bodyGain.gain.linearRampToValueAtTime(0.78, slamAt + 0.008);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, slamAt + 0.44);
  bodyOsc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(master);
  bodyOsc.start(slamAt);
  bodyOsc.stop(slamAt + 0.48);

  // 2c. Heavy stone-on-stone impact crack & cavernous reverberant rumble tail
  const impactDur = 1.05;
  const impactLen = Math.max(1, Math.floor(ctx.sampleRate * impactDur));
  const impactBuf = ctx.createBuffer(1, impactLen, ctx.sampleRate);
  const impactData = impactBuf.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < impactLen; i++) {
    const t = i / impactLen;
    const white = Math.random() * 2 - 1;
    brown = brown * 0.78 + white * 0.22;
    const crack = t < 0.06 ? white * (1 - t / 0.06) * 0.9 : 0;
    const rumble = brown * Math.pow(1 - t, 1.85) * 2.6;
    impactData[i] = crack + rumble;
  }
  const impactSrc = ctx.createBufferSource();
  impactSrc.buffer = impactBuf;
  const impactLp = ctx.createBiquadFilter();
  impactLp.type = 'lowpass';
  impactLp.frequency.setValueAtTime(1450, slamAt);
  impactLp.frequency.exponentialRampToValueAtTime(210, slamAt + impactDur);
  const impactGain = ctx.createGain();
  impactGain.gain.setValueAtTime(0.0001, slamAt);
  impactGain.gain.linearRampToValueAtTime(0.88, slamAt + 0.006);
  impactGain.gain.exponentialRampToValueAtTime(0.0001, slamAt + impactDur);
  impactSrc.connect(impactLp);
  impactLp.connect(impactGain);
  impactGain.connect(master);
  impactSrc.start(slamAt);

  // 3. Subtle settling stone echo / secondary clunk (+0.16s after slam)
  const settleAt = slamAt + 0.16;
  const settleOsc = ctx.createOscillator();
  const settleGain = ctx.createGain();
  settleOsc.type = 'triangle';
  settleOsc.frequency.setValueAtTime(125, settleAt);
  settleOsc.frequency.exponentialRampToValueAtTime(42, settleAt + 0.22);
  settleGain.gain.setValueAtTime(0.0001, settleAt);
  settleGain.gain.linearRampToValueAtTime(0.32, settleAt + 0.009);
  settleGain.gain.exponentialRampToValueAtTime(0.0001, settleAt + 0.26);
  settleOsc.connect(settleGain);
  settleGain.connect(master);
  settleOsc.start(settleAt);
  settleOsc.stop(settleAt + 0.28);
}
