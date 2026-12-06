import Phaser from 'phaser';
import { gameBus } from '../events';
import { getTranslations } from '../i18n';
import { LEVELS } from '../levels';
import { resetTouchInput, touchInputState } from '../touchInput';
import type { HudState } from '../types';

export class HudScene extends Phaser.Scene {
  private hudState: HudState = {
    screen: 'title',
    language: 'en',
    score: 0,
    highScore: 0,
    lives: 3,
    maxLives: 3,
    levelIndex: 0,
    levelCount: LEVELS.length,
    levelName: '1-1 Quiet Glade',
    hasKey: false,
    starsCollected: 0,
    starsTotal: 3,
    muted: false,
    unlockedLevel: 1,
    completedLevels: [],
    levelStars: {},
    levelStarMasks: {},
    flameCooldown: 0,
    flameCooldownMax: 3.0,
  };

  private hudContainer!: Phaser.GameObjects.Container;
  private overlayContainer!: Phaser.GameObjects.Container;
  private toastText!: Phaser.GameObjects.Text;

  // Mobile Touch Controls
  private touchContainer!: Phaser.GameObjects.Container;
  private touchZoneGfx!: Phaser.GameObjects.Graphics;
  private joyGfx!: Phaser.GameObjects.Graphics;
  private fireBtnGfx!: Phaser.GameObjects.Graphics;
  private jumpBtnGfx!: Phaser.GameObjects.Graphics;
  private fireBtnLabel!: Phaser.GameObjects.Text;
  private jumpBtnLabel!: Phaser.GameObjects.Text;
  private joyHintLabel!: Phaser.GameObjects.Text;
  private touchModeActive = false;
  private movePointerId: number | null = null;
  private actionPointers = new Map<number, 'fire' | 'jump'>();
  private joyOriginX = 0;
  private joyOriginY = 0;
  private joyKnobX = 0;
  private joyKnobY = 0;
  private joyRestX = 100;
  private joyRestY = 500;
  private joyRadius = 60;
  private knobRadius = 26;
  private touchZoneTop = 240;
  private touchSplitY = 480;
  private fireBtnCenter = { x: 0, y: 0, r: 44 };
  private jumpBtnCenter = { x: 0, y: 0, r: 48 };

  // Desktop Fire Cooldown Button
  private desktopFireContainer!: Phaser.GameObjects.Container;
  private desktopFireGfx!: Phaser.GameObjects.Graphics;
  private desktopFireLabel!: Phaser.GameObjects.Text;
  private desktopFireRadius = 34;

  // HUD text & icon elements
  private leftPlate!: Phaser.GameObjects.Graphics;
  private heartIcon!: Phaser.GameObjects.Image;
  private livesText!: Phaser.GameObjects.Text;
  private starIcon!: Phaser.GameObjects.Image;
  private starsText!: Phaser.GameObjects.Text;
  private keyBadgeIcon!: Phaser.GameObjects.Image;
  private keyFlying = false;
  private flyingKeyImg?: Phaser.GameObjects.Image;

  private centerPlate!: Phaser.GameObjects.Graphics;
  private levelText!: Phaser.GameObjects.Text;

  // Boss HP bar elements
  private bossBarContainer!: Phaser.GameObjects.Container;
  private bossBarPlate!: Phaser.GameObjects.Graphics;
  private bossBarFill!: Phaser.GameObjects.Graphics;
  private bossNameText!: Phaser.GameObjects.Text;
  private bossHpText!: Phaser.GameObjects.Text;

