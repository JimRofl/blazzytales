import Phaser from 'phaser';

export const MAX_RENDER_DPR = 3;

let currentDpr = 1;
let logicalWidth = 1280;
let logicalHeight = 720;

export function computeRenderDpr(): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(Math.max(window.devicePixelRatio || 1, 1), MAX_RENDER_DPR);
}

export function getRenderDpr(): number {
  return currentDpr;
}

export function getTextResolution(): number {
  return Math.max(2, Math.ceil(currentDpr));
}

export function setDisplayMetrics(cssW: number, cssH: number, dpr: number): void {
  logicalWidth = Math.max(1, Math.round(cssW));
  logicalHeight = Math.max(1, Math.round(cssH));
  currentDpr = Math.min(Math.max(dpr || 1, 1), MAX_RENDER_DPR);
}

export function getLogicalSize(scene: Phaser.Scene): { width: number; height: number; dpr: number } {
  const dpr = currentDpr || 1;
  const width = logicalWidth > 0 ? logicalWidth : Math.max(1, Math.round(scene.scale.width / dpr));
  const height = logicalHeight > 0 ? logicalHeight : Math.max(1, Math.round(scene.scale.height / dpr));
  return { width, height, dpr };
}

/**
 * Configures an orthographic UI/overlay camera (BootScene, HudScene) so that
 * logical CSS-pixel coordinates (0..width, 0..height) render 1:1 into the full
 * native DPR backing buffer (width*dpr x height*dpr) at maximum sharpness.
 */
export function syncUiCamera(scene: Phaser.Scene): { width: number; height: number; dpr: number } {
  const { width, height, dpr } = getLogicalSize(scene);
  const cam = scene.cameras.main;
  if (cam) {
    cam.setZoom(dpr);
    cam.centerOn(width * 0.5, height * 0.5);
  }
  return { width, height, dpr };
}

export const BG_SAFE_WIDTH = 1920;
export const BG_SAFE_HEIGHT = 1080;

/**
 * Computes the uniform scale for a 2600x1440 background designed around a
 * central 1920x1080 safe zone so that:
 * - The background always covers the entire viewport with zero black bars.
 * - On any landscape aspect ratio (4:3 iPad, 16:9 desktop, 20:9 mobile, etc.),
 *   the central 1920x1080 safe zone remains visible inside the viewport.
 */
export function computeSafeZoneCoverScale(
  vw: number,
  vh: number,
  imgW: number,
  imgH: number
): number {
  const safeImgW = Math.max(1, imgW);
  const safeImgH = Math.max(1, imgH);
  const coverScale = Math.max(vw / safeImgW, vh / safeImgH);
  if (safeImgW > BG_SAFE_WIDTH && safeImgH > BG_SAFE_HEIGHT) {
    const safeContainScale = Math.min(vw / BG_SAFE_WIDTH, vh / BG_SAFE_HEIGHT);
    return Math.max(coverScale, safeContainScale);
  }
  return coverScale;
}

export interface ViewportSafeInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export function getViewportSafeInsets(): ViewportSafeInsets {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }
  const style = window.getComputedStyle(document.documentElement);
  const parse = (prop: string): number => {
    const val = parseFloat(style.getPropertyValue(prop));
    return Number.isFinite(val) && val > 0 ? val : 0;
  };
  return {
    top: parse('--sat'),
    right: parse('--sar'),
    bottom: parse('--sab'),
    left: parse('--sal'),
  };
}
