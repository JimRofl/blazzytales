import EventEmitter from 'eventemitter3';
import type { HudState } from './types';

export interface GameEvents {
  'hud:update': (state: HudState) => void;
  'hud:toast': (message: string, color?: string) => void;
  'hud:cooldown': (remaining: number, max: number) => void;
  'hud:key-fly': (screenX: number, screenY: number) => void;
  'ui:start': () => void;
  'ui:open-selector': () => void;
  'ui:open-settings': () => void;
  'ui:back-to-title': () => void;
  'ui:exit-to-selector': () => void;
  'ui:select-level': (levelIndex: number) => void;
  'ui:next-level': () => void;
  'ui:restart-game': () => void;
  'ui:resume': () => void;
  'ui:toggle-pause': () => void;
  'ui:toggle-mute': () => void;
  'ui:reset-progress': () => void;
  'ui:unlock-all-levels': () => void;
  'ui:toggle-language': () => void;
  'ui:unlock-audio': () => void;
  'ui:fire-flame': () => void;
}

export const gameBus = new EventEmitter<GameEvents>();
