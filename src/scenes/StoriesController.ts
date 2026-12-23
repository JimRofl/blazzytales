import Phaser from 'phaser';
import { getTranslations } from '../i18n';
import type { HudState } from '../types';

export const STORY_ORB_THRESHOLDS = [10, 25, 50, 75, 100] as const;

interface OrbNode {
  index: number;
  threshold: number;
  unlocked: boolean;
  x: number;
  y: number;
  glassCenterY: number;
  baseScale: number;
  container: Phaser.GameObjects.Container;
  aura?: Phaser.GameObjects.Image;
  playBtn?: Phaser.GameObjects.Graphics;
  sparkles: Array<{
    img: Phaser.GameObjects.Image;
    angle: number;
    radius: number;
    speed: number;
    phase: number;
    baseScale: number;
  }>;
}

interface CandleGlow {
  img: Phaser.GameObjects.Image;
  baseAlpha: number;
  baseScale: number;
  phase: number;
  speed: number;
}

type SequencePhase = 'idle' | 'zoom_in' | 'cutscene_fade_in' | 'cutscene' | 'cutscene_fade_out' | 'zoom_out';

interface CutsceneRefs {
  root: Phaser.GameObjects.Container;
  stage: Phaser.GameObjects.Container;
  stageW: number;
  stageH: number;
  baseStageScale: number;
  baseStageX: number;
  baseStageY: number;
  // Beat 1: Close-up
  closeupLayer: Phaser.GameObjects.Container;
  closeupBg: Phaser.GameObjects.Image;
  closeupLines: Phaser.GameObjects.Graphics;
  closeupHero: Phaser.GameObjects.Image;
  closeupGlint: Phaser.GameObjects.Image;
  // Beat 2-5: Platformer stage
  worldLayer: Phaser.GameObjects.Container;
  worldBg: Phaser.GameObjects.Image;
  worldMid: Phaser.GameObjects.Container;
  worldFg: Phaser.GameObjects.Container;
  heroSprite: Phaser.GameObjects.Sprite;
  heroHurtImg: Phaser.GameObjects.Image;
  movingPlatform: Phaser.GameObjects.Image;
  hedgehog: Phaser.GameObjects.Sprite;
  bushBack: Phaser.GameObjects.Image;
  bushFront: Phaser.GameObjects.Image;
  impactFlash: Phaser.GameObjects.Graphics;
  impactBurst: Phaser.GameObjects.Container;
  bulletVignette: Phaser.GameObjects.Graphics;
  motes: Array<{
    img: Phaser.GameObjects.Image;
    baseX: number;
    baseY: number;
    speedX: number;
    speedY: number;
    phase: number;
    depthFactor: number;
  }>;
  dustPuffs: Array<{
    img: Phaser.GameObjects.Image;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
  }>;
  letterboxTop: Phaser.GameObjects.Rectangle;
  letterboxBot: Phaser.GameObjects.Rectangle;
  // One-shot trigger flags
  jumpedSfx: boolean;
  hitSfx: boolean;
  bushRustled: boolean;
  lastDustTime: number;
  shakeTimer: number;
}

export interface StoriesControllerCallbacks {
  makeBackButton: (vw: number, vh: number, compact: boolean, onClick: () => void) => Phaser.GameObjects.Container;
  playSfx: (key: string, volume?: number) => void;
  showToast: (message: string, color?: string) => void;
  onBackToTitle: () => void;
}

export class StoriesController {
  private scene: Phaser.Scene;
  private parent: Phaser.GameObjects.Container;
  private callbacks: StoriesControllerCallbacks;

  private root?: Phaser.GameObjects.Container;
  private storiesWorld?: Phaser.GameObjects.Container;
  private backBtn?: Phaser.GameObjects.Container;
  private fadeCurtain?: Phaser.GameObjects.Rectangle;
  private cutsceneRefs?: CutsceneRefs;

  private orbs: OrbNode[] = [];
  private candleGlows: CandleGlow[] = [];

  private vw = 1280;
  private vh = 720;
  private animElapsed = 0;

  private phase: SequencePhase = 'idle';
  private phaseElapsed = 0;
  private activeOrbIndex = -1;
  private activeOrbX = 640;
  private activeOrbY = 360;
  private cutsceneElapsed = 0;
  private readonly cutsceneDuration = 10.0;

  private escKeyHandler?: () => void;

  constructor(
    scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    callbacks: StoriesControllerCallbacks
  ) {
    this.scene = scene;
    this.parent = parent;
    this.callbacks = callbacks;
  }

  public isPlayingCutscene(): boolean {
    return this.phase !== 'idle';
  }

  public getPhase(): SequencePhase {
    return this.phase;
  }

  public getCutsceneElapsed(): number {
    return Number(this.cutsceneElapsed.toFixed(2));
  }

  public destroy(): void {
    if (this.escKeyHandler && this.scene.input.keyboard) {
      this.scene.input.keyboard.off('keydown-ESC', this.escKeyHandler);
      this.escKeyHandler = undefined;
    }
    this.orbs = [];
    this.candleGlows = [];
    this.cutsceneRefs = undefined;
    this.storiesWorld = undefined;
    this.backBtn = undefined;
    this.fadeCurtain = undefined;
    if (this.root?.active) {
      this.root.destroy(true);
    }
    this.root = undefined;
    this.phase = 'idle';
    this.phaseElapsed = 0;
    this.cutsceneElapsed = 0;
    this.activeOrbIndex = -1;
  }

