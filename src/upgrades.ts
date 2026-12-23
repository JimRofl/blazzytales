import type { FlameStats, FlameUpgradeId, FlameUpgrades } from './types';

export const MAX_FLAME_UPGRADE_LEVEL = 5;

export const DEFAULT_FLAME_UPGRADES: FlameUpgrades = {
  reload: 0,
  range: 0,
  speed: 0,
  power: 0,
};

export const FLAME_UPGRADE_COSTS: readonly [number, number, number, number, number] = [
  25, 75, 200, 500, 1200,
];

export interface FlameUpgradeDef {
  id: FlameUpgradeId;
  iconKey: string;
  /** Gameplay stat values indexed 0..5 (for levels 0..5). */
  values: readonly [number, number, number, number, number, number];
  /** Display values indexed 0..5 (for levels 0..5). */
  displayValues: readonly [number, number, number, number, number, number];
  /** Coin cost to upgrade from level idx to idx+1, indexed 0..4. */
  costs: readonly [number, number, number, number, number];
}

export const FLAME_UPGRADE_DEFS: readonly FlameUpgradeDef[] = [
  {
    id: 'reload',
    iconKey: 'char_icon_reload',
    // Cooldown in seconds: 3.0 -> 2.5 -> 2.0 -> 1.5 -> 1.0 -> 0.5
    values: [3.0, 2.5, 2.0, 1.5, 1.0, 0.5],
    displayValues: [3, 2.5, 2, 1.5, 1, 0.5],
    costs: FLAME_UPGRADE_COSTS,
  },
  {
    id: 'range',
    iconKey: 'char_icon_range',
    // Gameplay range in px scaled proportionally from base 25m = 152px to 100m = 608px
    values: [152, 243, 334, 426, 517, 608],
    displayValues: [25, 40, 55, 70, 85, 100],
    costs: FLAME_UPGRADE_COSTS,
  },
  {
    id: 'speed',
    iconKey: 'char_icon_speed',
    // Gameplay speed in px/s scaled proportionally from base 50% = 145px/s to 100% = 290px/s
    values: [145, 174, 203, 232, 261, 290],
    displayValues: [50, 60, 70, 80, 90, 100],
    costs: FLAME_UPGRADE_COSTS,
  },
  {
    id: 'power',
    iconKey: 'char_icon_power',
    // Gameplay damage per hit: 1 -> 2 (+1) -> 3 (+1) -> 5 (+2) -> 7 (+2) -> 10 (+3)
    values: [1, 2, 3, 5, 7, 10],
    displayValues: [1, 2, 3, 5, 7, 10],
    costs: FLAME_UPGRADE_COSTS,
  },
];

export function sanitizeFlameUpgrades(raw: Partial<FlameUpgrades> | null | undefined): FlameUpgrades {
  const clamp = (v: unknown): number => {
    if (typeof v !== 'number' || !Number.isFinite(v)) return 0;
    return Math.max(0, Math.min(MAX_FLAME_UPGRADE_LEVEL, Math.floor(v)));
  };
  return {
    reload: clamp(raw?.reload),
    range: clamp(raw?.range),
    speed: clamp(raw?.speed),
    power: clamp(raw?.power),
  };
}

export function getFlameUpgradeDef(id: FlameUpgradeId): FlameUpgradeDef {
  const def = FLAME_UPGRADE_DEFS.find((item) => item.id === id);
  return def ?? FLAME_UPGRADE_DEFS[0];
}

export function getFlameUpgradeNextCost(id: FlameUpgradeId, currentLevel: number): number | null {
  const def = getFlameUpgradeDef(id);
  const clamped = Math.max(0, Math.min(MAX_FLAME_UPGRADE_LEVEL, Math.floor(currentLevel)));
  if (clamped >= MAX_FLAME_UPGRADE_LEVEL) return null;
  return def.costs[clamped] ?? null;
}

export function computeFlameStatsFromUpgrades(upgrades: FlameUpgrades): FlameStats {
  const safe = sanitizeFlameUpgrades(upgrades);
  const reloadDef = getFlameUpgradeDef('reload');
  const rangeDef = getFlameUpgradeDef('range');
  const speedDef = getFlameUpgradeDef('speed');
  const powerDef = getFlameUpgradeDef('power');
  return {
    cooldown: reloadDef.values[safe.reload],
    range: rangeDef.values[safe.range],
    speed: speedDef.values[safe.speed],
    damage: powerDef.values[safe.power],
  };
}