  private muteBtn!: Phaser.GameObjects.Container;
  private muteLabel!: Phaser.GameObjects.Text;
  private backBtn!: Phaser.GameObjects.Container;
  private backLabel!: Phaser.GameObjects.Text;

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'HudScene' });
  }

  public create(): void {
    this.keyFlying = false;
    this.flyingKeyImg = undefined;
    this.movePointerId = null;
    this.actionPointers.clear();
    resetTouchInput();
    this.touchModeActive = this.detectTouchDevice();

    this.hudContainer = this.add.container(0, 0).setDepth(100);
    this.touchContainer = this.add.container(0, 0).setDepth(120);
    this.overlayContainer = this.add.container(0, 0).setDepth(200);

    this.createTopHud();
    this.createDesktopFireButton();
    this.createTouchControls();

    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '18px',
        color: '#fff6d1',
        backgroundColor: '#2d2018',
        padding: { x: 14, y: 7 },
      })
      .setOrigin(0.5, 0)
      .setAlpha(0)
      .setDepth(260);

    gameBus.on('hud:update', this.onHudUpdate, this);
    gameBus.on('hud:toast', this.onHudToast, this);
    gameBus.on('hud:cooldown', this.onHudCooldown, this);
    gameBus.on('hud:key-fly', this.onKeyFly, this);

    const canvas = this.game.canvas;
    if (canvas) {
      canvas.addEventListener('touchstart', this.onDomTouchStart, { passive: false });
      canvas.addEventListener('touchmove', this.onDomTouchMove, { passive: false });
      canvas.addEventListener('touchend', this.onDomTouchEnd, { passive: false });
      canvas.addEventListener('touchcancel', this.onDomTouchEnd, { passive: false });
    }
    this.input.on('gameout', this.clearAllTouchPointers, this);

    this.resizeHandler = () => this.relayout();
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      gameBus.off('hud:update', this.onHudUpdate, this);
      gameBus.off('hud:toast', this.onHudToast, this);
      gameBus.off('hud:cooldown', this.onHudCooldown, this);
      gameBus.off('hud:key-fly', this.onKeyFly, this);
      if (canvas) {
        canvas.removeEventListener('touchstart', this.onDomTouchStart);
        canvas.removeEventListener('touchmove', this.onDomTouchMove);
        canvas.removeEventListener('touchend', this.onDomTouchEnd);
        canvas.removeEventListener('touchcancel', this.onDomTouchEnd);
      }
      this.input.off('gameout', this.clearAllTouchPointers, this);
      this.clearAllTouchPointers();
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.cancelFlyingKey();
      this.overlayContainer?.removeAll(true);
      this.touchContainer?.removeAll(true);
      this.hudContainer?.removeAll(true);
    });

    this.refreshHudValues();
    this.relayout();
    this.renderOverlay();
  }

  private createTopHud(): void {
    // Top-left plate: Heart + lives counter, Star + stars counter, Key icon (silhouette -> filled)
    this.leftPlate = this.add.graphics();
    this.heartIcon = this.add.image(0, 0, 'heart_full').setOrigin(0.5, 0.5);
    this.livesText = this.add
      .text(0, 0, '3', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '17px',
        color: '#fff4cf',
      })
      .setOrigin(0, 0.5);

    this.starIcon = this.add.image(0, 0, 'ui_star_filled').setOrigin(0.5, 0.5);
    this.starsText = this.add
      .text(0, 0, '0/3', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '17px',
        color: '#ffd95e',
      })
      .setOrigin(0, 0.5);

    this.keyBadgeIcon = this.add.image(0, 0, 'golden_key').setOrigin(0.5, 0.5);

    // Top-center plate: Level number & name ("1-1 Quiet Glade" / "1-1 Тихая полянка")
    this.centerPlate = this.add.graphics();
    this.levelText = this.add
      .text(0, 0, '1-1 Quiet Glade', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '17px',
        color: '#d9f7dc',
      })
      .setOrigin(0.5, 0.5);

    // Boss HP bar
    this.bossBarContainer = this.add.container(0, 0).setVisible(false);
    this.bossBarPlate = this.add.graphics();
    this.bossBarFill = this.add.graphics();
    this.bossNameText = this.add
      .text(0, 0, 'Fierce Guardian', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '15px',
        color: '#ffe885',
      })
      .setOrigin(0, 0.5);
    this.bossHpText = this.add
      .text(0, 0, '10/10', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '15px',
        color: '#ffd1d1',
      })
      .setOrigin(1, 0.5);
    this.bossBarContainer.add([
      this.bossBarPlate,
      this.bossBarFill,
      this.bossNameText,
      this.bossHpText,
    ]);

    // Top-right buttons: Mute + Back (exits level to Selector)
    this.muteBtn = this.makePillButton(106, 40, 'SOUND', () => gameBus.emit('ui:toggle-mute'));
    this.muteLabel = this.muteBtn.getByName('label') as Phaser.GameObjects.Text;

    this.backBtn = this.makePillButton(106, 40, 'BACK', () => gameBus.emit('ui:exit-to-selector'));
    this.backLabel = this.backBtn.getByName('label') as Phaser.GameObjects.Text;

    this.hudContainer.add([
      this.leftPlate,
      this.heartIcon,
      this.livesText,
      this.starIcon,
      this.starsText,
      this.keyBadgeIcon,
      this.centerPlate,
      this.levelText,
      this.bossBarContainer,
      this.muteBtn,
      this.backBtn,
    ]);
  }

  private createDesktopFireButton(): void {
    this.desktopFireContainer = this.add.container(0, 0).setVisible(false);
    this.desktopFireGfx = this.add.graphics();
    this.desktopFireLabel = this.add
      .text(0, 14, '[F]', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '12px',
        color: '#fff6e0',
        stroke: '#3a140c',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    const hit = this.add.circle(0, 0, this.desktopFireRadius, 0x000000, 0);
    this.desktopFireContainer.add([hit, this.desktopFireGfx, this.desktopFireLabel]);
    this.desktopFireContainer.setSize(this.desktopFireRadius * 2, this.desktopFireRadius * 2);
    this.desktopFireContainer.setInteractive({ useHandCursor: true });
    this.desktopFireContainer.on('pointerdown', () => {
      if (this.hudState.screen === 'playing' && this.hudState.flameCooldown <= 0) {
        gameBus.emit('ui:fire-flame');
      }
    });
    this.hudContainer.add(this.desktopFireContainer);
  }

  private makePillButton(
    w: number,
    h: number,
    labelStr: string,
    onClick: () => void,
    fill = 0x2c4738,
    border = 0xe8c47c
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.graphics();
    const drawBg = (color: number) => {
      bg.clear();
      bg.fillStyle(0x1b120c, 0.7);
      bg.fillRoundedRect(-w * 0.5 + 2, -h * 0.5 + 3, w, h, 8);
      bg.fillStyle(color, 0.96);
      bg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 8);
      bg.lineStyle(2, border, 1);
      bg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 8);
    };
    drawBg(fill);

    const lbl = this.add
      .text(0, 1, labelStr, {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: w > 130 ? '19px' : '15px',
        color: '#fff9e6',
      })
      .setOrigin(0.5)
      .setName('label');

    const hitRect = this.add.rectangle(0, 0, w, h, 0x000000, 0);

    c.add([hitRect, bg, lbl]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => drawBg(Phaser.Display.Color.ValueToColor(fill).brighten(18).color));
    c.on('pointerout', () => drawBg(fill));
    c.on('pointerdown', () => onClick());
    return c;
  }

  private detectTouchDevice(): boolean {
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      (navigator.maxTouchPoints ?? 0) > 0 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches)
    );
  }

  private createTouchControls(): void {
    this.touchZoneGfx = this.add.graphics();
    this.joyGfx = this.add.graphics();
    this.fireBtnGfx = this.add.graphics();
    this.jumpBtnGfx = this.add.graphics();

    this.joyHintLabel = this.add
      .text(0, 0, 'ДВИЖЕНИЕ', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '12px',
        color: '#ffe8a8',
        stroke: '#16241c',
        strokeThickness: 3,
        padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5)
      .setAlpha(0.75);

    this.fireBtnLabel = this.add
      .text(0, 0, 'ОГОНЬ', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '14px',
        color: '#fff6e0',
        stroke: '#3a140c',
        strokeThickness: 4,
        padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5);

    this.jumpBtnLabel = this.add
      .text(0, 0, 'ПРЫЖОК', {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: '14px',
        color: '#f2fff5',
        stroke: '#11291b',
        strokeThickness: 4,
        padding: { x: 4, y: 4 },
      })
      .setOrigin(0.5);

    this.touchContainer.add([
      this.touchZoneGfx,
      this.joyGfx,
      this.fireBtnGfx,
      this.jumpBtnGfx,
      this.joyHintLabel,
      this.fireBtnLabel,
      this.jumpBtnLabel,
    ]);
    this.touchContainer.setVisible(false);
  }

  private clearAllTouchPointers = (): void => {
    this.movePointerId = null;
    this.actionPointers.clear();
    resetTouchInput();
    this.redrawTouchControls();
  };

  private mapTouchCoords(touch: Touch): { x: number; y: number } {
    const canvas = this.game.canvas;
    if (!canvas) return { x: touch.clientX, y: touch.clientY };
    const rect = canvas.getBoundingClientRect();
    const scaleX = this.scale.width / Math.max(1, rect.width);
    const scaleY = this.scale.height / Math.max(1, rect.height);
    return {
      x: (touch.clientX - rect.left) * scaleX,
      y: (touch.clientY - rect.top) * scaleY,
    };
  }

  private onDomTouchStart = (e: TouchEvent): void => {
    if (!this.touchModeActive) {
      this.touchModeActive = true;
      this.relayoutTouchControls();
    }
    if (this.hudState.screen !== 'playing') return;

    const vw = this.scale.width;
    let handledAny = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const pos = this.mapTouchCoords(touch);
      if (pos.y < this.touchZoneTop) continue;

      handledAny = true;
      if (pos.x <= vw * 0.49) {
        if (this.movePointerId === null) {
          this.movePointerId = touch.identifier;
          this.joyOriginX = pos.x;
          this.joyOriginY = pos.y;
          this.joyKnobX = pos.x;
          this.joyKnobY = pos.y;
          this.updateMoveFromKnob();
        }
      } else {
        const action: 'fire' | 'jump' = pos.y < this.touchSplitY ? 'fire' : 'jump';
        this.actionPointers.set(touch.identifier, action);
        this.syncActionButtons();
      }
    }

    if (handledAny) {
      if (e.cancelable) e.preventDefault();
      this.redrawTouchControls();
    }
  };

  private onDomTouchMove = (e: TouchEvent): void => {
    if (this.hudState.screen !== 'playing' || this.movePointerId === null) return;

    let movedJoystick = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier !== this.movePointerId) continue;

      const pos = this.mapTouchCoords(touch);
      const dx = pos.x - this.joyOriginX;
      const dy = pos.y - this.joyOriginY;
      const dist = Math.hypot(dx, dy);
      if (dist > this.joyRadius && dist > 0) {
        const scale = this.joyRadius / dist;
        this.joyKnobX = this.joyOriginX + dx * scale;
        this.joyKnobY = this.joyOriginY + dy * scale;
      } else {
        this.joyKnobX = pos.x;
        this.joyKnobY = pos.y;
      }
      this.updateMoveFromKnob();
      movedJoystick = true;
    }

    if (movedJoystick) {
      if (e.cancelable) e.preventDefault();
      this.redrawTouchControls();
    }
  };

  private onDomTouchEnd = (e: TouchEvent): void => {
    let changed = false;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === this.movePointerId) {
        this.movePointerId = null;
        touchInputState.moveX = 0;
        changed = true;
      }
      if (this.actionPointers.has(touch.identifier)) {
        this.actionPointers.delete(touch.identifier);
        this.syncActionButtons();
        changed = true;
      }
    }

    if (changed) {
      if (e.cancelable) e.preventDefault();
      this.redrawTouchControls();
    }
  };

  private updateMoveFromKnob(): void {
    const dx = this.joyKnobX - this.joyOriginX;
    const deadzone = 8;
    if (Math.abs(dx) <= deadzone) {
      touchInputState.moveX = 0;
    } else {
      touchInputState.moveX = dx < 0 ? -1 : 1;
    }
  }

  private syncActionButtons(): void {
    let fire = false;
    let jump = false;
    for (const action of this.actionPointers.values()) {
      if (action === 'fire') fire = true;
      else jump = true;
    }
    touchInputState.flameDown = fire;
    touchInputState.jumpDown = jump;
  }

  private onHudUpdate(state: HudState): void {
    const prevScreen = this.hudState.screen;
    const prevLives = this.hudState.lives;
    const prevLevel = this.hudState.levelIndex;
    this.hudState = state;
    if (state.screen !== 'playing') {
      this.clearAllTouchPointers();
    }
    if (!state.hasKey || state.screen === 'selector' || state.screen === 'title' || prevLevel !== state.levelIndex) {
      this.cancelFlyingKey();
    }
    this.refreshHudValues(prevLives);
    this.relayout();
    if (prevScreen !== state.screen || state.screen !== 'playing') {
      this.renderOverlay();
    }
  }

  private onHudCooldown(remaining: number, max: number): void {
    this.hudState.flameCooldown = remaining;
    this.hudState.flameCooldownMax = max;
    this.redrawDesktopFireButton();
    if (this.touchContainer?.visible) {
      this.redrawTouchControls();
    }
  }

  private cancelFlyingKey(): void {
    if (this.flyingKeyImg) {
      this.tweens.killTweensOf(this.flyingKeyImg);
      this.flyingKeyImg.destroy();
      this.flyingKeyImg = undefined;
    }
    this.keyFlying = false;
  }

  private syncKeyIconVisual(): void {
    if (!this.keyBadgeIcon?.active) return;
    if (this.hudState.hasKey && !this.keyFlying) {
      this.keyBadgeIcon.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      this.keyBadgeIcon.setAlpha(1);
    } else {
      this.keyBadgeIcon.setTint(0x000000).setTintMode(Phaser.TintModes.FILL);
      this.keyBadgeIcon.setAlpha(0.72);
    }
  }

  private onKeyFly(startX: number, startY: number): void {
    this.cancelFlyingKey();
    this.keyFlying = true;
    this.syncKeyIconVisual();

    const targetX = this.keyBadgeIcon.x;
    const targetY = this.keyBadgeIcon.y;
    const targetScale = this.keyBadgeIcon.scaleX || 0.12;

    const flyKey = this.add
      .image(startX, startY, 'golden_key')
      .setOrigin(0.5, 0.5)
      .setScale(0.24)
      .setDepth(250);
    this.flyingKeyImg = flyKey;

    this.tweens.add({
      targets: flyKey,
      x: targetX,
      y: targetY,
      scale: targetScale,
      angle: 360,
      duration: 520,
      ease: 'Cubic.easeInOut',
      onComplete: () => {
        if (this.flyingKeyImg === flyKey) {
          flyKey.destroy();
          this.flyingKeyImg = undefined;
        }
        this.keyFlying = false;
        this.syncKeyIconVisual();
        if (this.keyBadgeIcon?.active) {
          this.tweens.killTweensOf(this.keyBadgeIcon);
          const baseScale = this.keyBadgeIcon.scaleX;
          this.tweens.add({
            targets: this.keyBadgeIcon,
            scaleX: baseScale * 1.38,
            scaleY: baseScale * 1.38,
            duration: 130,
            yoyo: true,
            ease: 'Back.easeOut',
          });
        }
      },
    });
  }

  private onHudToast(message: string, color = '#fff6d1'): void {
    this.toastText.setText(message);
    this.toastText.setColor(color);
    this.toastText.setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({
      targets: this.toastText,
      alpha: 0,
      delay: 1600,
      duration: 500,
      ease: 'Quad.easeOut',
    });
  }

  private refreshHudValues(prevLives?: number): void {
    const s = this.hudState;
    const t = getTranslations(s.language);

    this.livesText.setText(`${s.lives}`);
    if (prevLives !== undefined && s.lives !== prevLives && this.heartIcon?.active) {
      this.tweens.killTweensOf(this.heartIcon);
      const baseScale = this.heartIcon.scaleX || 1.25;
      this.tweens.add({
        targets: this.heartIcon,
        scaleX: baseScale * 1.35,
        scaleY: baseScale * 1.35,
        duration: 120,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }

    this.starsText.setText(`${s.starsCollected}/${s.starsTotal}`);
    this.levelText.setText(s.levelName);
    this.syncKeyIconVisual();

    this.muteLabel.setText(s.muted ? t.hudSoundOff : t.hudSoundOn);
    this.backLabel.setText(t.hudBack);
    this.joyHintLabel?.setText(t.touchMove);
    this.jumpBtnLabel?.setText(t.touchJump);
  }

  private relayout(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;
    const compact = vw < 840;
    const margin = compact ? 10 : 16;
    const t = getTranslations(this.hudState.language);

    const showHud =
      this.hudState.screen !== 'title' &&
      this.hudState.screen !== 'selector' &&
      this.hudState.screen !== 'settings';
    this.hudContainer.setVisible(showHud);

    // Top-left plate: Heart + lives count, Star + stars count, Key icon (black silhouette -> filled)
    const lh = compact ? 38 : 42;
    const midY = margin + lh * 0.5;
    const fontSize = compact ? '15px' : '17px';
    this.livesText.setFontSize(fontSize);
    this.starsText.setFontSize(fontSize);

    const heartScale = compact ? 1.2 : 1.35;
    const starSize = compact ? 20 : 23;
    const keyScale = compact ? 0.1 : 0.115;
    const padX = compact ? 11 : 14;
    const iconGap = compact ? 5 : 6;
    const groupGap = compact ? 12 : 16;

    let cursorX = margin + padX;
    const heartW = 16 * heartScale;
    this.heartIcon.setScale(heartScale).setPosition(cursorX + heartW * 0.5, midY);
    cursorX += heartW + iconGap;

    this.livesText.setPosition(cursorX, midY);
    cursorX += Math.max(14, this.livesText.width) + groupGap;

    this.starIcon.setDisplaySize(starSize, starSize).setPosition(cursorX + starSize * 0.5, midY);
    cursorX += starSize + iconGap;

    this.starsText.setPosition(cursorX, midY);
    cursorX += Math.max(26, this.starsText.width) + groupGap;

    this.keyBadgeIcon.setScale(keyScale);
    const keyW = Math.max(16, this.keyBadgeIcon.displayWidth);
    this.keyBadgeIcon.setPosition(cursorX + keyW * 0.5, midY);
    cursorX += keyW + padX;

    const lw = Math.ceil(cursorX - margin);
    this.leftPlate.clear();
    this.leftPlate.fillStyle(0x23382b, 0.9);
    this.leftPlate.fillRoundedRect(margin, margin, lw, lh, 10);
    this.leftPlate.lineStyle(2, 0xe8c47c, 0.95);
    this.leftPlate.strokeRoundedRect(margin, margin, lw, lh, 10);

    // Top-right buttons (106x40 each)
    const rightX = vw - margin;
    this.backBtn.setPosition(rightX - 53, margin + 20);
    this.muteBtn.setPosition(rightX - 53 - 114, margin + 20);

    // Top-center banner: Level number and name ("1-1 Quiet Glade" / "1-1 Тихая полянка")
    this.levelText.setFontSize(compact ? '15px' : '17px');
    const centerW = Math.min(vw - 24, Math.max(compact ? 170 : 210, Math.ceil(this.levelText.width + 32)));
    const centerH = lh;
    const centerX = vw * 0.5;
    const leftEdge = margin + lw + 12;
    const rightEdge = vw - margin - 228 - 12;
    const maxHalf = Math.min(centerX - leftEdge, rightEdge - centerX);
    const centerY = maxHalf < centerW * 0.5 ? margin + lh + 8 : margin;

    this.centerPlate.clear();
    this.centerPlate.fillStyle(0x23382b, 0.9);
    this.centerPlate.fillRoundedRect(centerX - centerW * 0.5, centerY, centerW, centerH, 10);
    this.centerPlate.lineStyle(2, this.hudState.hasKey && !this.keyFlying ? 0x9bf0b0 : 0xe8c47c, 0.95);
    this.centerPlate.strokeRoundedRect(centerX - centerW * 0.5, centerY, centerW, centerH, 10);

    this.levelText.setPosition(centerX, centerY + centerH * 0.5);

    // Boss HP Bar right below top-center banner when boss is alive
    const bossMax = this.hudState.bossMaxHp ?? 0;
    const bossHp = Math.max(0, this.hudState.bossHp ?? 0);
    const showBoss = showHud && bossMax > 0 && bossHp > 0;
    this.bossBarContainer.setVisible(showBoss);
    let toastY = showHud ? centerY + centerH + 10 : margin + 12;

    if (showBoss) {
      const bossW = Math.min(vw - 32, 340);
      const bossH = 42;
      const bossX = centerX - bossW * 0.5;
      const bossY = centerY + centerH + 8;

      this.bossBarPlate.clear();
      this.bossBarPlate.fillStyle(0x2a1414, 0.92);
      this.bossBarPlate.fillRoundedRect(bossX, bossY, bossW, bossH, 9);
      this.bossBarPlate.lineStyle(2, 0xf2cf7e, 0.95);
      this.bossBarPlate.strokeRoundedRect(bossX, bossY, bossW, bossH, 9);

      const barPad = 12;
      const innerW = bossW - barPad * 2;
      const barY = bossY + 25;
      const ratio = Phaser.Math.Clamp(bossHp / bossMax, 0, 1);

      this.bossBarFill.clear();
      this.bossBarFill.fillStyle(0x4b1d1d, 1);
      this.bossBarFill.fillRoundedRect(bossX + barPad, barY, innerW, 9, 4);
      if (ratio > 0) {
        this.bossBarFill.fillStyle(0xff5252, 1);
        this.bossBarFill.fillRoundedRect(bossX + barPad, barY, Math.max(8, innerW * ratio), 9, 4);
        this.bossBarFill.fillStyle(0xff9e80, 0.65);
        this.bossBarFill.fillRoundedRect(bossX + barPad + 2, barY + 1, Math.max(4, innerW * ratio - 4), 3, 2);
      }

      this.bossNameText.setFontSize(compact ? '13px' : '15px');
      this.bossNameText.setText(this.hudState.bossName ?? t.bossName);
      this.bossNameText.setPosition(bossX + barPad, bossY + 13);

      this.bossHpText.setFontSize(compact ? '13px' : '15px');
      this.bossHpText.setText(`${bossHp}/${bossMax}`);
      this.bossHpText.setPosition(bossX + bossW - barPad, bossY + 13);

      toastY = bossY + bossH + 8;
    }

    // Desktop Fire cooldown indicator (bottom-right, hidden when mobile touch controls are active)
    const showDesktopFire = this.hudState.screen === 'playing' && !this.touchModeActive;
    this.desktopFireContainer.setVisible(showDesktopFire);
    if (showDesktopFire) {
      const dfMargin = compact ? 14 : 20;
      this.desktopFireContainer.setPosition(
        vw - dfMargin - this.desktopFireRadius,
        vh - dfMargin - this.desktopFireRadius
      );
      this.redrawDesktopFireButton();
    }

    this.toastText.setPosition(vw * 0.5, toastY);
    this.relayoutTouchControls();
    if (this.overlayContainer.list.length > 0) {
      this.renderOverlay();
    }
  }

  private drawFireCircleButton(
    gfx: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    pressed: boolean,
    cooldownRem: number,
    cooldownMax: number
  ): void {
    gfx.clear();
    const onCooldown = cooldownRem > 0.001 && cooldownMax > 0;

    if (onCooldown) {
      const progress = Phaser.Math.Clamp(1 - cooldownRem / cooldownMax, 0, 1);

      // Dimmed disabled base circle
      gfx.fillStyle(0x2c1b18, 0.78);
      gfx.fillCircle(cx, cy, r);

      // Bottom-to-top fill progress bar clipped cleanly inside the circular button
      if (progress > 0.005) {
        const innerR = r - 2;
        if (progress >= 0.995) {
          gfx.fillStyle(0xc84522, 0.88);
          gfx.fillCircle(cx, cy, innerR);
        } else {
          const fillTopY = cy + innerR - 2 * innerR * progress;
          const dy = fillTopY - cy;
          const theta = Math.asin(Phaser.Math.Clamp(dy / innerR, -1, 1));
          const halfChord = Math.sqrt(Math.max(0, innerR * innerR - dy * dy));

          gfx.fillStyle(0xd94b22, 0.88);
          gfx.beginPath();
          gfx.arc(cx, cy, innerR, theta, Math.PI - theta, false);
          gfx.closePath();
          gfx.fillPath();

          // Bright rising fill surface line
          if (halfChord > 3) {
            gfx.lineStyle(2, 0xffe082, 0.95);
            gfx.lineBetween(cx - halfChord + 1, fillTopY, cx + halfChord - 1, fillTopY);
          }
        }
      }

      // Muted disabled border
      gfx.lineStyle(3, 0x8f665c, 0.85);
      gfx.strokeCircle(cx, cy, r);

      // Dimmed flame icon
      const iconScale = r / 44;
      gfx.fillStyle(0xffd54f, 0.5);
      gfx.fillTriangle(
        cx,
        cy - 22 * iconScale,
        cx - 11 * iconScale,
        cy - 2 * iconScale,
        cx + 11 * iconScale,
        cy - 2 * iconScale
      );
      gfx.fillCircle(cx, cy - 3 * iconScale, 9 * iconScale);
      gfx.fillStyle(0xfff8dc, 0.45);
      gfx.fillCircle(cx, cy - 2 * iconScale, 4.5 * iconScale);
    } else {
      const drawR = r * (pressed ? 0.94 : 1);
      gfx.fillStyle(pressed ? 0xc84522 : 0x852b18, pressed ? 0.92 : 0.78);
      gfx.fillCircle(cx, cy, drawR);
      gfx.lineStyle(3, pressed ? 0xffe89c : 0xff9a5a, 0.95);
      gfx.strokeCircle(cx, cy, drawR);

      const iconScale = drawR / 44;
      gfx.fillStyle(0xffd54f, 0.95);
      gfx.fillTriangle(
        cx,
        cy - 24 * iconScale,
        cx - 12 * iconScale,
        cy - 2 * iconScale,
        cx + 12 * iconScale,
        cy - 2 * iconScale
      );
      gfx.fillCircle(cx, cy - 3 * iconScale, 10 * iconScale);
      gfx.fillStyle(0xfff8dc, 0.95);
      gfx.fillCircle(cx, cy - 2 * iconScale, 5 * iconScale);
    }
  }

  private redrawDesktopFireButton(): void {
    if (!this.desktopFireContainer?.visible) return;
    const rem = this.hudState.flameCooldown;
    const max = this.hudState.flameCooldownMax;
    this.drawFireCircleButton(this.desktopFireGfx, 0, 0, this.desktopFireRadius, false, rem, max);
    if (rem > 0.001) {
      this.desktopFireLabel.setText(`${rem.toFixed(1)}s`);
      this.desktopFireLabel.setColor('#ffd4b8');
    } else {
      this.desktopFireLabel.setText('[F]');
      this.desktopFireLabel.setColor('#fff6e0');
    }
  }

  private relayoutTouchControls(): void {
    if (!this.touchContainer) return;
    const visible = this.touchModeActive && this.hudState.screen === 'playing';
    this.touchContainer.setVisible(visible);
    if (!visible) return;

    const vw = this.scale.width;
    const vh = this.scale.height;
    const compact = vw < 700 || vh < 480;
    const margin = compact ? 12 : 18;

    this.joyRadius = compact ? 52 : 62;
    this.knobRadius = compact ? 23 : 27;
    this.joyRestX = margin + this.joyRadius + 14;
    this.joyRestY = vh - margin - this.joyRadius - 12;

    // Bottom-right vertical stack: Fire (top) directly above Jump (bottom)
    const maxAvailRightH = Math.max(150, vh - 104 - margin);
    const jumpR = Math.min(compact ? 42 : 48, Math.max(32, Math.floor(maxAvailRightH * 0.21)));
    const fireR = Math.min(compact ? 38 : 44, Math.max(30, Math.floor(maxAvailRightH * 0.19)));
    const verticalGap = compact ? 16 : 22;

    const btnX = vw - margin - Math.max(fireR, jumpR) - 10;
    const jumpY = vh - margin - jumpR - 8;
    const fireY = jumpY - jumpR - fireR - verticalGap;

    this.jumpBtnCenter = {
      x: Math.round(btnX),
      y: Math.round(jumpY),
      r: jumpR,
    };
    this.fireBtnCenter = {
      x: Math.round(btnX),
      y: Math.round(fireY),
      r: fireR,
    };

    // Invisible touch zones: right half splits vertically midway between Fire (top) and Jump (bottom)
    this.touchSplitY = Math.round((this.fireBtnCenter.y + this.jumpBtnCenter.y) * 0.5);
    this.touchZoneTop = Math.max(
      88,
      Math.min(Math.round(vh * 0.38), this.fireBtnCenter.y - fireR - 32)
    );

    this.joyHintLabel.setFontSize(compact ? '11px' : '12px');
    this.joyHintLabel.setPosition(
      this.joyRestX,
      Math.max(this.touchZoneTop + 14, this.joyRestY - this.joyRadius - 14)
    );

    this.fireBtnLabel.setFontSize(compact ? '12px' : '14px');
    this.fireBtnLabel.setPosition(this.fireBtnCenter.x, this.fireBtnCenter.y + 15);

    this.jumpBtnLabel.setFontSize(compact ? '12px' : '14px');
    this.jumpBtnLabel.setPosition(this.jumpBtnCenter.x, this.jumpBtnCenter.y + 16);

    this.redrawTouchControls();
  }

  private redrawTouchControls(): void {
    if (!this.touchContainer || !this.touchContainer.visible) return;

    const moveActive = this.movePointerId !== null;
    const firePressed = touchInputState.flameDown;
    const jumpPressed = touchInputState.jumpDown;

    // Touch zones remain active without any visible outlines, borders, or background highlights
    this.touchZoneGfx.clear();

    // Floating Joystick in bottom-left
    const jx = moveActive ? this.joyOriginX : this.joyRestX;
    const jy = moveActive ? this.joyOriginY : this.joyRestY;
    const kx = moveActive ? this.joyKnobX : this.joyRestX;
    const ky = moveActive ? this.joyKnobY : this.joyRestY;
    const moveDir = touchInputState.moveX;

    this.joyGfx.clear();
    this.joyGfx.fillStyle(0x182b21, moveActive ? 0.62 : 0.4);
    this.joyGfx.fillCircle(jx, jy, this.joyRadius);
    this.joyGfx.lineStyle(3, 0xf2cf7e, moveActive ? 0.92 : 0.55);
    this.joyGfx.strokeCircle(jx, jy, this.joyRadius);

    // Left / Right directional chevrons inside ring
    const chevOff = this.joyRadius - 14;
    const leftCol = moveDir < 0 ? 0xffe885 : 0xd5ebd9;
    const rightCol = moveDir > 0 ? 0xffe885 : 0xd5ebd9;
    this.joyGfx.lineStyle(3, leftCol, moveDir < 0 ? 1 : 0.55);
    this.joyGfx.beginPath();
    this.joyGfx.moveTo(jx - chevOff + 6, jy - 8);
    this.joyGfx.lineTo(jx - chevOff - 4, jy);
    this.joyGfx.lineTo(jx - chevOff + 6, jy + 8);
    this.joyGfx.strokePath();

    this.joyGfx.lineStyle(3, rightCol, moveDir > 0 ? 1 : 0.55);
    this.joyGfx.beginPath();
    this.joyGfx.moveTo(jx + chevOff - 6, jy - 8);
    this.joyGfx.lineTo(jx + chevOff + 4, jy);
    this.joyGfx.lineTo(jx + chevOff - 6, jy + 8);
    this.joyGfx.strokePath();

    // Thumb knob
    this.joyGfx.fillStyle(moveActive ? 0xffe885 : 0xf2cf7e, moveActive ? 0.92 : 0.65);
    this.joyGfx.fillCircle(kx, ky, this.knobRadius);
    this.joyGfx.lineStyle(2, 0x2a1c12, 0.85);
    this.joyGfx.strokeCircle(kx, ky, this.knobRadius);

    // Fire Button with bottom-to-top 3s cooldown fill progress bar
    const fx = this.fireBtnCenter.x;
    const fy = this.fireBtnCenter.y;
    const rem = this.hudState.flameCooldown;
    const max = this.hudState.flameCooldownMax;
    this.drawFireCircleButton(this.fireBtnGfx, fx, fy, this.fireBtnCenter.r, firePressed, rem, max);
    if (rem > 0.001) {
      this.fireBtnLabel.setText(`${rem.toFixed(1)}s`);
      this.fireBtnLabel.setColor('#ffd4b8');
    } else {
      const t = getTranslations(this.hudState.language);
      this.fireBtnLabel.setText(t.touchFire);
      this.fireBtnLabel.setColor('#fff6e0');
    }

    // Jump Button (bottom-right right zone)
    const jpx = this.jumpBtnCenter.x;
    const jpy = this.jumpBtnCenter.y;
    const jpr = this.jumpBtnCenter.r * (jumpPressed ? 0.94 : 1);
    this.jumpBtnGfx.clear();
    this.jumpBtnGfx.fillStyle(jumpPressed ? 0x3b8f55 : 0x265c39, jumpPressed ? 0.92 : 0.72);
    this.jumpBtnGfx.fillCircle(jpx, jpy, jpr);
    this.jumpBtnGfx.lineStyle(3, jumpPressed ? 0xffe89c : 0x9bffb8, 0.95);
    this.jumpBtnGfx.strokeCircle(jpx, jpy, jpr);
    // Up arrow icon
    this.jumpBtnGfx.fillStyle(0xffe885, 0.95);
    this.jumpBtnGfx.fillTriangle(jpx, jpy - 25, jpx - 14, jpy - 7, jpx + 14, jpy - 7);
    this.jumpBtnGfx.fillRect(jpx - 6, jpy - 8, 12, 12);
  }

  private makeGlossyMenuButton(
    textureKey: string,
    w: number,
    h: number,
    labelStr: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.image(0, 0, textureKey).setDisplaySize(w, h);
    let fontSize = Math.max(16, Math.round(h * 0.35));
    if (labelStr.length >= 16) {
      fontSize = Math.max(14, Math.round(h * 0.27));
    } else if (labelStr.length >= 12) {
      fontSize = Math.max(15, Math.round(h * 0.31));
    }
    const lbl = this.add
      .text(0, -1, labelStr, {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: `${fontSize}px`,
        color: '#ffffff',
        stroke: '#1f2924',
        strokeThickness: 4,
        padding: { x: 4, y: 4 },
        shadow: {
          offsetX: 0,
          offsetY: 2,
          color: 'rgba(0, 0, 0, 0.5)',
          blur: 3,
          stroke: true,
          fill: false,
        },
      })
      .setOrigin(0.5)
      .setName('label');

    // Clamp label width cleanly inside button padding if needed
    const maxLblW = w - 28;
    if (lbl.width > maxLblW && lbl.width > 0) {
      lbl.setScale(maxLblW / lbl.width);
    }

    const hitRect = this.add.rectangle(0, 0, w, h, 0x000000, 0);
    c.add([hitRect, bg, lbl]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });

    c.on('pointerover', () => {
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1.04, scaleY: 1.04, duration: 90, ease: 'Quad.easeOut' });
    });
    c.on('pointerout', () => {
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 90, ease: 'Quad.easeOut' });
    });
    c.on('pointerdown', () => {
      this.tweens.killTweensOf(c);
      c.setScale(0.94);
      onClick();
    });
    c.on('pointerup', () => {
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, scaleX: 1.04, scaleY: 1.04, duration: 90, ease: 'Back.easeOut' });
    });
    return c;
  }

  private makeRoundBlueBackButton(
    vw: number,
    vh: number,
    compact: boolean,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const backMargin = compact ? 12 : 20;
    const backSize = compact ? 50 : Math.min(76, Math.round(Math.min(vw, vh) * 0.105));
    const backContainer = this.add.container(vw - backMargin - backSize * 0.5, backMargin + backSize * 0.5);
    const backImg = this.add.image(0, 0, 'btn_exit2').setDisplaySize(backSize, backSize);
    const backHit = this.add.circle(0, 0, backSize * 0.5, 0x000000, 0);
    backContainer.add([backHit, backImg]);
    backContainer.setSize(backSize, backSize);
    backContainer.setInteractive({ useHandCursor: true });
    backContainer.on('pointerover', () => {
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({ targets: backContainer, scaleX: 1.08, scaleY: 1.08, duration: 90 });
    });
    backContainer.on('pointerout', () => {
      this.tweens.killTweensOf(backContainer);
      this.tweens.add({ targets: backContainer, scaleX: 1, scaleY: 1, duration: 90 });
    });
    backContainer.on('pointerdown', () => {
      backContainer.setScale(0.92);
      onClick();
    });
    return backContainer;
  }

  private playUiClickOnly(): void {
    gameBus.emit('ui:unlock-audio');
    if (!this.hudState.muted && this.cache.audio.exists('sfx_click')) {
      try {
        this.sound.play('sfx_click', { volume: 0.45 });
      } catch {
        // Ignore before first audio unlock if browser blocks
      }
    }
  }

  private renderOverlay(): void {
    this.overlayContainer.removeAll(true);
    const s = this.hudState;
    if (s.screen === 'playing') return;

    const t = getTranslations(s.language);
    const vw = this.scale.width;
    const vh = this.scale.height;
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;

    if (s.screen === 'title') {
      const portrait = vw < vh;
      const baseBg = this.add.rectangle(cx, cy, vw, vh, 0x08181e, 1);
      const children: Phaser.GameObjects.GameObject[] = [baseBg];

      if (this.textures.exists('title_bg')) {
        const bgImg = this.add.image(cx, cy, 'title_bg');
        const imgW = bgImg.width || 1376;
        const imgH = bgImg.height || 768;

        if (portrait) {
          const scale = Math.max(vw / imgW, (vh * 0.55) / imgH);
          const dispW = imgW * scale;
          const dispH = imgH * scale;
          const desiredX = cx + (0.5 - 0.36) * dispW;
          const minX = vw - dispW * 0.5;
          const maxX = dispW * 0.5;
          const clampedX = Phaser.Math.Clamp(desiredX, minX, maxX);
          bgImg.setScale(scale).setPosition(clampedX, dispH * 0.5);
          children.push(bgImg);

          const fadeH = Math.round(vh * 0.14);
          const fadeTop = dispH - fadeH;
          const fadeGfx = this.add.graphics();
          const steps = 12;
          for (let i = 0; i < steps; i++) {
            const frac = (i + 1) / steps;
            const y0 = fadeTop + (i / steps) * fadeH;
            fadeGfx.fillStyle(0x08181e, frac * frac);
            fadeGfx.fillRect(0, y0, vw, Math.ceil(fadeH / steps) + 1);
          }
          children.push(fadeGfx);
        } else {
          const scale = Math.max(vw / imgW, vh / imgH);
          bgImg.setScale(scale).setPosition(cx, cy);
          children.push(bgImg);
        }
      }

      if (portrait) {
        const panelW = Math.min(vw - 36, 360);
        const panelH = Math.min(vh * 0.45, 340);
        const panelLeft = (vw - panelW) * 0.5;
        const panelTop = vh - panelH - 30;
        const panelCx = vw * 0.5;

        const panel = this.add.graphics();
        panel.fillStyle(0xeef8f6, 0.34);
        panel.fillRoundedRect(panelLeft, panelTop, panelW, panelH, 20);
        panel.lineStyle(1.5, 0xffffff, 0.45);
        panel.strokeRoundedRect(panelLeft, panelTop, panelW, panelH, 20);
        children.push(panel);

        const btnW = Math.min(panelW - 44, 240);
        const btnH = Math.min(Math.round(btnW * (160 / 431)), Math.floor((panelH - 54) / 4));
        const adjW = Math.round(btnH * (431 / 160));
        const gap = Math.max(8, Math.floor((panelH - 24 - btnH * 4) / 3.4));
        const startY = panelTop + 16 + btnH * 0.5;

        const settingsBtn = this.makeGlossyMenuButton('btn_menu_settings', adjW, btnH, t.menuSettings, () => {
          gameBus.emit('ui:open-settings');
        });
        settingsBtn.setPosition(panelCx, startY);

        const storiesBtn = this.makeGlossyMenuButton('btn_menu_shop', adjW, btnH, t.menuStories, () => {
          this.playUiClickOnly();
        });
        storiesBtn.setPosition(panelCx, startY + (btnH + gap));

        const charBtn = this.makeGlossyMenuButton('btn_menu_map', adjW, btnH, t.menuCharacter, () => {
          this.playUiClickOnly();
        });
        charBtn.setPosition(panelCx, startY + 2 * (btnH + gap));

        const playBtn = this.makeGlossyMenuButton('btn_menu_play', adjW, btnH, t.menuPlay, () => {
          gameBus.emit('ui:open-selector');
        });
        playBtn.setPosition(panelCx, panelTop + panelH - 16 - btnH * 0.5);

        children.push(settingsBtn, storiesBtn, charBtn, playBtn);
      } else {
        // Landscape layout matching reference image: tall semi-transparent vertical panel on right side
        const panelW = Phaser.Math.Clamp(Math.round(vw * 0.285), 210, 350);
        const rightMargin = Math.max(16, Math.round(vw * 0.058));
        const panelLeft = vw - rightMargin - panelW;
        const panelCx = panelLeft + panelW * 0.5;

        const panel = this.add.graphics();
        panel.fillStyle(0xf2fbfa, 0.36);
        panel.fillRect(panelLeft, 0, panelW, vh);
        panel.lineStyle(1.5, 0xffffff, 0.32);
        panel.lineBetween(panelLeft, 0, panelLeft, vh);
        panel.lineBetween(panelLeft + panelW, 0, panelLeft + panelW, vh);
        children.push(panel);

        const btnW = Math.min(panelW - 36, 286);
        const btnH = Math.min(Math.round(btnW * (160 / 431)), Math.floor(vh * 0.145));
        const adjW = Math.round(btnH * (431 / 160));
        const topPad = Math.max(24, Math.round(vh * 0.075));
        const gap = Math.max(12, Math.min(30, Math.round(vh * 0.036)));

        const settingsBtn = this.makeGlossyMenuButton('btn_menu_settings', adjW, btnH, t.menuSettings, () => {
          gameBus.emit('ui:open-settings');
        });
        settingsBtn.setPosition(panelCx, topPad + btnH * 0.5);

        const storiesBtn = this.makeGlossyMenuButton('btn_menu_shop', adjW, btnH, t.menuStories, () => {
          this.playUiClickOnly();
        });
        storiesBtn.setPosition(panelCx, topPad + btnH * 0.5 + (btnH + gap));

        const charBtn = this.makeGlossyMenuButton('btn_menu_map', adjW, btnH, t.menuCharacter, () => {
          this.playUiClickOnly();
        });
        charBtn.setPosition(panelCx, topPad + btnH * 0.5 + 2 * (btnH + gap));

        const playY = Math.max(
          topPad + btnH * 0.5 + 2 * (btnH + gap) + btnH + 22,
          vh - Math.max(26, Math.round(vh * 0.075)) - btnH * 0.5
        );
        const playBtn = this.makeGlossyMenuButton('btn_menu_play', adjW, btnH, t.menuPlay, () => {
          gameBus.emit('ui:open-selector');
        });
        playBtn.setPosition(panelCx, playY);

        children.push(settingsBtn, storiesBtn, charBtn, playBtn);
      }

      const verFontSize = compact ? 13 : 15;
      const versionLabel = this.add
        .text(compact ? 14 : 20, vh - (compact ? 8 : 14), 'ver 0.25', {
          fontFamily: "'Tovari Sans', sans-serif",
          fontSize: `${verFontSize}px`,
          color: '#eef9f4',
          stroke: '#0b1e24',
          strokeThickness: 4,
          padding: { x: 4, y: 2 },
          shadow: {
            offsetX: 0,
            offsetY: 2,
            color: 'rgba(0, 0, 0, 0.55)',
            blur: 3,
            stroke: true,
            fill: false,
          },
        })
        .setOrigin(0, 1)
        .setAlpha(0.92);
      children.push(versionLabel);

      this.overlayContainer.add(children);
      return;
    }

    if (s.screen === 'settings') {
      const baseBg = this.add.rectangle(cx, cy, vw, vh, 0x082026, 1);
      const children: Phaser.GameObjects.GameObject[] = [baseBg];

      if (this.textures.exists('selector_bg')) {
        const bgImg = this.add.image(cx, cy, 'selector_bg');
        const imgW = bgImg.width || 1920;
        const imgH = bgImg.height || 1080;
        const scale = Math.max(vw / imgW, vh / imgH);
        bgImg.setScale(scale).setPosition(cx, cy);
        children.push(bgImg);
      }

      // Top-right round blue back button (matching Selector style) -> returns to Start Screen
      const backContainer = this.makeRoundBlueBackButton(vw, vh, compact, () => {
        gameBus.emit('ui:back-to-title');
      });
      children.push(backContainer);

      // Centered frosted settings card matching Selector style
      const cardW = Math.min(vw - 32, compact ? 380 : 480);
      const cardH = Math.min(vh - 96, compact ? 350 : 410);
      const cardLeft = cx - cardW * 0.5;
      const cardTop = cy - cardH * 0.5;

      const cardGfx = this.add.graphics();
      cardGfx.fillStyle(0xe8f6f3, 0.82);
      cardGfx.fillRoundedRect(cardLeft, cardTop, cardW, cardH, 28);
      cardGfx.lineStyle(2, 0xffffff, 0.72);
      cardGfx.strokeRoundedRect(cardLeft, cardTop, cardW, cardH, 28);

      const headerH = compact ? 46 : 56;
      const headerW = Math.min(cardW - 44, Math.round(cardW * 0.78));
      cardGfx.fillStyle(0xf5fbfa, 0.94);
      cardGfx.fillRoundedRect(cx - headerW * 0.5, cardTop + 2, headerW, headerH, {
        tl: 0,
        tr: 0,
        bl: 22,
        br: 22,
      });
      children.push(cardGfx);

      const headerFontPx = compact ? 20 : 26;
      const headerTitle = this.add
        .text(cx, cardTop + 2 + headerH * 0.5, t.settingsTitle, {
          fontFamily: "'Tovari Sans', sans-serif",
          fontSize: `${headerFontPx}px`,
          color: '#6b502a',
        })
        .setOrigin(0.5);
      children.push(headerTitle);

      // 3 Action Buttons: Reset, Unlock All Levels, Language
      const bodyTop = cardTop + headerH + 22;
      const bodyH = cardTop + cardH - 22 - bodyTop;
      const btnMaxW = Math.min(cardW - 56, 320);
      const btnH = Math.min(Math.round(btnMaxW * (160 / 431)), Math.floor((bodyH - 28) / 3));
      const adjW = Math.min(btnMaxW, Math.round(btnH * (431 / 160)) + 36);
      const gap = Math.max(12, Math.floor((bodyH - btnH * 3) / 2.6));
      const totalStackH = btnH * 3 + gap * 2;
      const firstY = bodyTop + (bodyH - totalStackH) * 0.5 + btnH * 0.5;

      const resetBtn = this.makeGlossyMenuButton('btn_menu_settings', adjW, btnH, t.settingsReset, () => {
        gameBus.emit('ui:reset-progress');
      });
      resetBtn.setPosition(cx, firstY);

      const unlockBtn = this.makeGlossyMenuButton('btn_menu_play', adjW, btnH, t.settingsUnlockAll, () => {
        gameBus.emit('ui:unlock-all-levels');
      });
      unlockBtn.setPosition(cx, firstY + btnH + gap);

      const langBtn = this.makeGlossyMenuButton('btn_menu_map', adjW, btnH, t.settingsLanguageBtn, () => {
        gameBus.emit('ui:toggle-language');
      });
      langBtn.setPosition(cx, firstY + 2 * (btnH + gap));

      children.push(resetBtn, unlockBtn, langBtn);

      this.overlayContainer.add(children);
      return;
    }

    if (s.screen === 'selector') {
      const portrait = vw < vh * 0.92;
      const baseBg = this.add.rectangle(cx, cy, vw, vh, 0x082026, 1);
      const children: Phaser.GameObjects.GameObject[] = [baseBg];

      if (this.textures.exists('selector_bg')) {
        const bgImg = this.add.image(cx, cy, 'selector_bg');
        const imgW = bgImg.width || 1920;
        const imgH = bgImg.height || 1080;
        const scale = Math.max(vw / imgW, vh / imgH);
        bgImg.setScale(scale).setPosition(cx, cy);
        children.push(bgImg);
      }

      // Guardian character standing on the grass on the right side
      if (this.textures.exists('selector_guardian')) {
        const guardImg = this.add.image(0, 0, 'selector_guardian').setOrigin(0.5, 1);
        const gH = guardImg.height || 649;
        const targetH = portrait
          ? Math.min(vh * 0.22, vw * 0.34)
          : Math.min(vh * 0.48, vw * 0.29);
        const gScale = targetH / gH;
        const guardX = portrait ? vw * 0.80 : vw * 0.77;
        const guardY = portrait ? vh - 12 : vh * 0.895;
        guardImg.setScale(gScale).setPosition(guardX, guardY);
        this.tweens.add({
          targets: guardImg,
          scaleY: gScale * 1.022,
          scaleX: gScale * 0.988,
          duration: 1400,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
        children.push(guardImg);
      }

      // Top-right round blue back button (btn_exit2) -> returns to Start Screen
      const backMargin = compact ? 12 : 20;
      const backSize = compact ? 50 : Math.min(76, Math.round(Math.min(vw, vh) * 0.105));
      const backContainer = this.makeRoundBlueBackButton(vw, vh, compact, () => {
        gameBus.emit('ui:back-to-title');
      });
      children.push(backContainer);

      // Left/center semi-transparent rounded card with episode header + 3x3 level grid
      const cardW = portrait
        ? Math.min(vw - 28, 430)
        : Math.min(Math.round(vw * 0.45), Math.round(vh * 0.78), 520);
      const cardH = portrait
        ? Math.min(Math.round(vh * 0.61), 460)
        : Math.min(Math.round(vh * 0.80), 535);
      const cardCx = portrait
        ? vw * 0.5
        : Math.max(cardW * 0.5 + 22, Math.round(vw * 0.355));
      const cardCy = portrait
        ? Math.max(cardH * 0.5 + backMargin + backSize + 8, vh * 0.43)
        : vh * 0.5;
      const cardLeft = cardCx - cardW * 0.5;
      const cardTop = cardCy - cardH * 0.5;

      const cardGfx = this.add.graphics();
      cardGfx.fillStyle(0xe8f6f3, 0.78);
      cardGfx.fillRoundedRect(cardLeft, cardTop, cardW, cardH, 28);
      cardGfx.lineStyle(2, 0xffffff, 0.65);
      cardGfx.strokeRoundedRect(cardLeft, cardTop, cardW, cardH, 28);

      const headerH = compact ? 42 : 52;
      const headerW = Math.min(cardW - 40, Math.round(cardW * 0.82));
      cardGfx.fillStyle(0xf5fbfa, 0.92);
      cardGfx.fillRoundedRect(cardCx - headerW * 0.5, cardTop + 2, headerW, headerH, {
        tl: 0,
        tr: 0,
        bl: 22,
        br: 22,
      });
      children.push(cardGfx);

      const headerFontPx = compact ? 17 : Math.min(25, Math.max(17, Math.round(cardW * 0.048)));
      const headerTitle = this.add
        .text(cardCx, cardTop + 2 + headerH * 0.5, t.episodeHeader, {
          fontFamily: "'Tovari Sans', sans-serif",
          fontSize: `${headerFontPx}px`,
          color: '#6b502a',
        })
        .setOrigin(0.5);
      children.push(headerTitle);

      // 3x3 Grid for 9 levels
      const gridTop = cardTop + headerH + 14;
      const gridBottom = cardTop + cardH - 16;
      const availW = cardW - 44;
      const availH = gridBottom - gridTop;
      const gapX = compact ? 10 : 18;
      const gapY = compact ? 10 : 14;
      const maxTileW = (availW - gapX * 2) / 3;
      const maxTileH = (availH - gapY * 2) / 3;
      const tileH = Math.floor(Math.min(maxTileH, maxTileW / (212 / 192)));
      const tileW = Math.round(tileH * (212 / 192));

      const totalGridW = tileW * 3 + gapX * 2;
      const totalGridH = tileH * 3 + gapY * 2;
      const startX = cardCx - totalGridW * 0.5 + tileW * 0.5;
      const startY = gridTop + (availH - totalGridH) * 0.5 + tileH * 0.5;

      for (let idx = 0; idx < LEVELS.length; idx++) {
        const levelNum = idx + 1;
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const tx = startX + col * (tileW + gapX);
        const ty = startY + row * (tileH + gapY);

        const isUnlocked = levelNum <= s.unlockedLevel;
        const isCompleted = s.completedLevels.includes(levelNum);
        const starsEarned = s.levelStars[String(levelNum)] ?? 0;

        const tile = this.add.container(tx, ty);
        if (!isUnlocked) {
          const bg = this.add.image(0, 0, 'lvl_button_03').setDisplaySize(tileW, tileH);
          const lockH = Math.round(tileH * 0.46);
          const lockW = Math.round(lockH * (84 / 110));
          const lockIcon = this.add.image(0, 0, 'lvl_button_lock').setDisplaySize(lockW, lockH);
          tile.add([bg, lockIcon]);
        } else {
          const texKey = isCompleted && starsEarned >= 3 ? 'lvl_button_01' : 'lvl_button_02';
          const bg = this.add.image(0, 0, texKey).setDisplaySize(tileW, tileH);
          const numFontPx = Math.max(20, Math.round(tileH * 0.38));
          const numText = this.add
            .text(0, -tileH * 0.14, `${levelNum}`, {
              fontFamily: "'Tovari Sans', sans-serif",
              fontSize: `${numFontPx}px`,
              color: '#5c4119',
            })
            .setOrigin(0.5);

          tile.add([bg, numText]);

          // 3 stars row in lower portion of unlocked level tile
          const starSize = Math.max(12, Math.round(tileH * 0.23));
          const starGap = Math.round(starSize * 1.06);
          const starY = tileH * 0.24;
          for (let st = 0; st < 3; st++) {
            const starTex = st < starsEarned ? 'ui_star_filled' : 'ui_star_empty';
            const starImg = this.add
              .image((st - 1) * starGap, starY, starTex)
              .setDisplaySize(starSize, starSize);
            tile.add(starImg);
          }

          tile.setSize(tileW, tileH);
          tile.setInteractive({ useHandCursor: true });
          tile.on('pointerover', () => {
            this.tweens.killTweensOf(tile);
            this.tweens.add({ targets: tile, scaleX: 1.06, scaleY: 1.06, duration: 85, ease: 'Quad.easeOut' });
          });
          tile.on('pointerout', () => {
            this.tweens.killTweensOf(tile);
            this.tweens.add({ targets: tile, scaleX: 1, scaleY: 1, duration: 85, ease: 'Quad.easeOut' });
          });
          tile.on('pointerdown', () => {
            tile.setScale(0.94);
            gameBus.emit('ui:select-level', idx);
          });
        }
        children.push(tile);
      }

      this.overlayContainer.add(children);
      return;
    }

    // Modals: paused, level_clear, gameover, victory
    const dim = this.add.rectangle(cx, cy, vw, vh, 0x101d15, 0.56).setInteractive();
    const cardW = Math.min(vw - 28, 490);
    const cardH = Math.min(vh - 20, compact ? 290 : 330);
    const cardTop = cy - cardH * 0.5;

    const card = this.add.graphics();
    card.fillStyle(0x1d3024, 0.95);
    card.fillRoundedRect(cx - cardW * 0.5, cardTop, cardW, cardH, 14);
    card.lineStyle(3, 0xf2cf7e, 1);
    card.strokeRoundedRect(cx - cardW * 0.5, cardTop, cardW, cardH, 14);

    let headingText = t.modalPausedTitle;
    let headingColor = '#ffe885';
    let bodyText = t.modalPausedBody;
    let btnLabel = t.modalPausedBtn;
    let btnAction = () => gameBus.emit('ui:resume');

    if (s.screen === 'level_clear') {
      headingText = t.modalClearTitle;
      headingColor = '#a8ffbe';
      bodyText = t.modalClearBody(s.levelBonus ?? 500, s.score, s.starsCollected, s.starsTotal);
      btnLabel = t.modalClearBtn;
      btnAction = () => gameBus.emit('ui:next-level');
    } else if (s.screen === 'gameover') {
      headingText = t.modalGameOverTitle;
      headingColor = '#ff9e9e';
      bodyText = t.modalGameOverBody(s.levelIndex + 1, s.score, s.highScore);
      btnLabel = t.modalGameOverBtn;
      btnAction = () => gameBus.emit('ui:restart-game');
    } else if (s.screen === 'victory') {
      headingText = t.modalVictoryTitle;
      headingColor = '#ffe885';
      bodyText = t.modalVictoryBody(s.levelCount, s.score, s.starsCollected, s.starsTotal, s.highScore);
      btnLabel = t.modalVictoryBtn;
      btnAction = () => gameBus.emit('ui:restart-game');
    }

    const heading = this.add
      .text(cx, cardTop + (compact ? 36 : 44), headingText, {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: compact ? '22px' : '28px',
        color: headingColor,
        stroke: '#24160e',
        strokeThickness: 5,
        padding: { x: 4, y: 4 },
        align: 'center',
      })
      .setOrigin(0.5);

    const body = this.add
      .text(cx, cardTop + (compact ? 104 : 120), bodyText, {
        fontFamily: "'Tovari Sans', sans-serif",
        fontSize: compact ? '16px' : '19px',
        color: '#ebfff0',
        align: 'center',
        lineSpacing: 6,
        wordWrap: { width: cardW - 40 },
      })
      .setOrigin(0.5);

    const actionBtn = this.makePillButton(
      compact ? 210 : 236,
      compact ? 40 : 44,
      btnLabel,
      btnAction,
      0x3b7d4f,
      0xffdf78
    );
    actionBtn.setPosition(cx, cardTop + cardH - (compact ? 92 : 104));

    const toSelectorBtn = this.makePillButton(
      compact ? 210 : 236,
      compact ? 36 : 38,
      t.modalToLevelsBtn,
      () => gameBus.emit('ui:exit-to-selector'),
      0x5a3e2e,
      0xe8c47c
    );
    toSelectorBtn.setPosition(cx, cardTop + cardH - (compact ? 44 : 50));

    this.overlayContainer.add([dim, card, heading, body, actionBtn, toSelectorBtn]);
  }
}
