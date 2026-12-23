import Phaser from 'phaser';
import { getTranslations, type Language } from '../i18n';
import type { FlameUpgradeId, FlameUpgrades } from '../types';
import {
  FLAME_UPGRADE_DEFS,
  getFlameUpgradeNextCost,
  MAX_FLAME_UPGRADE_LEVEL,
  sanitizeFlameUpgrades,
} from '../upgrades';

export type CharacterUpgradeTab = 'sword' | 'flame' | 'backpack' | 'eye';

export interface CharacterUpgradePanelParams {
  scene: Phaser.Scene;
  vw: number;
  vh: number;
  portrait: boolean;
  compact: boolean;
  safeScale: number;
  toScreenX: (sx: number) => number;
  toScreenY: (sy: number) => number;
  hudRowY: number;
  hudControlH: number;
  coinPillLeftX: number;
  language: Language;
  coins: number;
  flameUpgrades: FlameUpgrades;
  activeTab: CharacterUpgradeTab;
  justUpgradedId?: FlameUpgradeId | null;
  onSelectTab: (tab: CharacterUpgradeTab) => void;
  onBuyFlameUpgrade: (id: FlameUpgradeId) => void;
  onPlayClick: (rate?: number) => void;
  onPlayWarning: () => void;
}

interface TabDef {
  id: CharacterUpgradeTab;
  iconKey: string;
  winBackKey: string;
  /** Source PNG tab X center and width inside win_back_01..04.png (1357x1254). */
  srcTabCx: number;
  srcTabW: number;
  /** Core opaque bounds of the source PNG (excluding soft glow) for balanced visual sizing. */
  visualW: number;
  visualH: number;
  /** Center offset (in source px) of core opaque content relative to texture center. */
  visualOffsetX: number;
  visualOffsetY: number;
  /** Empty-state placeholder illustration texture & measured opaque bounds. */
  emptyArtKey?: string;
  emptyVisW?: number;
  emptyVisH?: number;
  emptyOffX?: number;
  emptyOffY?: number;
  getTitle: (lang: Language) => string;
  getEmptyMessage?: (lang: Language) => string;
  getEmptySubtitle?: (lang: Language) => string;
}

/** Exact pixel metrics of win_back_01..04.png (1357x1254). */
const WIN_SRC_W = 1357;
const WIN_SRC_H = 1254;
const WIN_BODY_X = 5;
const WIN_BODY_Y = 180;
const WIN_BODY_W = 1343;
const WIN_BODY_H = 1015;
const WIN_ACTIVE_TAB_H = 147; // y=33..180
const WIN_INACTIVE_TAB_H = 138; // inactive tab top sits slightly below active tab top

/** Exact pixel metrics of win_parametr_back.png (964x214). */
const ROW_SRC_W = 964;
const ROW_SRC_H = 214;
const ROW_BODY_X = 22;
const ROW_BODY_Y = 19;
const ROW_BODY_W = 880;
const ROW_BODY_H = 130;

/** Exact pixel metrics of win_parametr_slot.png (446x33) & sliced 84x33 cells. */
const SLOT_STRIP_W = 446;
const SLOT_CELL_W = 84;
const SLOT_CELL_H = 33;

const TAB_DEFS: readonly TabDef[] = [
  {
    id: 'sword',
    iconKey: 'char_tab_sword',
    winBackKey: 'char_win_back_01',
    srcTabCx: 210.5,
    srcTabW: 281,
    visualW: 173,
    visualH: 180,
    visualOffsetX: -0.5,
    visualOffsetY: 0,
    emptyArtKey: 'char_empty_swords',
    emptyVisW: 831,
    emptyVisH: 847,
    emptyOffX: 2.0,
    emptyOffY: 2.0,
    getTitle: (l) => getTranslations(l).charTabSwordTitle,
    getEmptyMessage: (l) => getTranslations(l).charTabSwordEmpty,
    getEmptySubtitle: (l) => getTranslations(l).charTabSwordEmptySub,
  },
  {
    id: 'flame',
    iconKey: 'char_tab_flame',
    winBackKey: 'char_win_back_02',
    srcTabCx: 519.0,
    srcTabW: 280,
    visualW: 160,
    visualH: 195,
    visualOffsetX: 17.5,
    visualOffsetY: -13.5,
    getTitle: (l) => getTranslations(l).charTabFlameTitle,
  },
  {
    id: 'backpack',
    iconKey: 'char_tab_backpack',
    winBackKey: 'char_win_back_03',
    srcTabCx: 830.0,
    srcTabW: 280,
    visualW: 340,
    visualH: 170,
    visualOffsetX: 0.5,
    visualOffsetY: 3,
    emptyArtKey: 'char_empty_backpacks',
    emptyVisW: 869,
    emptyVisH: 512,
    emptyOffX: 1.0,
    emptyOffY: 5.5,
    getTitle: (l) => getTranslations(l).charTabBackpackTitle,
    getEmptyMessage: (l) => getTranslations(l).charTabBackpackEmpty,
    getEmptySubtitle: (l) => getTranslations(l).charTabBackpackEmptySub,
  },
  {
    id: 'eye',
    iconKey: 'char_tab_eye',
    winBackKey: 'char_win_back_04',
    srcTabCx: 1139.5,
    srcTabW: 281,
    visualW: 184,
    visualH: 183,
    visualOffsetX: -0.5,
    visualOffsetY: 0,
    emptyArtKey: 'char_empty_amulets',
    emptyVisW: 428,
    emptyVisH: 456,
    emptyOffX: 75.5,
    emptyOffY: -56.5,
    getTitle: (l) => getTranslations(l).charTabEyeTitle,
    getEmptyMessage: (l) => getTranslations(l).charTabEyeEmpty,
    getEmptySubtitle: (l) => getTranslations(l).charTabEyeEmptySub,
  },
];

const VISIBLE_ROWS = 4;

function applyTextVerticalGradient(
  textObj: Phaser.GameObjects.Text,
  stops: ReadonlyArray<readonly [number, string]>
): void {
  const h = Math.max(12, textObj.height);
  const padTop = textObj.padding?.top ?? textObj.padding?.y ?? 0;
  const padBot = textObj.padding?.bottom ?? textObj.padding?.y ?? 0;
  const y0 = Math.min(h * 0.25, padTop);
  const y1 = Math.max(y0 + 8, h - padBot);
  const grad = textObj.context.createLinearGradient(0, y0, 0, y1);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  textObj.setFill(grad);
}

