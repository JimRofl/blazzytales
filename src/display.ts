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