  public render(hudState: HudState, vw: number, vh: number): void {
    const prevPhase = this.phase;
    const prevCutsceneElapsed = this.cutsceneElapsed;
    const prevOrbIdx = this.activeOrbIndex;

    this.destroy();

    this.vw = vw;
    this.vh = vh;
    this.animElapsed = 0;

    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const compact = vw < 640 || vh < 480;
    const portrait = vw < vh * 0.92;
    const t = getTranslations(hudState.language);
    const totalStars = hudState.totalCollectedStars ?? 0;
    const allUnlockedCheat = Boolean(hudState.orbsUnlockedCheat);

    this.root = this.scene.add.container(0, 0);
    this.parent.add(this.root);

    // Base dark backdrop behind zoomed world
    const baseBackdrop = this.scene.add.rectangle(cx, cy, vw, vh, 0x0b0812, 1);
    this.root.add(baseBackdrop);

    // Zoomable world container holding the room, table, header, and 5 orbs
    const world = this.scene.add.container(0, 0);
    this.storiesWorld = world;
    this.root.add(world);

    // 1. Cozy candlelit study background
    if (this.scene.textures.exists('stories_bg')) {
      const bgImg = this.scene.add.image(cx, cy * 0.9, 'stories_bg');
      const imgW = bgImg.width || 1024;
      const imgH = bgImg.height || 1024;
      const bgScale = Math.max(vw / imgW, vh / imgH) * 1.04;
      bgImg.setScale(bgScale);
      world.add(bgImg);

      // Subtle warm flickering glows on the wall candles
      if (this.scene.textures.exists('checkpoint_glow')) {
        const dispW = imgW * bgScale;
        const dispH = imgH * bgScale;
        const bgCenterY = cy * 0.9;
        const candleSpots = [
          { nx: 0.22, ny: 0.26, r: 95, alpha: 0.42 },
          { nx: 0.48, ny: 0.44, r: 85, alpha: 0.36 },
          { nx: 0.77, ny: 0.21, r: 78, alpha: 0.38 },
          { nx: 0.73, ny: 0.38, r: 92, alpha: 0.42 },
        ];
        candleSpots.forEach((spot, i) => {
          const gx = cx + (spot.nx - 0.5) * dispW;
          const gy = bgCenterY + (spot.ny - 0.5) * dispH;
          const baseScale = (spot.r * bgScale) / 140;
          const glow = this.scene.add
            .image(gx, gy, 'checkpoint_glow')
            .setTint(0xffcf6e)
            .setAlpha(spot.alpha)
            .setScale(baseScale)
            .setBlendMode(Phaser.BlendModes.ADD);
          world.add(glow);
          this.candleGlows.push({
            img: glow,
            baseAlpha: spot.alpha,
            baseScale,
            phase: i * 1.6,
            speed: 2.8 + i * 0.55,
          });
        });
      }
    }

    // 2. Foreground carved oak wooden table spanning lower half of the room
    if (this.scene.textures.exists('stories_table')) {
      const tableImg = this.scene.add.image(cx, vh + Math.round(vh * 0.04), 'stories_table').setOrigin(0.5, 1);
      const tW = tableImg.width || 2048;
      const tH = tableImg.height || 1024;
      const targetTableH = portrait ? vh * 0.62 : vh * 0.56;
      const scaleW = (vw * 1.08) / tW;
      const scaleH = targetTableH / tH;
      const tableScale = Math.max(scaleW, scaleH);
      tableImg.setScale(tableScale);
      world.add(tableImg);
    } else {
      const fallbackTable = this.scene.add.graphics();
      fallbackTable.fillStyle(0x5c361e, 1);
      fallbackTable.fillRect(0, vh * 0.54, vw, vh * 0.46);
      world.add(fallbackTable);
    }

    // 3. Top-center Golden Ribbon Banner ("Stories" / "Истории") + Total Stars Counter below it
    const bannerY = compact ? 38 : Math.max(46, Math.round(vh * 0.082));
    const bannerW = compact ? Math.min(vw - 130, 220) : Math.min(320, Math.round(vw * 0.28));
    const bannerH = compact ? 42 : 54;
    const bannerContainer = this.buildTitleBanner(cx, bannerY, bannerW, bannerH, t.storiesTitle);
    world.add(bannerContainer);

    // Total Stars Counter directly under the banner
    const starRowY = bannerY + bannerH * 0.5 + (compact ? 22 : 28);
    const starCounter = this.buildTotalStarCounter(cx, starRowY, totalStars, compact);
    world.add(starCounter);

    // 4. Five Magic Crystal Orbs arranged on the wooden tabletop
    const orbSpecs = portrait
      ? [
          { nx: 0.20, ny: 0.47, depthScale: 0.92 },
          { nx: 0.50, ny: 0.45, depthScale: 0.90 },
          { nx: 0.80, ny: 0.47, depthScale: 0.92 },
          { nx: 0.33, ny: 0.72, depthScale: 1.02 },
          { nx: 0.67, ny: 0.72, depthScale: 1.02 },
        ]
      : [
          { nx: 0.145, ny: 0.47, depthScale: 1.00 },
          { nx: 0.325, ny: 0.54, depthScale: 1.06 },
          { nx: 0.505, ny: 0.43, depthScale: 0.92 },
          { nx: 0.685, ny: 0.52, depthScale: 1.00 },
          { nx: 0.855, ny: 0.44, depthScale: 0.93 },
        ];

    const baseOrbH = portrait
      ? Math.min(vh * 0.21, vw * 0.32, 168)
      : Math.min(vh * 0.33, vw * 0.165, 224);

    const indexedSpecs = orbSpecs.map((spec, idx) => ({ spec, idx }));
    // Sort back-to-front by Y so lower (closer) orbs render cleanly in front
    indexedSpecs.sort((a, b) => a.spec.ny - b.spec.ny);

    for (const { spec, idx } of indexedSpecs) {
      const threshold = STORY_ORB_THRESHOLDS[idx];
      const unlocked = allUnlockedCheat || totalStars >= threshold;
      const orbX = Math.round(vw * spec.nx);
      const orbY = Math.round(vh * spec.ny);
      const orbH = Math.round(baseOrbH * spec.depthScale);
      const node = this.createOrbNode(
        idx,
        threshold,
        unlocked,
        totalStars,
        allUnlockedCheat,
        orbX,
        orbY,
        orbH,
        compact
      );
      world.add(node.container);
      this.orbs.push(node);
    }

    // 5. Top-right circular blue Back button (matching Settings/Selector)
    this.backBtn = this.callbacks.makeBackButton(vw, vh, compact, () => {
      if (this.phase !== 'idle') return;
      this.callbacks.onBackToTitle();
    });
    this.root.add(this.backBtn);

    // 6. Full-screen Cutscene Container (hidden until Play is clicked)
    const cutsceneRoot = this.scene.add.container(0, 0).setVisible(false);
    this.root.add(cutsceneRoot);
    this.cutsceneRefs = this.buildCutsceneStage(cutsceneRoot, vw, vh);

    // 7. Full-screen black fade curtain on top of everything
    this.fadeCurtain = this.scene.add
      .rectangle(cx, cy, vw + 4, vh + 4, 0x000000, 0)
      .setOrigin(0.5);
    this.root.add(this.fadeCurtain);

    // Escape key lets player gracefully finish an active cutscene early
    if (this.scene.input.keyboard) {
      this.escKeyHandler = () => {
        if (this.phase === 'cutscene') {
          this.phase = 'cutscene_fade_out';
          this.phaseElapsed = 0;
        }
      };
      this.scene.input.keyboard.on('keydown-ESC', this.escKeyHandler);
    }

    // If resized mid-cutscene, restore active phase seamlessly
    if (prevPhase !== 'idle') {
      this.phase = prevPhase;
      this.cutsceneElapsed = prevCutsceneElapsed;
      this.activeOrbIndex = prevOrbIdx;
      const matched = this.orbs.find((o) => o.index === prevOrbIdx);
      if (matched) {
        this.activeOrbX = matched.x;
        this.activeOrbY = matched.glassCenterY;
      }
      if (this.backBtn) this.backBtn.setVisible(false);
      if (prevPhase === 'cutscene' || prevPhase === 'cutscene_fade_in' || prevPhase === 'cutscene_fade_out') {
        this.cutsceneRefs.root.setVisible(true);
        this.applyCutsceneFrame(this.cutsceneElapsed);
      }
    }
  }