function applyGoldTextGradient(
  textObj: Phaser.GameObjects.Text,
  topColor = '#ffea80',
  midColor = '#ffa928',
  botColor = '#d65e0b'
): void {
  applyTextVerticalGradient(textObj, [
    [0, topColor],
    [0.52, midColor],
    [1, botColor],
  ]);
}

function formatReloadSeconds(val: number, lang: Language): string {
  const isInt = Math.abs(val - Math.round(val)) < 1e-4;
  if (isInt) return `${Math.round(val)}`;
  const raw = val.toFixed(1);
  return lang === 'ru' ? raw.replace('.', ',') : raw;
}

function spawnFloatingCoinWarning(
  scene: Phaser.Scene,
  anchorX: number,
  anchorY: number,
  message: string,
  uiScale: number,
  maxRightX: number,
  minLeftX: number
): void {
  const fontPx = Math.max(12, Math.round(21 * uiScale));
  const txt = scene.add
    .text(0, 0, message, {
      fontFamily: "'Baloo Cyrillic', sans-serif",
      fontStyle: '400',
      fontSize: `${fontPx}px`,
      color: '#fff4d6',
      stroke: '#5a130b',
      strokeThickness: Math.max(3, Math.round(4 * uiScale)),
      padding: { x: 6, y: 3 },
    })
    .setOrigin(0.5, 0.5);

  const bgPadX = Math.max(10, Math.round(16 * uiScale));
  const bgPadY = Math.max(4, Math.round(7 * uiScale));
  const pillW = Math.ceil(txt.width + bgPadX * 2);
  const pillH = Math.ceil(txt.height + bgPadY * 2);

  const clampedX = Phaser.Math.Clamp(
    anchorX,
    minLeftX + pillW * 0.5 + 4,
    maxRightX - pillW * 0.5 - 4
  );

  const toast = scene.add.container(clampedX, anchorY).setDepth(320);
  const bg = scene.add.graphics();
  bg.fillStyle(0x6e1810, 0.92);
  bg.fillRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5);
  bg.lineStyle(Math.max(1.5, 2.2 * uiScale), 0xffb36b, 0.95);
  bg.strokeRoundedRect(-pillW * 0.5, -pillH * 0.5, pillW, pillH, pillH * 0.5);

  toast.add([bg, txt]);
  toast.setScale(0.75).setAlpha(0);

  scene.tweens.add({
    targets: toast,
    scaleX: 1,
    scaleY: 1,
    alpha: 1,
    y: anchorY - Math.max(10, Math.round(18 * uiScale)),
    duration: 170,
    ease: 'Back.easeOut',
    onComplete: () => {
      if (!toast.active) return;
      scene.tweens.add({
        targets: toast,
        y: anchorY - Math.max(28, Math.round(48 * uiScale)),
        alpha: 0,
        delay: 750,
        duration: 380,
        ease: 'Quad.easeIn',
        onComplete: () => {
          if (toast.active) toast.destroy();
        },
      });
    },
  });
}

