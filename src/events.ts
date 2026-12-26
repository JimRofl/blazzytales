import EventEmitter from 'eventemitter3';
import type { FlameUpgradeId, HudState } from './types';

export interface GameEvents {
  'hud:update': (state: HudState) => void;
  'hud:toast': (message: string, color?: string) => void;
  'hud:cooldown': (remaining: number, max: number) => void;
  'hud:key-fly': (screenX: number, screenY: number) => void;
  'hud:coin-fly': (screenX: number, screenY: number, amount: number) => void;
  'hud:level-intro': (levelId: number, episodeNum?: number) => void;
  'ui:start': () => void;
  'ui:open-selector': () => void;
  'ui:open-settings': () => void;
  'ui:open-stories': () => void;
  'ui:open-dungeon': () => void;
  'ui:open-character': () => void;
  'ui:back-to-title': () => void;
  'ui:exit-to-selector': () => void;
  'ui:select-level': (levelIndex: number) => void;
  'ui:select-episode': (episodeIndex: number) => void;
  'ui:change-episode': (delta: number) => void;
  'ui:next-level': () => void;
  'ui:restart-game': () => void;
  'ui:resume': () => void;
  'ui:toggle-pause': () => void;
  'ui:open-level-settings': () => void;
  'ui:close-level-settings': () => void;
  'ui:set-music-volume': (volume: number) => void;
  'ui:set-sfx-volume': (volume: number) => void;
  'ui:toggle-mute': () => void;
  'ui:reset-progress': () => void;
  'ui:unlock-all-levels': () => void;
  'ui:complete-all-levels': () => void;
  'ui:unlock-all-orbs': () => void;
  'ui:toggle-language': () => void;
  'ui:unlock-audio': () => void;
  'ui:fire-flame': () => void;
  'ui:cheat-delta': (kind: 'heart' | 'star' | 'coin', delta: number) => void;
  'ui:dungeon-puzzle-delta': (delta: number) => void;
  'ui:dungeon-puzzle-complete': () => void;
  'ui:dungeon-door-opened': () => void;
  'ui:dungeon-sword-claimed': () => void;
  'hud:dungeon-open-board': () => void;
  'hud:dungeon-set-stage': (stage: string) => void;
  'ui:chest-opened': (episodeIndex: number) => void;
  'ui:buy-flame-upgrade': (id: FlameUpgradeId) => void;
}

export const gameBus = new EventEmitter<GameEvents>();