  private buildTitleBanner(
    cx: number,
    cy: number,
    w: number,
    h: number,
    title: string
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(cx, cy);
    const gfx = this.scene.add.graphics();
    const halfW = w * 0.5;
    const halfH = h * 0.5;
    const tailW = Math.round(h * 0.62);

    // Drop shadow
    gfx.fillStyle(0x140a05, 0.45);
    gfx.fillRoundedRect(-halfW - 4, -halfH + 5, w + 8, h, 14);

    // Left swallowtail ribbon end
    const leftTail = [
      new Phaser.Math.Vector2(-halfW + 6, -halfH + 6),
      new Phaser.Math.Vector2(-halfW - tailW, -halfH + 2),
      new Phaser.Math.Vector2(-halfW - tailW * 0.62, 2),
      new Phaser.Math.Vector2(-halfW - tailW, halfH + 8),
      new Phaser.Math.Vector2(-halfW + 6, halfH + 4),
    ];
    gfx.fillStyle(0x8e4710, 1);
    gfx.fillPoints(leftTail, true);
    gfx.lineStyle(2.5, 0x4b2106, 1);
    gfx.strokePoints(leftTail, true);

    // Right swallowtail ribbon end
    const rightTail = [
      new Phaser.Math.Vector2(halfW - 6, -halfH + 6),
      new Phaser.Math.Vector2(halfW + tailW, -halfH + 2),
      new Phaser.Math.Vector2(halfW + tailW * 0.62, 2),
      new Phaser.Math.Vector2(halfW + tailW, halfH + 8),
      new Phaser.Math.Vector2(halfW - 6, halfH + 4),
    ];
    gfx.fillStyle(0x8e4710, 1);
    gfx.fillPoints(rightTail, true);
    gfx.lineStyle(2.5, 0x4b2106, 1);
    gfx.strokePoints(rightTail, true);

    // Main golden-amber ribbon body
    gfx.fillStyle(0xc96e14, 1);
    gfx.fillRoundedRect(-halfW, -halfH, w, h, 14);
    gfx.fillStyle(0xeda02b, 1);
    gfx.fillRoundedRect(-halfW + 4, -halfH + 4, w - 8, h * 0.56, 10);
    gfx.fillStyle(0xffd269, 0.55);
    gfx.fillRoundedRect(-halfW + 10, -halfH + 6, w - 20, h * 0.24, 6);
    gfx.lineStyle(3, 0x5c2907, 1);
    gfx.strokeRoundedRect(-halfW, -halfH, w, h, 14);
    gfx.lineStyle(1.5, 0xffe49e, 0.72);
    gfx.strokeRoundedRect(-halfW + 3, -halfH + 3, w - 6, h - 6, 11);

    const fontPx = Math.max(20, Math.round(h * 0.58));
    const txt = this.scene.add
      .text(0, -1, title, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${fontPx}px`,
        color: '#fff9e6',
        stroke: '#592908',
        strokeThickness: 6,
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5);

    const maxTxtW = w - 28;
    if (txt.width > maxTxtW && txt.width > 0) {
      txt.setScale(maxTxtW / txt.width);
    }

    c.add([gfx, txt]);
    return c;
  }

  private buildTotalStarCounter(
    cx: number,
    cy: number,
    totalStars: number,
    compact: boolean
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(cx, cy);
    const starSize = compact ? 28 : 36;
    const fontPx = compact ? 22 : 28;

    const numTxt = this.scene.add
      .text(0, 0, `${totalStars}`, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${fontPx}px`,
        color: '#fff4c7',
        stroke: '#4a2408',
        strokeThickness: 5,
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0, 0.5);

    const gap = compact ? 6 : 8;
    const totalW = starSize + gap + numTxt.width;
    const pillPadX = compact ? 14 : 18;
    const pillH = compact ? 34 : 42;
    const pillW = Math.max(compact ? 84 : 104, totalW + pillPadX * 2);

    const pill = this.scene.add.graphics();
    pill.fillStyle(0x21140d, 0.72);
    pill.fillRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5);
    pill.lineStyle(2, 0xe8b954, 0.85);
    pill.strokeRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5);

    const startX = -totalW * 0.5;
    let starObj: Phaser.GameObjects.GameObject;
    if (this.scene.textures.exists('hud_star')) {
      starObj = this.scene.add
        .image(startX + starSize * 0.5, 0, 'hud_star')
        .setDisplaySize(starSize, starSize);
    } else {
      starObj = this.scene.add
        .text(startX + starSize * 0.5, 0, '★', {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${fontPx}px`,
          color: '#ffd95e',
        })
        .setOrigin(0.5);
    }
    numTxt.setPosition(startX + starSize + gap, 1);

    c.add([pill, starObj, numTxt]);
    return c;
  }

  private createOrbNode(
    index: number,
    threshold: number,
    unlocked: boolean,
    totalStars: number,
    allUnlockedCheat: boolean,
    x: number,
    y: number,
    orbVisualH: number,
    compact: boolean
  ): OrbNode {
    const c = this.scene.add.container(x, y);

    // Note: story_orb_locked/unlocked PNGs are 256x512 POT with opaque body from y=168..508 (h≈340, w≈248)
    const bodyRatio = 340 / 512;
    const texScale = orbVisualH / (512 * bodyRatio);
    const orbW = 248 * texScale;
    const pedestalBottomY = orbVisualH * 0.5;
    // Glass center relative to container (y=168..396 in 512px texture -> center at y=282 -> offset from bottom 508 is 226px)
    const glassOffsetY = pedestalBottomY - 226 * texScale;
    const glassRadius = 104 * texScale;

    // Contact shadow on wooden tabletop
    const shadow = this.scene.add.graphics();
    shadow.fillStyle(0x120905, 0.42);
    shadow.fillEllipse(0, pedestalBottomY - 2, orbW * 0.96, Math.max(14, orbVisualH * 0.13));
    shadow.fillStyle(0x0b0503, 0.56);
    shadow.fillEllipse(0, pedestalBottomY - 2, orbW * 0.68, Math.max(9, orbVisualH * 0.085));
    c.add(shadow);

    // Additive golden aura behind unlocked orb
    let aura: Phaser.GameObjects.Image | undefined;
    if (unlocked && this.scene.textures.exists('checkpoint_glow')) {
      aura = this.scene.add
        .image(0, glassOffsetY, 'checkpoint_glow')
        .setDisplaySize(glassRadius * 3.1, glassRadius * 3.1)
        .setTint(0xffd666)
        .setAlpha(0.55)
        .setBlendMode(Phaser.BlendModes.ADD);
      c.add(aura);
    }

    // Crystal orb + pedestal sprite anchored at bottom-center (y=508/512 ≈ 0.992)
    const texKey = unlocked ? 'story_orb_unlocked' : 'story_orb_locked';
    if (this.scene.textures.exists(texKey)) {
      const orbImg = this.scene.add
        .image(0, pedestalBottomY, texKey)
        .setOrigin(0.5, 0.992)
        .setScale(texScale);
      c.add(orbImg);
    }

    let playBtn: Phaser.GameObjects.Graphics | undefined;
    const sparkles: OrbNode['sparkles'] = [];

    if (unlocked) {
      // Glossy bright green Play triangle inside the crystal sphere
      playBtn = this.scene.add.graphics();
      playBtn.setPosition(0, glassOffsetY);
      this.drawGreenPlayTriangle(playBtn, glassRadius * 0.56, false);
      c.add(playBtn);

      // Bright green checkmark badge resting on the front of the pedestal base
      const checkGfx = this.scene.add.graphics();
      const checkY = pedestalBottomY - 28 * texScale;
      const checkS = Math.max(11, Math.round(glassRadius * 0.30));
      // Dark outline stroke
      checkGfx.lineStyle(Math.max(5, checkS * 0.44), 0x164a1f, 1);
      checkGfx.beginPath();
      checkGfx.moveTo(-checkS * 0.72, checkY - checkS * 0.08);
      checkGfx.lineTo(-checkS * 0.12, checkY + checkS * 0.55);
      checkGfx.lineTo(checkS * 0.88, checkY - checkS * 0.65);
      checkGfx.strokePath();
      // Vibrant lime-green fill stroke
      checkGfx.lineStyle(Math.max(3, checkS * 0.26), 0x62f556, 1);
      checkGfx.beginPath();
      checkGfx.moveTo(-checkS * 0.72, checkY - checkS * 0.08);
      checkGfx.lineTo(-checkS * 0.12, checkY + checkS * 0.55);
      checkGfx.lineTo(checkS * 0.88, checkY - checkS * 0.65);
      checkGfx.strokePath();
      c.add(checkGfx);

      // Orbiting golden sparkles around unlocked orb
      if (this.scene.textures.exists('sparkle_px')) {
        for (let s = 0; s < 4; s++) {
          const spScale = (compact ? 0.45 : 0.62) + (s % 2) * 0.18;
          const sp = this.scene.add
            .image(0, glassOffsetY, 'sparkle_px')
            .setTint(s % 2 === 0 ? 0xfff6b3 : 0xffd24d)
            .setScale(spScale)
            .setAlpha(0.75)
            .setBlendMode(Phaser.BlendModes.ADD);
          c.add(sp);
          sparkles.push({
            img: sp,
            angle: (s / 4) * Math.PI * 2 + index * 0.7,
            radius: glassRadius * (0.95 + (s % 2) * 0.22),
            speed: 0.75 + (s % 3) * 0.25,
            phase: s * 1.4 + index,
            baseScale: spScale,
          });
        }
      }
    } else {
      // Crisp silver padlock icon centered inside the cloudy dark orb
      const lockGfx = this.scene.add.graphics();
      lockGfx.setPosition(0, glassOffsetY);
      this.drawPadlockIcon(lockGfx, glassRadius * 0.48);
      c.add(lockGfx);
    }

    // Star requirement plaque badge right beneath the pedestal
    const badgeY = pedestalBottomY + (compact ? 18 : 22);
    const shownStars = unlocked ? (allUnlockedCheat ? Math.max(totalStars, threshold) : threshold) : totalStars;
    const badgeTextStr = `${Math.min(shownStars, threshold)}/${threshold}`;
    const badge = this.buildOrbStarBadge(0, badgeY, badgeTextStr, unlocked, compact);
    c.add(badge);

    // Interactive hit area covering orb + pedestal
    const hitW = Math.max(orbW * 1.05, 84);
    const hitH = Math.max(orbVisualH * 1.15, 110);
    const hitZone = this.scene.add.rectangle(0, 6, hitW, hitH, 0x000000, 0);
    c.add(hitZone);
    c.setSize(hitW, hitH);
    c.setInteractive({ useHandCursor: true });

    const node: OrbNode = {
      index,
      threshold,
      unlocked,
      x,
      y,
      glassCenterY: y + glassOffsetY,
      baseScale: 1,
      container: c,
      aura,
      playBtn,
      sparkles,
    };

    let orbPressed = false;
    c.on('pointerover', () => {
      if (this.phase !== 'idle' || orbPressed) return;
      if (unlocked) {
        this.scene.tweens.killTweensOf(c);
        this.scene.tweens.add({ targets: c, scaleX: 1.06, scaleY: 1.06, duration: 110, ease: 'Quad.easeOut' });
        if (playBtn) {
          playBtn.clear();
          this.drawGreenPlayTriangle(playBtn, glassRadius * 0.62, true);
        }
      }
    });

    c.on('pointerout', () => {
      orbPressed = false;
      if (this.phase !== 'idle') return;
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 120, ease: 'Quad.easeOut' });
      if (unlocked && playBtn) {
        playBtn.clear();
        this.drawGreenPlayTriangle(playBtn, glassRadius * 0.56, false);
      }
    });

    c.on('pointerdown', () => {
      if (this.phase !== 'idle') return;
      orbPressed = true;
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 0.91, scaleY: 0.91, duration: 55, ease: 'Quad.easeOut' });
    });

    c.on('pointerup', () => {
      if (!orbPressed || this.phase !== 'idle') return;
      orbPressed = false;
      this.scene.tweens.killTweensOf(c);
      this.scene.tweens.add({ targets: c, scaleX: 1, scaleY: 1, duration: 85, ease: 'Back.easeOut' });
      if (unlocked) {
        this.scene.time.delayedCall(75, () => {
          if (this.phase === 'idle') {
            this.startOrbCutscene(node);
          }
        });
      } else {
        this.triggerLockedShake(node);
      }
    });

    return node;
  }

  private drawGreenPlayTriangle(gfx: Phaser.GameObjects.Graphics, r: number, hovered: boolean): void {
    const pts = [
      new Phaser.Math.Vector2(-r * 0.56, -r * 0.78),
      new Phaser.Math.Vector2(r * 0.88, 0),
      new Phaser.Math.Vector2(-r * 0.56, r * 0.78),
    ];
    // Soft glowing outer halo
    gfx.fillStyle(hovered ? 0x9bffa6 : 0x52f268, hovered ? 0.45 : 0.28);
    gfx.fillTriangle(
      pts[0].x - 5,
      pts[0].y - 5,
      pts[1].x + 7,
      pts[1].y,
      pts[2].x - 5,
      pts[2].y + 5
    );
    // Main vibrant emerald-lime triangle
    gfx.fillStyle(hovered ? 0x6dff7e : 0x45e862, 0.94);
    gfx.fillTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, pts[2].x, pts[2].y);
    // Glossy inner upper highlight
    gfx.fillStyle(0xcaffcc, 0.55);
    gfx.fillTriangle(
      pts[0].x + r * 0.14,
      pts[0].y + r * 0.22,
      pts[1].x - r * 0.22,
      -r * 0.05,
      pts[0].x + r * 0.14,
      r * 0.08
    );
    // Crisp glowing border
    gfx.lineStyle(Math.max(2.5, r * 0.09), 0xe6ffe8, 0.95);
    gfx.strokePoints(pts, true);
  }

  private drawPadlockIcon(gfx: Phaser.GameObjects.Graphics, r: number): void {
    const bodyW = r * 1.18;
    const bodyH = r * 0.96;
    const bodyY = r * 0.06;
    const shackleR = bodyW * 0.31;

    // Shackle dark outline + silver arc
    gfx.lineStyle(Math.max(5, r * 0.26), 0x222b38, 0.92);
    gfx.beginPath();
    gfx.arc(0, bodyY - 2, shackleR, Math.PI, 0, false);
    gfx.strokePath();

    gfx.lineStyle(Math.max(3, r * 0.15), 0xdce6f2, 0.96);
    gfx.beginPath();
    gfx.arc(0, bodyY - 2, shackleR, Math.PI, 0, false);
    gfx.strokePath();

    // Lock body
    gfx.fillStyle(0x222b38, 0.92);
    gfx.fillRoundedRect(-bodyW * 0.5 - 2, bodyY - 2, bodyW + 4, bodyH + 4, r * 0.22);
    gfx.fillStyle(0xc9d6e5, 0.96);
    gfx.fillRoundedRect(-bodyW * 0.5, bodyY, bodyW, bodyH, r * 0.18);
    // Top specular strip
    gfx.fillStyle(0xf2f7fc, 0.72);
    gfx.fillRoundedRect(-bodyW * 0.44, bodyY + 3, bodyW * 0.88, bodyH * 0.34, r * 0.12);

    // Keyhole
    const khY = bodyY + bodyH * 0.44;
    gfx.fillStyle(0x2c3645, 0.95);
    gfx.fillCircle(0, khY, Math.max(3, r * 0.13));
    gfx.fillTriangle(
      -r * 0.08,
      khY + r * 0.06,
      r * 0.08,
      khY + r * 0.06,
      0,
      khY + r * 0.34
    );
  }

  private buildOrbStarBadge(
    x: number,
    y: number,
    label: string,
    unlocked: boolean,
    compact: boolean
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(x, y);
    const fontPx = compact ? 14 : 17;
    const starSize = compact ? 16 : 20;

    const txt = this.scene.add
      .text(0, 0, label, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${fontPx}px`,
        color: unlocked ? '#fff7d6' : '#e0d6c8',
        stroke: '#2c1808',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    const gap = 5;
    const contentW = starSize + gap + txt.width;
    const badgeW = Math.max(compact ? 74 : 92, contentW + (compact ? 18 : 24));
    const badgeH = compact ? 24 : 28;

    const bg = this.scene.add.graphics();
    bg.fillStyle(0x140b06, 0.55);
    bg.fillRoundedRect(-badgeW * 0.5, -badgeH * 0.5 + 2, badgeW, badgeH, 8);
    bg.fillStyle(unlocked ? 0x8f561c : 0x3b2c26, 0.94);
    bg.fillRoundedRect(-badgeW * 0.5, -badgeH * 0.5, badgeW, badgeH, 8);
    bg.lineStyle(2, unlocked ? 0xf5cb67 : 0x7a6558, 0.95);
    bg.strokeRoundedRect(-badgeW * 0.5, -badgeH * 0.5, badgeW, badgeH, 8);

    const startX = -contentW * 0.5;
    let starObj: Phaser.GameObjects.GameObject;
    if (this.scene.textures.exists('hud_star')) {
      starObj = this.scene.add
        .image(startX + starSize * 0.5, 0, 'hud_star')
        .setDisplaySize(starSize, starSize);
    } else {
      starObj = this.scene.add
        .text(startX + starSize * 0.5, 0, '★', {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${fontPx}px`,
          color: '#ffd95e',
        })
        .setOrigin(0.5);
    }
    txt.setPosition(startX + starSize + gap, 0);

    c.add([bg, starObj, txt]);
    return c;
  }

  private triggerLockedShake(node: OrbNode): void {
    this.callbacks.playSfx('sfx_click', 0.45);
    const c = node.container;
    this.scene.tweens.killTweensOf(c);
    c.x = node.x;
    this.scene.tweens.add({
      targets: c,
      x: node.x + 8,
      duration: 48,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        c.x = node.x;
      },
    });
    const lang = (this.scene.registry.get('lang') as 'en' | 'ru' | undefined) ?? 'en';
    void lang;
    this.callbacks.showToast(
      getTranslations(this.currentLanguage).storiesLockedToast(node.threshold),
      '#ffd4a3'
    );
  }

  private currentLanguage: 'en' | 'ru' = 'en';

  public setLanguage(lang: 'en' | 'ru'): void {
    this.currentLanguage = lang;
  }

  public playOrbByIndex(index: number): boolean {
    const node = this.orbs.find((o) => o.index === index);
    if (!node || !node.unlocked || this.phase !== 'idle') return false;
    this.startOrbCutscene(node);
    return true;
  }

  private startOrbCutscene(node: OrbNode): void {
    this.callbacks.playSfx('sfx_key', 0.55);
    this.activeOrbIndex = node.index;
    this.activeOrbX = node.x;
    this.activeOrbY = node.glassCenterY;
    this.phase = 'zoom_in';
    this.phaseElapsed = 0;
    this.cutsceneElapsed = 0;

    if (this.backBtn?.active) {
      this.backBtn.setVisible(false);
    }
    if (this.cutsceneRefs) {
      this.resetCutsceneState(this.cutsceneRefs);
    }
  }

  private buildCutsceneStage(
    root: Phaser.GameObjects.Container,
    vw: number,
    vh: number
  ): CutsceneRefs {
    const stageW = 1280;
    const stageH = 720;
    const baseStageScale = Math.max(vw / stageW, vh / stageH);
    const baseStageX = vw * 0.5;
    const baseStageY = vh * 0.5;

    const bgFill = this.scene.add.rectangle(vw * 0.5, vh * 0.5, vw + 4, vh + 4, 0x102820, 1);
    root.add(bgFill);

    // Stage container centered at (0,0) internally -> coords [-640..640, -360..360]
    const stage = this.scene.add.container(baseStageX, baseStageY).setScale(baseStageScale);
    root.add(stage);

    // --- BEAT 1 LAYER: Dramatic Close-up of hero's serious face ---
    const closeupLayer = this.scene.add.container(0, 0);
    const closeupBgKey = this.scene.textures.exists('bg_forest_green') ? 'bg_forest_green' : 'stories_bg';
    const closeupBg = this.scene.add.image(0, 0, closeupBgKey).setOrigin(0.5);
    const cBgScale = Math.max((stageW * 1.25) / (closeupBg.width || 1376), (stageH * 1.25) / (closeupBg.height || 768));
    closeupBg.setScale(cBgScale).setTint(0xe8fff0);
    closeupLayer.add(closeupBg);

    const closeupLines = this.scene.add.graphics();
    closeupLayer.add(closeupLines);

    const seriousKey = this.scene.textures.exists('cutscene_hero_serious')
      ? 'cutscene_hero_serious'
      : 'dragon_boy_idle';
    const closeupHero = this.scene.add.image(0, 40, seriousKey).setOrigin(0.5, 0.68);
    // cutscene_hero_serious is 256x512 POT with head/shoulders in y=247..508 (h≈260)
    const seriousScale = 520 / 260;
    closeupHero.setScale(seriousScale);
    closeupLayer.add(closeupHero);

    const glintKey = this.scene.textures.exists('sparkle_px') ? 'sparkle_px' : 'hud_star';
    const closeupGlint = this.scene.add
      .image(-125, -145, glintKey)
      .setTint(0xfffbe0)
      .setScale(0)
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD);
    closeupLayer.add(closeupGlint);

    stage.add(closeupLayer);

    // --- BEAT 2-5 LAYER: Wide Platformer Action Stage ---
    const worldLayer = this.scene.add.container(0, 0).setVisible(false);

    const worldBg = this.scene.add.image(0, 0, closeupBgKey).setOrigin(0.5);
    const wBgScale = Math.max((stageW * 1.45) / (worldBg.width || 1376), (stageH * 1.45) / (worldBg.height || 768));
    worldBg.setScale(wBgScale);
    worldLayer.add(worldBg);

    const worldMid = this.scene.add.container(0, 0);
    worldLayer.add(worldMid);

    // Build left starting ledge (earth_block tiles)
    // In stage coords: center is (0,0), left edge -640, right edge +640, top -360, bottom +360
    const blockW = 96;
    const blockH = 72;
    const leftLedgeTopY = 120;
    for (let bx = -640; bx <= -170; bx += blockW) {
      const blk = this.scene.add
        .image(bx + blockW * 0.5, leftLedgeTopY + blockH * 0.5, 'earth_block')
        .setDisplaySize(blockW + 4, blockH + 4);
      worldMid.add(blk);
      const under = this.scene.add
        .image(bx + blockW * 0.5, leftLedgeTopY + blockH * 1.5, 'earth_block')
        .setDisplaySize(blockW + 4, blockH + 4)
        .setTint(0xc8bfa8);
      worldMid.add(under);
    }

    // Lower valley earth floor across middle & right (where hedgehog patrols and bushes sit)
    const valleyTopY = 248;
    for (let bx = -160; bx <= 680; bx += blockW) {
      const blk = this.scene.add
        .image(bx + blockW * 0.5, valleyTopY + blockH * 0.5, 'earth_block')
        .setDisplaySize(blockW + 4, blockH + 4);
      worldMid.add(blk);
      const under = this.scene.add
        .image(bx + blockW * 0.5, valleyTopY + blockH * 1.5, 'earth_block')
        .setDisplaySize(blockW + 4, blockH + 4)
        .setTint(0xc8bfa8);
      worldMid.add(under);
    }

    // Moving platform high on the right (hero will just barely miss it!)
    const movingPlatform = this.scene.add
      .image(250, 20, 'moving_platform')
      .setDisplaySize(190, 56);
    worldMid.add(movingPlatform);

    // Spiky hedgehog patrolling on the valley floor below the jump gap
    const hedgehog = this.scene.add
      .sprite(70, valleyTopY, 'hedgehog')
      .setOrigin(0.5, 0.92)
      .setScale(0.36);
    if (this.scene.anims.exists('hedgehog_walk')) {
      hedgehog.play('hedgehog_walk');
    }
    worldMid.add(hedgehog);

    // Back bush on the far right
    const bushKey = this.scene.textures.exists('cutscene_bush') ? 'cutscene_bush' : 'mushroom_pad';
    const bushBack = this.scene.add
      .image(475, valleyTopY + 10, bushKey)
      .setOrigin(0.5, 0.96)
      .setScale(0.76)
      .setTint(0xd8f2da);
    worldMid.add(bushBack);

    // Hero sprite (run & jump)
    const heroSprite = this.scene.add
      .sprite(-420, leftLedgeTopY, 'dragon_boy_idle')
      .setOrigin(0.5, 0.96)
      .setScale(0.28);
    worldMid.add(heroSprite);

    // Hero comedic hurt-running sprite (grabbing sore rear with both hands!)
    const hurtKey = this.scene.textures.exists('cutscene_hero_hurt')
      ? 'cutscene_hero_hurt'
      : 'dragon_boy_idle';
    const heroHurtImg = this.scene.add
      .image(70, valleyTopY, hurtKey)
      .setOrigin(0.5, 0.96)
      .setScale(0.30)
      .setVisible(false);
    worldMid.add(heroHurtImg);

    // Front bush on far right (renders IN FRONT of the hero so he dives into the bushes!)
    const bushFront = this.scene.add
      .image(525, valleyTopY + 14, bushKey)
      .setOrigin(0.5, 0.96)
      .setScale(0.88);
    worldMid.add(bushFront);

    // Impact comic starburst + stars
    const impactFlash = this.scene.add.graphics().setVisible(false);
    worldMid.add(impactFlash);

    const impactBurst = this.scene.add.container(0, 0).setVisible(false);
    worldMid.add(impactBurst);

    // Foreground parallax layer for floating dust motes / leaves during bullet-time orbit
    const worldFg = this.scene.add.container(0, 0);
    worldLayer.add(worldFg);

    const motes: CutsceneRefs['motes'] = [];
    const moteTex = this.scene.textures.exists('sparkle_px') ? 'sparkle_px' : 'dust_px';
    for (let i = 0; i < 20; i++) {
      const mx = ((i * 173) % 1200) - 600;
      const my = ((i * 97) % 620) - 310;
      const depthFactor = i % 3 === 0 ? 1.85 : i % 3 === 1 ? 1.25 : 0.7;
      const img = this.scene.add
        .image(mx, my, moteTex)
        .setTint(i % 2 === 0 ? 0xfff3b0 : 0xa6ffe8)
        .setScale(0.35 + (i % 4) * 0.22)
        .setAlpha(0)
        .setBlendMode(Phaser.BlendModes.ADD);
      worldFg.add(img);
      motes.push({
        img,
        baseX: mx,
        baseY: my,
        speedX: 16 + (i % 5) * 9,
        speedY: -8 - (i % 4) * 5,
        phase: i * 1.1,
        depthFactor,
      });
    }

    stage.add(worldLayer);

    // Bullet-time vignette overlay (in viewport space)
    const bulletVignette = this.scene.add.graphics().setAlpha(0);
    root.add(bulletVignette);

    // Subtle cinematic letterbox bars
    const barH = Math.max(24, Math.round(vh * 0.06));
    const letterboxTop = this.scene.add.rectangle(vw * 0.5, barH * 0.5, vw + 4, barH, 0x05070a, 0.94);
    const letterboxBot = this.scene.add.rectangle(vw * 0.5, vh - barH * 0.5, vw + 4, barH, 0x05070a, 0.94);
    root.add([letterboxTop, letterboxBot]);

    return {
      root,
      stage,
      stageW,
      stageH,
      baseStageScale,
      baseStageX,
      baseStageY,
      closeupLayer,
      closeupBg,
      closeupLines,
      closeupHero,
      closeupGlint,
      worldLayer,
      worldBg,
      worldMid,
      worldFg,
      heroSprite,
      heroHurtImg,
      movingPlatform,
      hedgehog,
      bushBack,
      bushFront,
      impactFlash,
      impactBurst,
      bulletVignette,
      motes,
      dustPuffs: [],
      letterboxTop,
      letterboxBot,
      jumpedSfx: false,
      hitSfx: false,
      bushRustled: false,
      lastDustTime: -1,
      shakeTimer: 0,
    };
  }

  private resetCutsceneState(c: CutsceneRefs): void {
    c.jumpedSfx = false;
    c.hitSfx = false;
    c.bushRustled = false;
    c.lastDustTime = -1;
    c.shakeTimer = 0;
    for (const p of c.dustPuffs) {
      if (p.img.active) p.img.destroy();
    }
    c.dustPuffs = [];
    c.impactFlash.clear().setVisible(false);
    c.impactBurst.removeAll(true);
    c.impactBurst.setVisible(false);
    c.bulletVignette.setAlpha(0);
    c.stage.setPosition(c.baseStageX, c.baseStageY).setScale(c.baseStageScale).setAngle(0);
    c.closeupLayer.setVisible(true);
    c.worldLayer.setVisible(false);
    c.heroSprite.setVisible(true).setAngle(0).setFlipX(false);
    c.heroHurtImg.setVisible(false).setAngle(0);
  }

  private spawnDustPuff(c: CutsceneRefs, x: number, y: number, tint = 0xf5ecd6, count = 1): void {
    if (!this.scene.textures.exists('dust_px')) return;
    for (let i = 0; i < count; i++) {
      const img = this.scene.add
        .image(
          x + Phaser.Math.FloatBetween(-12, 12),
          y + Phaser.Math.FloatBetween(-8, 4),
          'dust_px'
        )
        .setTint(tint)
        .setScale(Phaser.Math.FloatBetween(0.9, 1.7))
        .setAlpha(0.88);
      c.worldMid.add(img);
      c.dustPuffs.push({
        img,
        vx: Phaser.Math.FloatBetween(-95, -20),
        vy: Phaser.Math.FloatBetween(-75, -18),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.32, 0.55),
      });
    }
  }

  private drawComicImpact(c: CutsceneRefs, x: number, y: number): void {
    c.impactFlash.clear();
    c.impactFlash.setVisible(true);
    c.impactFlash.setPosition(x, y);
    const spikes = 12;
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? 94 : 44;
      pts.push(new Phaser.Math.Vector2(Math.cos(ang) * rad, Math.sin(ang) * rad));
    }
    c.impactFlash.fillStyle(0xff5a2a, 0.94);
    c.impactFlash.fillPoints(pts, true);
    c.impactFlash.lineStyle(5, 0xfff59d, 1);
    c.impactFlash.strokePoints(pts, true);

    c.impactBurst.removeAll(true);
    c.impactBurst.setPosition(x, y).setVisible(true);
    const bangTxt = this.scene.add
      .text(0, -14, 'OUCH!', {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: '42px',
        color: '#fff8c4',
        stroke: '#7a190a',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setAngle(-8);
    if (this.currentLanguage === 'ru') {
      bangTxt.setText('ОЙ!');
    }
    c.impactBurst.add(bangTxt);

    // Flying cartoon stars around impact
    if (this.scene.textures.exists('hud_star')) {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const st = this.scene.add
          .image(Math.cos(ang) * 76, Math.sin(ang) * 64, 'hud_star')
          .setDisplaySize(28, 28)
          .setAngle(i * 42);
        c.impactBurst.add(st);
      }
    }
  }

  public update(dt: number): void {
    if (!this.root?.active) return;
    this.animElapsed += dt;

    // 1. Animate Stories Table ambient effects (candles, unlocked orb glows & sparkles)
    for (const cg of this.candleGlows) {
      if (!cg.img.active) continue;
      const flick = 0.5 + 0.35 * Math.sin(this.animElapsed * cg.speed + cg.phase) + 0.15 * Math.sin(this.animElapsed * (cg.speed * 2.1) + cg.phase);
      cg.img.setAlpha(cg.baseAlpha * (0.72 + flick * 0.45));
      cg.img.setScale(cg.baseScale * (0.92 + flick * 0.16));
    }

    for (const orb of this.orbs) {
      if (!orb.unlocked) continue;
      const pulse = 0.5 + 0.5 * Math.sin(this.animElapsed * 2.6 + orb.index * 1.1);
      if (orb.aura?.active) {
        orb.aura.setAlpha(0.36 + pulse * 0.32);
      }
      if (orb.playBtn?.active && this.phase === 'idle') {
        const pScale = 0.96 + pulse * 0.08;
        orb.playBtn.setScale(pScale);
      }
      for (const sp of orb.sparkles) {
        if (!sp.img.active) continue;
        const a = sp.angle + this.animElapsed * sp.speed;
        const glassOff = orb.glassCenterY - orb.y;
        sp.img.setPosition(Math.cos(a) * sp.radius, glassOff + Math.sin(a) * sp.radius * 0.85);
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.animElapsed * 3.8 + sp.phase));
        sp.img.setAlpha(tw * 0.9);
        sp.img.setScale(sp.baseScale * (0.7 + tw * 0.45));
      }
    }

    // 2. Sequence state machine
    if (this.phase === 'idle') return;

    const cx = this.vw * 0.5;
    const cy = this.vh * 0.5;
    const world = this.storiesWorld;
    const curtain = this.fadeCurtain;
    const cs = this.cutsceneRefs;
    if (!world || !curtain || !cs) return;

    this.phaseElapsed += dt;

    if (this.phase === 'zoom_in') {
      const dur = 0.9;
      const u = Phaser.Math.Clamp(this.phaseElapsed / dur, 0, 1);
      const ease = u * u * (3 - 2 * u); // smoothstep
      const zoom = 1 + ease * 3.6;
      world.setScale(zoom);
      world.setPosition(
        Phaser.Math.Linear(0, cx - this.activeOrbX * zoom, ease),
        Phaser.Math.Linear(0, cy - this.activeOrbY * zoom, ease)
      );
      // Fade to black over second half of zoom
      const fadeU = Phaser.Math.Clamp((u - 0.42) / 0.58, 0, 1);
      curtain.setAlpha(fadeU * fadeU);

      if (u >= 1) {
        curtain.setAlpha(1);
        cs.root.setVisible(true);
        this.cutsceneElapsed = 0;
        this.applyCutsceneFrame(0);
        this.phase = 'cutscene_fade_in';
        this.phaseElapsed = 0;
      }
      return;
    }

    if (this.phase === 'cutscene_fade_in') {
      const dur = 0.35;
      const u = Phaser.Math.Clamp(this.phaseElapsed / dur, 0, 1);
      curtain.setAlpha(1 - u);
      this.cutsceneElapsed += dt;
      this.updateDustPuffs(cs, dt);
      this.applyCutsceneFrame(this.cutsceneElapsed);
      if (u >= 1) {
        curtain.setAlpha(0);
        this.phase = 'cutscene';
        this.phaseElapsed = 0;
      }
      return;
    }

    if (this.phase === 'cutscene') {
      this.cutsceneElapsed += dt;
      this.updateDustPuffs(cs, dt);
      this.applyCutsceneFrame(this.cutsceneElapsed);
      if (this.cutsceneElapsed >= this.cutsceneDuration) {
        this.phase = 'cutscene_fade_out';
        this.phaseElapsed = 0;
      }
      return;
    }

    if (this.phase === 'cutscene_fade_out') {
      const dur = 0.42;
      const u = Phaser.Math.Clamp(this.phaseElapsed / dur, 0, 1);
      curtain.setAlpha(u);
      this.updateDustPuffs(cs, dt);
      if (u >= 1) {
        curtain.setAlpha(1);
        cs.root.setVisible(false);
        // Position world fully zoomed into the orb ready to zoom back out
        const zoom = 4.6;
        world.setScale(zoom);
        world.setPosition(cx - this.activeOrbX * zoom, cy - this.activeOrbY * zoom);
        this.phase = 'zoom_out';
        this.phaseElapsed = 0;
      }
      return;
    }

    if (this.phase === 'zoom_out') {
      const dur = 0.95;
      const u = Phaser.Math.Clamp(this.phaseElapsed / dur, 0, 1);
      // Fade in from black during the first 40%
      const fadeAlpha = Phaser.Math.Clamp(1 - u / 0.4, 0, 1);
      curtain.setAlpha(fadeAlpha);
      // Smooth ease-out zoom back to original table camera
      const easeOut = 1 - Math.pow(1 - u, 3);
      const zoom = 4.6 - easeOut * 3.6;
      const inv = 1 - easeOut;
      world.setScale(zoom);
      world.setPosition(
        (cx - this.activeOrbX * zoom) * inv,
        (cy - this.activeOrbY * zoom) * inv
      );

      if (u >= 1) {
        curtain.setAlpha(0);
        world.setScale(1);
        world.setPosition(0, 0);
        if (this.backBtn?.active) {
          this.backBtn.setVisible(true);
        }
        this.phase = 'idle';
        this.phaseElapsed = 0;
        this.activeOrbIndex = -1;
      }
    }
  }

  private updateDustPuffs(c: CutsceneRefs, dt: number): void {
    for (let i = c.dustPuffs.length - 1; i >= 0; i--) {
      const p = c.dustPuffs[i];
      p.life += dt;
      if (p.life >= p.maxLife || !p.img.active) {
        if (p.img.active) p.img.destroy();
        c.dustPuffs.splice(i, 1);
        continue;
      }
      const u = p.life / p.maxLife;
      p.img.x += p.vx * dt;
      p.img.y += p.vy * dt;
      p.img.setAlpha((1 - u) * 0.85);
      p.img.setScale(p.img.scaleX + dt * 0.9);
    }
  }

  private applyCutsceneFrame(t: number): void {
    const c = this.cutsceneRefs;
    if (!c) return;

    const leftLedgeTopY = 120;
    const valleyTopY = 248;

    // =========================================================================
    // BEAT 1 (0.0s – 2.2s): Close-up of hero's serious, determined face
    // =========================================================================
    if (t < 2.2) {
      c.closeupLayer.setVisible(true);
      c.worldLayer.setVisible(false);
      c.bulletVignette.setAlpha(0);

      const u = Phaser.Math.Clamp(t / 2.2, 0, 1);
      // Dramatic slow camera push-in on hero's serious face
      const pushZoom = 1.0 + u * 0.18;
      c.stage.setScale(c.baseStageScale * pushZoom);
      c.stage.setPosition(
        c.baseStageX,
        c.baseStageY + Math.sin(t * 2.5) * 2
      );
      c.stage.setAngle(0);

      // Subtle determined breathing & micro-tremble of resolve
      const seriousBaseScale = 520 / 260;
      const breath = 1 + Math.sin(t * 3.8) * 0.015;
      c.closeupHero.setScale(seriousBaseScale * breath, seriousBaseScale * (2 - breath));
      c.closeupHero.setPosition(Math.sin(t * 26) * (u > 0.65 ? 2.5 : 0.6), 44);

      // Animated anime-style radial focus lines
      c.closeupLines.clear();
      c.closeupLines.lineStyle(4, 0xfff8d6, 0.24 + u * 0.16);
      const lineCount = 26;
      for (let i = 0; i < lineCount; i++) {
        const ang = (i / lineCount) * Math.PI * 2 + Math.floor(t * 14) * 0.09;
        const innerR = 235 + ((i * 37) % 65);
        const outerR = 760;
        c.closeupLines.lineBetween(
          Math.cos(ang) * innerR,
          Math.sin(ang) * innerR,
          Math.cos(ang) * outerR,
          Math.sin(ang) * outerR
        );
      }

      // Heroic horn glint flash at t = 0.75s..1.45s
      if (t >= 0.75 && t <= 1.45) {
        const gu = (t - 0.75) / 0.7;
        const gInt = Math.sin(gu * Math.PI);
        c.closeupGlint.setAlpha(gInt * 0.98).setScale(0.4 + gInt * 2.2).setAngle(gu * 95);
      } else {
        c.closeupGlint.setAlpha(0);
      }
      return;
    }

    // =========================================================================
    // BEATS 2–5 (2.2s – 10.0s): Wide Platformer Action Sequence
    // =========================================================================
    c.closeupLayer.setVisible(false);
    c.worldLayer.setVisible(true);

    // Moving platform glides smoothly right (high and slightly out of reach!)
    // Slows down during bullet-time (4.2s..6.8s)
    let worldClock = t - 2.2;
    if (t > 4.2 && t <= 6.8) {
      worldClock = 2.0 + (t - 4.2) * 0.14;
    } else if (t > 6.8) {
      worldClock = 2.0 + 2.6 * 0.14 + (t - 6.8);
    }
    const platX = 275 + Math.sin(worldClock * 1.15 - 0.3) * 105 + (t > 4.2 ? 38 : 0);
    c.movingPlatform.setPosition(platX, -28);

    // Hedgehog patrols back and forth on the valley floor below the jump gap
    const hedgeTargetX = 72 + Math.sin(worldClock * 1.65) * 42;
    const hedgeVelSign = Math.cos(worldClock * 1.65);
    c.hedgehog.setPosition(hedgeTargetX, valleyTopY);
    c.hedgehog.setFlipX(hedgeVelSign < 0);
    if (t >= 7.45 && t < 7.85) {
      // Squashes momentarily when hero lands on its spikes!
      const su = (t - 7.45) / 0.4;
      const squash = Math.sin(su * Math.PI);
      c.hedgehog.setScale(0.36 * (1 + squash * 0.25), 0.36 * (1 - squash * 0.24));
    } else {
      c.hedgehog.setScale(0.36, 0.36);
    }

    // --- BEAT 2 (2.2s – 4.2s): Gather strength -> Sprint -> Leap ---
    if (t < 4.2) {
      c.bulletVignette.setAlpha(0);
      c.heroSprite.setVisible(true).setAngle(0).setFlipX(true);
      c.heroHurtImg.setVisible(false);
      c.worldBg.setPosition(0, 0);
      c.worldMid.setPosition(0, 0);
      c.worldFg.setPosition(0, 0);
      c.stage.setScale(c.baseStageScale * 1.02).setPosition(c.baseStageX, c.baseStageY).setAngle(0);

      for (const m of c.motes) {
        m.img.setAlpha(0);
      }

      if (t < 2.75) {
        // 2.2s..2.75s: Gathers strength (crouch squash + anticipation tremble)
        const cu = (t - 2.2) / 0.55;
        const crouch = Math.sin(cu * Math.PI * 0.85);
        c.heroSprite.stop();
        c.heroSprite.setTexture('dragon_boy_idle');
        c.heroSprite.setPosition(-490 + Math.sin(t * 48) * 2.5 * crouch, leftLedgeTopY);
        c.heroSprite.setScale(0.28 * (1 + crouch * 0.16), 0.28 * (1 - crouch * 0.22));
        if (t - c.lastDustTime > 0.18) {
          c.lastDustTime = t;
          this.spawnDustPuff(c, -505, leftLedgeTopY - 4, 0xf5ecd6, 1);
        }
      } else if (t < 3.55) {
        // 2.75s..3.55s: Sprints right across the ledge!
        const ru = (t - 2.75) / 0.8;
        const hx = Phaser.Math.Linear(-490, -185, ru);
        c.heroSprite.setPosition(hx, leftLedgeTopY);
        c.heroSprite.setScale(0.28, 0.28);
        if (
          this.scene.anims.exists('dragon_boy_run_loop') &&
          c.heroSprite.anims.currentAnim?.key !== 'dragon_boy_run_loop'
        ) {
          c.heroSprite.play('dragon_boy_run_loop');
        }
        if (t - c.lastDustTime > 0.11) {
          c.lastDustTime = t;
          this.spawnDustPuff(c, hx - 22, leftLedgeTopY - 6, 0xf2e4c4, 1);
        }
      } else {
        // 3.55s..4.2s: Launches into heroic leap toward the moving platform!
        if (!c.jumpedSfx) {
          c.jumpedSfx = true;
          this.callbacks.playSfx('sfx_jump', 0.6);
          this.spawnDustPuff(c, -185, leftLedgeTopY - 6, 0xffffff, 4);
        }
        const ju = (t - 3.55) / 0.65;
        const hx = Phaser.Math.Linear(-185, 22, ju);
        // Parabolic launch up toward apex
        const hy = leftLedgeTopY - Math.sin(ju * Math.PI * 0.5) * 188;
        c.heroSprite.setPosition(hx, hy);
        c.heroSprite.setScale(0.28, 0.28);
        c.heroSprite.setAngle(-8 + ju * 14);
        if (
          this.scene.anims.exists('dragon_boy_jump_rise') &&
          c.heroSprite.anims.currentAnim?.key !== 'dragon_boy_jump_rise'
        ) {
          c.heroSprite.play('dragon_boy_jump_rise');
        }
      }
      return;
    }

    // --- BEAT 3 (4.2s – 6.8s): Slow-motion Bullet-Time Camera Orbit around suspended hero ---
    if (t < 6.8) {
      const bu = (t - 4.2) / 2.6; // 0..1 across bullet-time
      c.heroSprite.setVisible(true).setFlipX(true);
      c.heroHurtImg.setVisible(false);

      // Hold clean mid-air jump apex frame during slow-mo bullet-time
      if (this.scene.textures.exists('dragon_boy_jump_sheet')) {
        c.heroSprite.stop();
        c.heroSprite.setTexture('dragon_boy_jump_sheet', 10);
      }
      if (this.scene.anims.exists('hedgehog_walk') && c.hedgehog.anims.isPlaying) {
        c.hedgehog.anims.timeScale = 0.15;
      }

      // Hero drifts barely forward in ultra slow-motion near jump apex
      const hx = 22 + bu * 38;
      const hy = leftLedgeTopY - 188 + Math.sin(bu * Math.PI) * -14 + bu * 18;
      c.heroSprite.setPosition(hx, hy);

      // Smooth bullet-time zoom in (4.2..4.75) -> full orbit pan (4.75..6.35) -> hold
      const zoomEnv = bu < 0.2 ? Phaser.Math.Clamp(bu / 0.2, 0, 1) : bu > 0.85 ? Phaser.Math.Clamp((1 - bu) / 0.15, 0, 1) * 0.35 + 0.65 : 1;
      const camZoom = c.baseStageScale * (1.02 + zoomEnv * 0.72);
      const orbitAngle = Math.sin((bu - 0.5) * Math.PI) * 0.68; // sweeps smoothly -0.68 -> +0.68 rad

      // Parallax orbit illusion: background shifts opposite, midground follows hero, foreground motes whip across!
      c.worldBg.setPosition(-orbitAngle * 185, Math.cos(orbitAngle) * 24 - 20);
      c.worldMid.setPosition(0, 0);
      c.worldFg.setPosition(orbitAngle * 260, 0);

      // Subtle heroic lean during bullet-time orbit (keep uniform scale and unrotated stage for clean rendering)
      c.heroSprite.setScale(0.28, 0.28);
      c.heroSprite.setAngle(6 + orbitAngle * 8);

      // Center stage camera on the suspended hero with orbital offset
      const focusX = hx + Math.sin(orbitAngle) * 58;
      const focusY = hy - 34 + Math.sin(bu * Math.PI * 2) * 16;
      c.stage.setScale(camZoom);
      c.stage.setPosition(
        c.baseStageX - focusX * camZoom,
        c.baseStageY - focusY * camZoom
      );
      c.stage.setAngle(0);

      // Cinematic bullet-time blue-gold rim vignette
      const vigAlpha = Math.sin(Phaser.Math.Clamp(bu * 1.15, 0, 1) * Math.PI) * 0.62;
      c.bulletVignette.clear();
      c.bulletVignette.setAlpha(vigAlpha);
      c.bulletVignette.lineStyle(Math.max(24, this.vw * 0.045), 0x16384c, 0.78);
      c.bulletVignette.strokeRect(0, 0, this.vw, this.vh);
      c.bulletVignette.lineStyle(4, 0x7ef2ff, 0.45);
      c.bulletVignette.strokeRect(14, 14, this.vw - 28, this.vh - 28);

      // Suspended glowing bullet-time dust motes drifting slowly
      for (const m of c.motes) {
        m.img.setPosition(
          m.baseX + Math.sin(t * 0.9 + m.phase) * 18 + orbitAngle * 90 * m.depthFactor,
          m.baseY + Math.cos(t * 0.8 + m.phase) * 12
        );
        m.img.setAlpha(vigAlpha * 0.95);
      }
      return;
    }

    // Resume normal animation speed after bullet-time
    if (c.hedgehog.anims.isPlaying) {
      c.hedgehog.anims.timeScale = 1;
    }
    c.bulletVignette.setAlpha(0);
    for (const m of c.motes) {
      m.img.setAlpha(0);
    }
    c.worldBg.setPosition(0, 0);
    c.worldFg.setPosition(0, 0);
    c.stage.setAngle(0);

    // --- BEAT 4 (6.8s – 8.2s): Falls short & lands butt-first on spiky hedgehog! ---
    if (t < 8.2) {
      // Smoothly pull camera back out to normal wide view
      const pullU = Phaser.Math.Clamp((t - 6.8) / 0.42, 0, 1);
      const pullEase = 1 - Math.pow(1 - pullU, 3);
      const camZoom = Phaser.Math.Linear(c.baseStageScale * 1.5, c.baseStageScale * 1.04, pullEase);

      let shakeX = 0;
      let shakeY = 0;
      if (t >= 7.45 && t < 7.82) {
        const sAmp = (1 - (t - 7.45) / 0.37) * 18;
        shakeX = Math.sin(t * 95) * sAmp;
        shakeY = Math.cos(t * 82) * sAmp;
      }

      const focusX = Phaser.Math.Linear(60, 120, pullEase);
      const focusY = Phaser.Math.Linear(-50, 20, pullEase);
      c.stage.setScale(camZoom);
      c.stage.setPosition(
        c.baseStageX - focusX * camZoom * (1 - pullEase * 0.72) + shakeX,
        c.baseStageY - focusY * camZoom * (1 - pullEase * 0.72) + shakeY
      );

      if (t < 7.45) {
        // Falling short of the moving platform straight onto the hedgehog below!
        const fu = (t - 6.8) / 0.65;
        const hx = Phaser.Math.Linear(60, hedgeTargetX, fu);
        const hy = Phaser.Math.Linear(-50, valleyTopY - 42, fu * fu); // accelerating gravity fall
        c.heroSprite.setVisible(true);
        c.heroHurtImg.setVisible(false);
        c.heroSprite.setPosition(hx, hy);
        c.heroSprite.setScale(0.28, 0.28);
        // Rotates butt-first as he plummets!
        c.heroSprite.setAngle(Phaser.Math.Linear(14, -34, fu));
      } else {
        // t >= 7.45s: BONK! Lands butt-first on hedgehog spikes & rockets up clutching sore rear!
        if (!c.hitSfx) {
          c.hitSfx = true;
          this.callbacks.playSfx('sfx_hurt', 0.65);
          this.callbacks.playSfx('sfx_bounce', 0.55);
          this.drawComicImpact(c, hedgeTargetX, valleyTopY - 38);
          this.spawnDustPuff(c, hedgeTargetX, valleyTopY - 22, 0xffd54f, 6);
        }

        const bounceU = (t - 7.45) / 0.75; // 0..1
        // Fade out comic impact flash after 0.45s
        if (bounceU < 0.6) {
          const fScale = 0.6 + Math.sin((bounceU / 0.6) * Math.PI) * 0.65;
          c.impactFlash.setVisible(true).setScale(fScale).setAlpha(1 - bounceU / 0.6);
          c.impactBurst.setVisible(true).setScale(0.85 + bounceU * 0.5).setAlpha(1 - bounceU / 0.6);
        } else {
          c.impactFlash.setVisible(false);
          c.impactBurst.setVisible(false);
        }

        // Hero switches to grabbing sore rear with both hands & bounces high off the spikes
        c.heroSprite.setVisible(false);
        c.heroHurtImg.setVisible(true);
        const hx = Phaser.Math.Linear(hedgeTargetX, hedgeTargetX + 110, bounceU);
        const arcH = Math.sin(bounceU * Math.PI) * 165;
        c.heroHurtImg.setPosition(hx, valleyTopY - arcH);
        c.heroHurtImg.setScale(0.30, 0.30);
        c.heroHurtImg.setAngle(-12 + bounceU * 24);
      }
      return;
    }

    // --- BEAT 5 (8.2s – 10.0s): Grabs sore rear & runs frantically into the bushes! ---
    c.impactFlash.setVisible(false);
    c.impactBurst.setVisible(false);
    c.heroSprite.setVisible(false);

    // Smooth camera pan slightly right to frame the bushes
    const endU = Phaser.Math.Clamp((t - 8.2) / 1.8, 0, 1);
    const camZoom = c.baseStageScale * 1.04;
    c.stage.setScale(camZoom);
    c.stage.setPosition(
      c.baseStageX - Phaser.Math.Linear(34, 72, endU) * camZoom,
      c.baseStageY - 8 * camZoom
    );

    if (t < 9.28) {
      const runU = (t - 8.2) / 1.08;
      const startX = hedgeTargetX + 110;
      const hx = Phaser.Math.Linear(startX, 515, runU);
      const hop = Math.abs(Math.sin(runU * Math.PI * 6.5)) * 22;
      c.heroHurtImg.setVisible(true);
      c.heroHurtImg.setPosition(hx, valleyTopY - hop);
      c.heroHurtImg.setScale(0.30, 0.30);
      c.heroHurtImg.setAngle(6 + Math.sin(runU * Math.PI * 13) * 7);

      if (t - c.lastDustTime > 0.08) {
        c.lastDustTime = t;
        this.spawnDustPuff(c, hx - 28, valleyTopY - 8, 0xf2e4c4, 1);
      }
    } else {
      // Hero dives inside the bushes and disappears! Bushes rustle energetically!
      c.heroHurtImg.setVisible(false);
      if (!c.bushRustled) {
        c.bushRustled = true;
        this.callbacks.playSfx('sfx_enemy_poof', 0.5);
        this.spawnDustPuff(c, 510, valleyTopY - 58, 0x58c964, 7);
      }
      const rustleU = (t - 9.28) / 0.72;
      const damp = 1 - rustleU * 0.85;
      const wiggle = Math.sin(rustleU * Math.PI * 9) * damp;
      c.bushFront.setScale(0.88 * (1 + wiggle * 0.08), 0.88 * (1 - wiggle * 0.07));
      c.bushFront.setAngle(wiggle * 6);
      c.bushBack.setScale(0.76 * (1 - wiggle * 0.06), 0.76 * (1 + wiggle * 0.05));
    }
  }
}