export function buildCharacterUpgradePanel(
  params: CharacterUpgradePanelParams
): Phaser.GameObjects.GameObject[] {
  const {
    scene,
    vw,
    vh,
    portrait,
    safeScale,
    toScreenX,
    toScreenY,
    hudRowY,
    hudControlH,
    coinPillLeftX,
    language,
    coins,
    activeTab,
    justUpgradedId,
    onSelectTab,
    onBuyFlameUpgrade,
    onPlayClick,
    onPlayWarning,
  } = params;

  const t = getTranslations(language);
  const upgrades = sanitizeFlameUpgrades(params.flameUpgrades);
  const out: Phaser.GameObjects.GameObject[] = [];

  // -------------------------------------------------------------------------
  // 1. Top Title ("Character Upgrade" / "Прокачка персонажа")
  //    Matched 1-to-1 to character_win_example.jpg (1920x1080 safe zone):
  //    fill bbox x=692..1376 (cx=1034, w=684), y=66..138 (cy=102, capH=55)
  // -------------------------------------------------------------------------
  const titleFontPx = portrait
    ? Math.max(20, Math.min(34, Math.round(vw * 0.065)))
    : Math.max(24, Math.min(82, Math.round(76 * safeScale)));
  const titleStroke = Math.max(4, Math.round(titleFontPx * 0.135));

  const titleText = scene.add
    .text(0, 0, t.characterUpgradeTitle, {
      fontFamily: "'Baloo Cyrillic', sans-serif",
      fontStyle: '400',
      fontSize: `${titleFontPx}px`,
      color: '#f8c85c',
      stroke: '#4e1804',
      strokeThickness: titleStroke,
      padding: { x: 10, y: 8 },
    })
    .setOrigin(0.5, 0.5)
    .setShadow(
      0,
      Math.max(3, Math.round(titleFontPx * 0.065)),
      'rgba(56, 17, 3, 0.94)',
      2.5,
      true,
      true
    );
  applyTextVerticalGradient(titleText, [
    [0.0, '#fff9b4'],
    [0.32, '#fff294'],
    [0.56, '#f8c85c'],
    [0.82, '#e29735'],
    [1.0, '#d47920'],
  ]);

  if (portrait) {
    const availLeft = 14;
    const availRight = Math.max(availLeft + 110, coinPillLeftX - 10);
    const availW = availRight - availLeft;
    if (titleText.width > availW && availW > 40) {
      titleText.setScale(availW / titleText.width);
    }
    titleText.setPosition(availLeft + availW * 0.5, hudRowY);
  } else {
    // In landscape 1920x1080 safe zone, centered at x=1034, y=102 matching reference 1-to-1
    const minLeftX = toScreenX(640);
    const maxRightX = Math.max(minLeftX + 140, coinPillLeftX - Math.max(18, 26 * safeScale));
    const availW = maxRightX - minLeftX;
    const idealCx = toScreenX(1034);
    const fitScale = titleText.width > availW && availW > 40 ? availW / titleText.width : 1;
    titleText.setScale(fitScale);
    const halfW = titleText.width * fitScale * 0.5;
    const clampedCx = Phaser.Math.Clamp(idealCx, minLeftX + halfW, maxRightX - halfW);
    const titleY = Math.max(hudRowY * 0.85, toScreenY(102));
    titleText.setPosition(clampedCx, titleY);
  }
  out.push(titleText);

  // -------------------------------------------------------------------------
  // 2. Panel & Tabs Geometry (strictly inside 1920x1080 safe zone)
  // -------------------------------------------------------------------------
  let panelX: number;
  let panelY: number;
  let panelW: number;
  let panelH: number;
  let tabH: number;
  let uiScale: number;

  if (portrait) {
    const sidePad = Math.max(10, Math.round(vw * 0.03));
    panelW = vw - sidePad * 2;
    panelX = sidePad;
    const bottomPad = Math.max(12, Math.round(vh * 0.02));
    const topStart = Math.max(hudRowY + hudControlH * 0.5 + 10, Math.round(vh * 0.37));
    const availTotalH = Math.max(300, vh - bottomPad - topStart);
    // Keep active tab height proportional to win_back_01..04 (147 / (147 + 1015) ≈ 0.1265)
    tabH = Math.max(44, Math.min(68, Math.round(availTotalH * (WIN_ACTIVE_TAB_H / (WIN_ACTIVE_TAB_H + WIN_BODY_H)))));
    panelY = topStart + tabH;
    panelH = Math.max(250, vh - bottomPad - panelY);
    uiScale = Math.min(panelW / 959, panelH / 726);
  } else {
    // Match character_win_example.jpg right-side panel 1-to-1 inside 1920x1080 safe zone
    panelX = toScreenX(900);
    panelY = toScreenY(310);
    panelW = toScreenX(1859) - panelX;
    panelH = toScreenY(1036) - panelY;
    const rightLimit = vw - Math.max(12, Math.round(16 * safeScale));
    if (panelX + panelW > rightLimit) {
      panelW = Math.max(300, rightLimit - panelX);
    }
    const bottomLimit = vh - Math.max(10, Math.round(16 * safeScale));
    if (panelY + panelH > bottomLimit) {
      panelH = Math.max(240, bottomLimit - panelY);
    }
    tabH = (panelH / WIN_BODY_H) * WIN_ACTIVE_TAB_H;
    uiScale = Math.min(panelW / 959, panelH / 726);
  }

  const winScaleX = panelW / WIN_BODY_W;
  const winScaleY = panelH / WIN_BODY_H;
  const activeTabH = WIN_ACTIVE_TAB_H * winScaleY;
  const inactiveTabH = WIN_INACTIVE_TAB_H * winScaleY;

  const activeIdx = Math.max(
    0,
    TAB_DEFS.findIndex((d) => d.id === activeTab)
  );
  const activeTabDef = TAB_DEFS[activeIdx];

  // -------------------------------------------------------------------------
  // 3. Draw Uploaded Window & Tab Backdrops (inactive tabs behind active window)
  // -------------------------------------------------------------------------
  for (let i = 0; i < TAB_DEFS.length; i++) {
    const def = TAB_DEFS[i];
    if (def.id === activeTab) continue;
    const tabCx = panelX + (def.srcTabCx - WIN_BODY_X) * winScaleX;
    const tabW = def.srcTabW * winScaleX;
    const inactiveTop = panelY - inactiveTabH;

    if (scene.textures.exists('char_win_back_not_active')) {
      const tabBg = scene.add
        .image(tabCx, inactiveTop, 'char_win_back_not_active')
        .setOrigin(0.5, 0)
        .setDisplaySize(tabW, inactiveTabH);
      out.push(tabBg);
    }
  }

  // Main window backdrop with the active tab baked in (win_back_01..04.png)
  if (scene.textures.exists(activeTabDef.winBackKey)) {
    const winBg = scene.add
      .image(
        panelX - WIN_BODY_X * winScaleX,
        panelY - WIN_BODY_Y * winScaleY,
        activeTabDef.winBackKey
      )
      .setOrigin(0, 0)
      .setDisplaySize(WIN_SRC_W * winScaleX, WIN_SRC_H * winScaleY);
    out.push(winBg);
  }

  // Tab icons & interactive hit zones aligned to the exact tab centers in win_back_01..04.png
  for (let i = 0; i < TAB_DEFS.length; i++) {
    const def = TAB_DEFS[i];
    const isSelected = def.id === activeTab;
    const tabCx = panelX + (def.srcTabCx - WIN_BODY_X) * winScaleX;
    const tabW = def.srcTabW * winScaleX;
    const tabCy = isSelected
      ? panelY - activeTabH * 0.48
      : panelY - inactiveTabH * 0.50;

    const inactiveMaxW = tabW * 0.62;
    const inactiveMaxH = inactiveTabH * 0.62;
    const activeMaxW = tabW * 0.72;
    const activeMaxH = activeTabH * 0.76;

    let tabIcon: Phaser.GameObjects.Image | undefined;
    if (scene.textures.exists(def.iconKey)) {
      const maxW = isSelected ? activeMaxW : inactiveMaxW;
      const maxH = isSelected ? activeMaxH : inactiveMaxH;
      const iconScale = Math.min(maxW / def.visualW, maxH / def.visualH);
      const iconX = tabCx - def.visualOffsetX * iconScale;
      const iconY = tabCy - def.visualOffsetY * iconScale;

      // Active tab icon highlight: soft ethereal magical glow + gentle light shimmer + twinkling magical stars
      if (isSelected) {
        const glowDim = Math.min(tabW * 0.96, activeTabH * 1.06);
        const glowTexKey = scene.textures.exists('magic_tab_glow')
          ? 'magic_tab_glow'
          : 'flame_aura_glow';
        if (scene.textures.exists(glowTexKey)) {
          const softGlow = scene.add
            .image(tabCx, tabCy, glowTexKey)
            .setOrigin(0.5, 0.5)
            .setDisplaySize(glowDim * 1.32, glowDim * 1.24)
            .setTint(0xffe484)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setAlpha(0.42);
          out.push(softGlow);
          const baseGx = softGlow.scaleX;
          const baseGy = softGlow.scaleY;
          scene.tweens.add({
            targets: softGlow,
            scaleX: baseGx * 1.12,
            scaleY: baseGy * 1.12,
            alpha: 0.72,
            duration: 1650,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
          softGlow.once(Phaser.GameObjects.Events.DESTROY, () => {
            scene.tweens.killTweensOf(softGlow);
          });

          // Slow-rotating delicate magical shimmer rays behind the active icon
          const shimmerRays = scene.add
            .image(tabCx, tabCy, glowTexKey)
            .setOrigin(0.5, 0.5)
            .setDisplaySize(glowDim * 1.16, glowDim * 1.16)
            .setTint(0xfff7cc)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setAlpha(0.24);
          out.push(shimmerRays);
          scene.tweens.add({
            targets: shimmerRays,
            angle: 360,
            duration: 14000,
            repeat: -1,
            ease: 'Linear',
          });
          shimmerRays.once(Phaser.GameObjects.Events.DESTROY, () => {
            scene.tweens.killTweensOf(shimmerRays);
          });
        }
      }

      tabIcon = scene.add
        .image(iconX, iconY, def.iconKey)
        .setOrigin(0.5, 0.5)
        .setScale(iconScale)
        .setAlpha(isSelected ? 1 : 0.94);
      out.push(tabIcon);

      if (isSelected) {
        scene.tweens.add({
          targets: tabIcon,
          scaleX: iconScale * 1.04,
          scaleY: iconScale * 1.04,
          duration: 1650,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
        tabIcon.once(Phaser.GameObjects.Events.DESTROY, () => {
          scene.tweens.killTweensOf(tabIcon!);
        });

        // Twinkling small magical 4-point and 5-point stars around the active tab icon
        const hasStar4 = scene.textures.exists('magic_star_4pt');
        const hasStar5 = scene.textures.exists('magic_star_5pt');
        if (hasStar4 || hasStar5) {
          const starSpecs: Array<{
            dx: number;
            dy: number;
            size: number;
            tint: number;
            dur: number;
            delay: number;
            rot: number;
            kind: '4pt' | '5pt';
          }> = [
            { dx: -0.34, dy: -0.26, size: 22, tint: 0xfff8cc, dur: 1150, delay: 0, rot: 28, kind: '4pt' },
            { dx: 0.33, dy: -0.24, size: 19, tint: 0xffe47a, dur: 1320, delay: 340, rot: -32, kind: '5pt' },
            { dx: -0.37, dy: 0.14, size: 16, tint: 0xffe999, dur: 1480, delay: 680, rot: 35, kind: '5pt' },
            { dx: 0.36, dy: 0.16, size: 21, tint: 0xfffbe0, dur: 1220, delay: 210, rot: -24, kind: '4pt' },
            { dx: -0.17, dy: -0.36, size: 14, tint: 0xffd966, dur: 1380, delay: 520, rot: 22, kind: '4pt' },
            { dx: 0.19, dy: 0.32, size: 15, tint: 0xfff3b8, dur: 1420, delay: 860, rot: -28, kind: '5pt' },
            { dx: -0.22, dy: 0.30, size: 13, tint: 0xffffff, dur: 1100, delay: 980, rot: 30, kind: '4pt' },
          ];
          const tabStarScale = Math.max(0.42, Math.min(1.15, activeTabH / 98));
          for (const st of starSpecs) {
            const texKey =
              st.kind === '5pt' && hasStar5
                ? 'magic_star_5pt'
                : hasStar4
                  ? 'magic_star_4pt'
                  : 'magic_star_5pt';
            const sx = tabCx + tabW * st.dx;
            const sy = tabCy + activeTabH * st.dy;
            const targetDim = st.size * tabStarScale;
            const starImg = scene.add
              .image(sx, sy, texKey)
              .setOrigin(0.5, 0.5)
              .setDisplaySize(targetDim, targetDim)
              .setTint(st.tint)
              .setAlpha(0.18);
            const fullScaleX = starImg.scaleX;
            const fullScaleY = starImg.scaleY;
            starImg.setScale(fullScaleX * 0.32, fullScaleY * 0.32);
            out.push(starImg);

            scene.tweens.add({
              targets: starImg,
              scaleX: fullScaleX * 1.12,
              scaleY: fullScaleY * 1.12,
              alpha: 1,
              angle: st.rot,
              y: sy - Math.max(2, 4.5 * tabStarScale),
              duration: st.dur,
              delay: st.delay,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut',
            });
            starImg.once(Phaser.GameObjects.Events.DESTROY, () => {
              scene.tweens.killTweensOf(starImg);
            });
          }
        }
      }
    }

    const hitH = Math.max(44, activeTabH);
    const hitW = Math.max(44, tabW);
    const tabZone = scene.add
      .zone(tabCx, panelY - activeTabH * 0.5, hitW, hitH)
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true });

    tabZone.on('pointerover', () => {
      if (tabIcon?.active && !isSelected) {
        tabIcon.setAlpha(1);
      }
    });
    tabZone.on('pointerout', () => {
      if (tabIcon?.active && !isSelected) {
        tabIcon.setAlpha(0.94);
      }
    });
    tabZone.on('pointerdown', () => {
      if (def.id === activeTab) return;
      onPlayClick(1.08);
      onSelectTab(def.id);
    });
    out.push(tabZone);
  }

  // -------------------------------------------------------------------------
  // 4. Panel Interior Content
  //    Active tab title ("Dragon's Flame" / "Драконье Пламя") matched 1-to-1 to
  //    reference image.png & character_win_example.jpg:
  //    left-aligned at panelX + 62, vertically centered in the 105px header band
  //    above Row 1, warm golden-yellow gradient, crisp dark teal-navy outline,
  //    and subtle drop shadow (stroke-only so the golden fill stays luminous).
  // -------------------------------------------------------------------------
  const padX = Math.max(12, Math.round(39 * uiScale));
  const bodyTop = panelY + Math.max(46, Math.round(105 * uiScale));
  const sectionFontPx = Math.max(20, Math.round(53 * uiScale));
  const sectionX = panelX + Math.round(62 * uiScale);
  const sectionCenterY = panelY + Math.round((bodyTop - panelY) * 0.54);
  const sectionTitle = scene.add
    .text(sectionX, sectionCenterY, activeTabDef.getTitle(language), {
      fontFamily: "'Baloo Cyrillic', sans-serif",
      fontStyle: '400',
      fontSize: `${sectionFontPx}px`,
      color: '#ffd17a',
      stroke: '#042a34',
      strokeThickness: Math.max(4, Math.round(sectionFontPx * 0.145)),
      padding: { x: 4, y: 6 },
    })
    .setOrigin(0, 0.5)
    .setShadow(
      0,
      Math.max(2, Math.round(sectionFontPx * 0.065)),
      'rgba(4, 34, 44, 0.82)',
      2,
      true,
      false
    );
  applyTextVerticalGradient(sectionTitle, [
    [0.0, '#ffea9c'],
    [0.48, '#ffd17a'],
    [1.0, '#f7b652'],
  ]);
  const maxSectionTitleW = Math.max(120, panelW - Math.round(96 * uiScale));
  if (sectionTitle.width > maxSectionTitleW) {
    sectionTitle.setScale(maxSectionTitleW / sectionTitle.width);
  }
  out.push(sectionTitle);
  const bodyBottom = panelY + panelH - Math.max(14, Math.round(31 * uiScale));
  const bodyH = Math.max(140, bodyBottom - bodyTop);
  const cardW = panelW - padX * 2;
  const cardLeft = panelX + padX;

  if (activeTab !== 'flame') {
    // 1-to-1 empty tab layout matching u4.jpeg:
    // Translucent panel backdrop only (no inner box), centered semi-transparent silver-white
    // item illustration, bold outlined gold heading, and smaller crisp white subtitle below.
    const centerX = panelX + panelW * 0.5;
    const artKey =
      activeTabDef.emptyArtKey && scene.textures.exists(activeTabDef.emptyArtKey)
        ? activeTabDef.emptyArtKey
        : activeTabDef.iconKey;

    if (scene.textures.exists(artKey)) {
      const usingEmptyArt = artKey === activeTabDef.emptyArtKey;
      const visW = usingEmptyArt ? (activeTabDef.emptyVisW ?? 512) : activeTabDef.visualW;
      const visH = usingEmptyArt ? (activeTabDef.emptyVisH ?? 512) : activeTabDef.visualH;
      const offX = usingEmptyArt ? (activeTabDef.emptyOffX ?? 0) : activeTabDef.visualOffsetX;
      const offY = usingEmptyArt ? (activeTabDef.emptyOffY ?? 0) : activeTabDef.visualOffsetY;

      // Match u4.jpeg amulet proportion inside the 959x726 panel body
      const targetMaxW = Math.min(cardW * 0.56, Math.round(360 * uiScale));
      const targetMaxH = Math.min(bodyH * 0.54, Math.round(310 * uiScale));
      const artScale = Math.min(targetMaxW / visW, targetMaxH / visH);
      const artCenterY = bodyTop + bodyH * 0.36;

      const artImg = scene.add
        .image(centerX - offX * artScale, artCenterY - offY * artScale, artKey)
        .setOrigin(0.5, 0.5)
        .setScale(artScale)
        .setAlpha(usingEmptyArt ? 0.78 : 0.42);
      out.push(artImg);

      // Gentle dreamy float on the placeholder illustration
      const floatAmp = Math.max(2, Math.round(3.5 * uiScale));
      scene.tweens.add({
        targets: artImg,
        y: artImg.y - floatAmp,
        duration: 2400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      artImg.once(Phaser.GameObjects.Events.DESTROY, () => {
        scene.tweens.killTweensOf(artImg);
      });
    }

    const emptyTitleStr = activeTabDef.getEmptyMessage
      ? activeTabDef.getEmptyMessage(language)
      : t.charComingSoon;
    const emptyTitlePx = Math.max(18, Math.round(45 * uiScale));
    const emptyTitleY = bodyTop + bodyH * 0.72;
    const maxTextW = Math.max(160, panelW - padX * 2);

    const emptyTitleText = scene.add
      .text(centerX, emptyTitleY, emptyTitleStr, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${emptyTitlePx}px`,
        color: '#ffd859',
        stroke: '#361806',
        strokeThickness: Math.max(3, Math.round(emptyTitlePx * 0.14)),
        align: 'center',
        padding: { x: 6, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setShadow(0, Math.max(2, Math.round(emptyTitlePx * 0.06)), 'rgba(20, 8, 2, 0.6)', 5, true, true);
    applyGoldTextGradient(emptyTitleText, '#fff49c', '#ffca45', '#e58817');
    if (emptyTitleText.width > maxTextW) {
      emptyTitleText.setScale(maxTextW / emptyTitleText.width);
    }
    out.push(emptyTitleText);

    const emptySubStr = activeTabDef.getEmptySubtitle
      ? activeTabDef.getEmptySubtitle(language)
      : '';
    if (emptySubStr) {
      const emptySubPx = Math.max(13, Math.round(30 * uiScale));
      const emptySubY = emptyTitleY + emptyTitlePx * 0.66 + Math.max(10, Math.round(14 * uiScale));
      const emptySubText = scene.add
        .text(centerX, emptySubY, emptySubStr, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${emptySubPx}px`,
          color: '#ffffff',
          stroke: '#1e2c3e',
          strokeThickness: Math.max(3, Math.round(emptySubPx * 0.16)),
          align: 'center',
          wordWrap: { width: maxTextW },
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5, 0.5)
        .setShadow(0, Math.max(1, Math.round(emptySubPx * 0.07)), 'rgba(8, 16, 26, 0.65)', 4, true, true);
      if (emptySubText.width > maxTextW) {
        emptySubText.setScale(maxTextW / emptySubText.width);
      }
      out.push(emptySubText);
    }

    return out;
  }

  // -------------------------------------------------------------------------
  // 5. Dragon's Flame Parameter Rows (4 visible at once, scrollable if > 4)
  // -------------------------------------------------------------------------
  const rowCount = FLAME_UPGRADE_DEFS.length;
  const rowGap = Math.max(8, Math.round(23 * uiScale));
  const rowH = (bodyH - rowGap * (VISIBLE_ROWS - 1)) / VISIBLE_ROWS;

  const coinTexKey = scene.textures.exists('selector_coin_icon')
    ? 'selector_coin_icon'
    : 'hud_coin';

  const listContainer = scene.add.container(0, 0);
  const totalContentH = rowCount * rowH + Math.max(0, rowCount - 1) * rowGap;
  const maxScroll = Math.max(0, totalContentH - bodyH);

  for (let idx = 0; idx < rowCount; idx++) {
    const def = FLAME_UPGRADE_DEFS[idx];
    const level = Phaser.Math.Clamp(upgrades[def.id] ?? 0, 0, MAX_FLAME_UPGRADE_LEVEL);
    const isMaxed = level >= MAX_FLAME_UPGRADE_LEVEL;
    const cost = getFlameUpgradeNextCost(def.id, level);
    const canAfford = !isMaxed && cost !== null && coins >= cost;

    const rowTop = bodyTop + idx * (rowH + rowGap);
    const rowCy = rowTop + rowH * 0.5;
    const rowRight = cardLeft + cardW;

    // Row Card Background (uploaded win_parametr_back.png aligned by its 880x130 card body)
    if (scene.textures.exists('char_win_parametr_back')) {
      const rowScaleX = cardW / ROW_BODY_W;
      const rowScaleY = rowH / ROW_BODY_H;
      const rowBg = scene.add
        .image(
          cardLeft - ROW_BODY_X * rowScaleX,
          rowTop - ROW_BODY_Y * rowScaleY,
          'char_win_parametr_back'
        )
        .setOrigin(0, 0)
        .setDisplaySize(ROW_SRC_W * rowScaleX, ROW_SRC_H * rowScaleY);
      listContainer.add(rowBg);
    }

    // ---- Left Column: Illustrated Icon + Value Pill Badge ----
    const iconColW = Math.max(66, Math.round(156 * uiScale));
    const iconCx = cardLeft + Math.round(78 * uiScale);
    const iconCy = rowCy - Math.round(1 * uiScale);

    if (scene.textures.exists(def.iconKey)) {
      const iconImg = scene.add.image(iconCx, iconCy, def.iconKey).setOrigin(0.5, 0.5);
      // Uploaded flame_icon_01..04_parametr.png have ~10% transparent padding around artwork
      const maxIconDim = Math.min(rowH * 1.05, iconColW * 0.88);
      const sc = maxIconDim / Math.max(iconImg.width || 1024, iconImg.height || 1024);
      iconImg.setScale(sc);
      listContainer.add(iconImg);
    }

    // Format current value pill string (levels 0..5) matching character_win_example.jpg
    const currDisplay = def.displayValues[level];
    let valueStr: string;
    if (def.id === 'reload') {
      valueStr = `${formatReloadSeconds(currDisplay, language)} ${t.charUnitSec}`;
    } else if (def.id === 'range') {
      valueStr = `${currDisplay} ${t.charUnitMeter}`;
    } else if (def.id === 'speed') {
      valueStr = `${currDisplay}%`;
    } else {
      valueStr = `${currDisplay}`;
    }

    // Current-value pill backdrop using uploaded current_parametr.png (79x42 native)
    const pillW = Math.max(44, Math.round(79 * uiScale));
    const pillH = Math.max(23, Math.round(42 * uiScale));
    const pillCx = cardLeft + Math.round(112 * uiScale);
    const pillCy = rowTop + Math.round(rowH * (104 / 130));

    if (scene.textures.exists('char_current_parametr')) {
      const pillBg = scene.add
        .image(pillCx, pillCy, 'char_current_parametr')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(pillW, pillH);
      listContainer.add(pillBg);
    } else {
      const pillGfx = scene.add.graphics();
      pillGfx.fillStyle(0xffffff, 0.96);
      pillGfx.fillRoundedRect(pillCx - pillW * 0.5, pillCy - pillH * 0.5, pillW, pillH, pillH * 0.5);
      pillGfx.lineStyle(Math.max(1.2, 2 * uiScale), 0x5c75a8, 0.9);
      pillGfx.strokeRoundedRect(pillCx - pillW * 0.5, pillCy - pillH * 0.5, pillW, pillH, pillH * 0.5);
      listContainer.add(pillGfx);
    }

    const pillFontPx = Math.max(11, Math.round(21 * uiScale));
    const pillText = scene.add
      .text(pillCx, pillCy - Math.max(0.5, Math.round(1.5 * uiScale)), valueStr, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${pillFontPx}px`,
        color: '#071647',
        padding: { x: 2, y: 1 },
      })
      .setOrigin(0.5, 0.5);
    const maxPillTextW = pillW * 0.82;
    if (pillText.width > maxPillTextW) {
      pillText.setScale(maxPillTextW / pillText.width);
    }
    listContainer.add(pillText);

    // ---- Right Column Dimensions (reserved before middle column, preserving 217x87 native ratio) ----
    const btnAspect = 217 / 87;
    let btnW = Math.max(92, Math.round(217 * uiScale));
    let btnH = Math.round(btnW / btnAspect);
    const maxBtnH = Math.max(38, rowH - Math.max(10, Math.round(16 * uiScale)));
    if (btnH > maxBtnH) {
      btnH = maxBtnH;
      btnW = Math.round(btnH * btnAspect);
    }
    const btnRightPad = Math.max(12, Math.round(24 * uiScale));
    const btnCx = rowRight - btnRightPad - btnW * 0.5;
    const btnLeft = btnCx - btnW * 0.5;

    // ---- Middle Column: Title, Upgrade Subtitle, 5-Segment Bar ----
    // Aligned 1-to-1 with character_win_example.jpg (x=1112 in 1920x1080 -> cardLeft + 173)
    const midLeft = cardLeft + Math.round(173 * uiScale);
    const midRight = btnLeft - Math.max(10, Math.round(18 * uiScale));
    const midW = Math.max(100, midRight - midLeft);

    const rowTitleStr =
      def.id === 'reload'
        ? t.charReloadTitle
        : def.id === 'range'
          ? t.charRangeTitle
          : def.id === 'speed'
            ? t.charSpeedTitle
            : t.charPowerTitle;

    const titlePx = Math.max(14, Math.round(33 * uiScale));
    const rowTitle = scene.add
      .text(midLeft, rowTop + Math.round(rowH * (12 / 130)), rowTitleStr, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${titlePx}px`,
        color: '#05124d',
        padding: { x: 1, y: 1 },
      })
      .setOrigin(0, 0);
    if (rowTitle.width > midW) {
      rowTitle.setScale(midW / rowTitle.width);
    }
    listContainer.add(rowTitle);

    // Subtitle ("Upgrade: Max" / "Upgrade: + 15 m range" / "Улучшение: + 15 м дальности")
    const subPx = Math.max(11, Math.round(24 * uiScale));
    const subY = rowTop + Math.round(rowH * (49 / 130));

    let deltaStr = '';
    if (isMaxed) {
      deltaStr = t.charUpgradeMax;
    } else {
      const nextDisplay = def.displayValues[level + 1];
      if (def.id === 'reload') {
        const diff = Math.max(0.1, currDisplay - nextDisplay);
        deltaStr = t.charUpgradeReloadDelta(diff.toFixed(1));
      } else if (def.id === 'range') {
        deltaStr = t.charUpgradeRangeDelta(Math.round(nextDisplay - currDisplay));
      } else if (def.id === 'speed') {
        deltaStr = t.charUpgradeSpeedDelta(Math.round(nextDisplay - currDisplay));
      } else {
        deltaStr = t.charUpgradePowerDelta(Math.round(nextDisplay - currDisplay));
      }
    }

    const prefixText = scene.add
      .text(midLeft, subY, t.charUpgradePrefix, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${subPx}px`,
        color: '#0d1e54',
        padding: { x: 1, y: 1 },
      })
      .setOrigin(0, 0);
    const valueText = scene.add
      .text(midLeft + prefixText.width, subY, deltaStr, {
        fontFamily: "'Baloo Cyrillic', sans-serif",
        fontStyle: '400',
        fontSize: `${subPx}px`,
        color: '#1e8226',
        padding: { x: 1, y: 1 },
      })
      .setOrigin(0, 0);
    const totalSubW = prefixText.width + valueText.width;
    if (totalSubW > midW) {
      const sc = midW / totalSubW;
      prefixText.setScale(sc);
      valueText.setScale(sc).setX(midLeft + prefixText.width * sc);
    }
    listContainer.add([prefixText, valueText]);

    // 5-Segment Progress Bar (sliced green/gray cells from win_parametr_slot.png)
    const segCount = MAX_FLAME_UPGRADE_LEVEL;
    const barW = Math.min(midW, Math.round(SLOT_STRIP_W * uiScale));
    const slotScale = barW / SLOT_STRIP_W;
    const segW = SLOT_CELL_W * slotScale;
    const segH = SLOT_CELL_H * slotScale;
    const segStep = (barW - segW) / Math.max(1, segCount - 1);
    const barY = rowTop + Math.round(rowH * (85 / 130));

    for (let sIdx = 0; sIdx < segCount; sIdx++) {
      const sx = midLeft + sIdx * segStep;
      const filled = sIdx < level;
      const slotKey = filled ? 'char_slot_filled' : 'char_slot_empty';
      if (scene.textures.exists(slotKey)) {
        const slotImg = scene.add
          .image(sx, barY, slotKey)
          .setOrigin(0, 0)
          .setDisplaySize(segW, segH);
        listContainer.add(slotImg);
      }
    }

    // Celebration flash on newly filled segment after purchase
    if (justUpgradedId === def.id && level >= 1) {
      const newSegX = midLeft + (level - 1) * segStep + segW * 0.5;
      const newSegY = barY + segH * 0.5;
      const flashRect = scene.add
        .rectangle(newSegX, newSegY, segW + 6, segH + 6, 0xfff39c, 0.88)
        .setOrigin(0.5, 0.5);
      listContainer.add(flashRect);
      scene.tweens.add({
        targets: flashRect,
        alpha: 0,
        scaleX: 1.28,
        scaleY: 1.55,
        duration: 380,
        ease: 'Quad.easeOut',
        onComplete: () => {
          if (flashRect.active) flashRect.destroy();
        },
      });
    }

    // ---- Right Column: Action Button or Maxed Checkmark ----
    if (isMaxed) {
      const checkContainer = scene.add.container(btnCx, rowCy);
      if (scene.textures.exists('char_check')) {
        const checkImg = scene.add.image(0, 0, 'char_check').setOrigin(0.5, 0.5);
        const checkScale = Math.min(
          btnW / Math.max(1, checkImg.width),
          (rowH * 0.72) / Math.max(1, checkImg.height),
          btnW / 217
        );
        checkImg.setScale(checkScale);
        checkContainer.add(checkImg);
      }
      listContainer.add(checkContainer);

      // Juicy animated entrance when the 5th (final) level was just purchased
      if (justUpgradedId === def.id) {
        checkContainer.setScale(0.1).setRotation(-0.35).setAlpha(0);
        scene.tweens.add({
          targets: checkContainer,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          alpha: 1,
          duration: 460,
          ease: 'Back.easeOut',
        });

        if (scene.textures.exists('sparkle_px')) {
          const sparkAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
          for (const ang of sparkAngles) {
            const dist = Math.max(20, Math.round(42 * uiScale));
            const sp = scene.add
              .image(btnCx, rowCy, 'sparkle_px')
              .setScale(Math.max(0.45, 0.85 * uiScale))
              .setBlendMode(Phaser.BlendModes.ADD)
              .setAlpha(0.95);
            listContainer.add(sp);
            scene.tweens.add({
              targets: sp,
              x: btnCx + Math.cos(ang) * dist,
              y: rowCy + Math.sin(ang) * dist,
              scaleX: 0.1,
              scaleY: 0.1,
              alpha: 0,
              duration: 520,
              ease: 'Cubic.easeOut',
              onComplete: () => {
                if (sp.active) sp.destroy();
              },
            });
          }
        }
      }
    } else if (cost !== null) {
      const btnContainer = scene.add.container(btnCx, rowCy);
      const btnParts: Phaser.GameObjects.GameObject[] = [];

      const btnTexKey = canAfford ? 'char_btn_buy' : 'char_btn_no_money';
      if (scene.textures.exists(btnTexKey)) {
        const btnImg = scene.add
          .image(0, 0, btnTexKey)
          .setOrigin(0.5, 0.5)
          .setDisplaySize(btnW, btnH);
        btnParts.push(btnImg);
      }

      // char_btn_coin shares the exact 217x87 canvas of char_btn_buy / char_btn_no_money
      // with the coin pre-aligned at (22..83, 12..75) for a 1-to-1 pixel overlay.
      if (scene.textures.exists('char_btn_coin')) {
        const coinImg = scene.add
          .image(0, 0, 'char_btn_coin')
          .setOrigin(0.5, 0.5)
          .setDisplaySize(btnW, btnH);
        btnParts.push(coinImg);
      } else if (scene.textures.exists(coinTexKey)) {
        const coinSize = Math.round(btnH * 0.68);
        const coinX = -btnW * 0.5 + Math.max(14, Math.round(btnH * 0.54));
        const coinImg = scene.add.image(coinX, 0, coinTexKey).setOrigin(0.5, 0.5);
        const cScale = coinSize / Math.max(coinImg.width || 64, coinImg.height || 64);
        coinImg.setScale(cScale);
        btnParts.push(coinImg);
      }

      const costFontPx = Math.max(15, Math.round(btnH * 0.45));
      const costLeft = -btnW * 0.5 + btnW * (86 / 217);
      const costRight = btnW * 0.5 - btnW * (18 / 217);
      const costAvailW = Math.max(32, costRight - costLeft);
      const costText = scene.add
        .text((costLeft + costRight) * 0.5, -Math.max(0.5, btnH * 0.015), `${cost}`, {
          fontFamily: "'Baloo Cyrillic', sans-serif",
          fontStyle: '400',
          fontSize: `${costFontPx}px`,
          color: '#ffffff',
          padding: { x: 2, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setShadow(0, Math.max(1, Math.round(btnH * 0.025)), 'rgba(0, 0, 0, 0.48)', 3, false, true);
      if (costText.width > costAvailW) {
        costText.setScale(costAvailW / costText.width);
      }
      btnParts.push(costText);

      const hitZone = scene.add
        .zone(0, 0, Math.max(44, btnW), Math.max(44, btnH))
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true });
      btnParts.push(hitZone);

      let pressed = false;
      hitZone.on('pointerover', () => {
        if (pressed || !btnContainer.active) return;
        scene.tweens.killTweensOf(btnContainer);
        scene.tweens.add({
          targets: btnContainer,
          scaleX: canAfford ? 1.04 : 1.02,
          scaleY: canAfford ? 1.04 : 1.02,
          duration: 90,
          ease: 'Quad.easeOut',
        });
      });
      hitZone.on('pointerout', () => {
        pressed = false;
        if (!btnContainer.active) return;
        scene.tweens.killTweensOf(btnContainer);
        scene.tweens.add({
          targets: btnContainer,
          scaleX: 1,
          scaleY: 1,
          x: btnCx,
          duration: 90,
          ease: 'Quad.easeOut',
        });
      });
      hitZone.on('pointerdown', () => {
        if (!btnContainer.active) return;
        pressed = true;
        scene.tweens.killTweensOf(btnContainer);
        btnContainer.setScale(0.92);
      });
      hitZone.on('pointerup', () => {
        if (!pressed) return;
        pressed = false;
        if (!btnContainer.active) return;
        scene.tweens.killTweensOf(btnContainer);

        if (!canAfford) {
          onPlayWarning();
          btnContainer.setX(btnCx);
          scene.tweens.add({
            targets: btnContainer,
            scaleX: 1,
            scaleY: 1,
            duration: 140,
            ease: 'Back.easeOut',
          });
          scene.tweens.add({
            targets: btnContainer,
            x: btnCx - Math.max(3, 5 * uiScale),
            duration: 45,
            yoyo: true,
            repeat: 2,
            ease: 'Sine.easeInOut',
            onComplete: () => {
              if (btnContainer.active) btnContainer.setX(btnCx);
            },
          });
          spawnFloatingCoinWarning(
            scene,
            btnCx,
            rowCy + listContainer.y - btnH * 0.62,
            t.charNotEnoughCoins,
            uiScale,
            panelX + panelW - 8,
            panelX + 8
          );
          return;
        }

        btnContainer.setScale(1);
        onBuyFlameUpgrade(def.id);
      });

      btnContainer.add(btnParts);
      listContainer.add(btnContainer);
    }
  }

  out.push(listContainer);

  // Scroll support when a tab has more than VISIBLE_ROWS (4) parameters
  if (maxScroll > 0) {
    const maskGfx = scene.make.graphics({}, false);
    maskGfx.fillStyle(0xffffff, 1);
    maskGfx.fillRect(cardLeft - 4, bodyTop - 2, cardW + 8, bodyH + 4);
    const geomMask = maskGfx.createGeometryMask();
    listContainer.setMask(geomMask);

    const trackW = Math.max(4, Math.round(6 * uiScale));
    const trackX = cardLeft + cardW + Math.max(4, Math.round(8 * uiScale));
    const thumbH = Math.max(28, (bodyH / totalContentH) * bodyH);
    const scrollBarGfx = scene.add.graphics();
    const redrawScrollbar = (scrollY: number): void => {
      if (!scrollBarGfx.active) return;
      scrollBarGfx.clear();
      scrollBarGfx.fillStyle(0x2d4d6b, 0.22);
      scrollBarGfx.fillRoundedRect(trackX, bodyTop, trackW, bodyH, trackW * 0.5);
      const frac = maxScroll > 0 ? scrollY / maxScroll : 0;
      const thumbY = bodyTop + frac * (bodyH - thumbH);
      scrollBarGfx.fillStyle(0xffffff, 0.78);
      scrollBarGfx.fillRoundedRect(trackX, thumbY, trackW, thumbH, trackW * 0.5);
    };
    let scrollY = 0;
    redrawScrollbar(0);
    out.push(scrollBarGfx);

    const applyScroll = (nextY: number): void => {
      scrollY = Phaser.Math.Clamp(nextY, 0, maxScroll);
      listContainer.setY(-scrollY);
      redrawScrollbar(scrollY);
    };

    const onWheel = (
      pointer: Phaser.Input.Pointer,
      _gameObjects: Phaser.GameObjects.GameObject[],
      _dx: number,
      dy: number
    ): void => {
      if (
        pointer.x >= panelX &&
        pointer.x <= panelX + panelW &&
        pointer.y >= bodyTop &&
        pointer.y <= bodyBottom
      ) {
        applyScroll(scrollY + dy * 0.45);
      }
    };
    scene.input.on('wheel', onWheel);

    listContainer.once(Phaser.GameObjects.Events.DESTROY, () => {
      scene.input.off('wheel', onWheel);
      maskGfx.destroy();
    });
  }

  return out;
}
