export interface EarthPlatformDef {
  x: number; // center X
  y: number; // top grass surface Y
  blocks: number; // number of 120px earth blocks wide
  isStartPlatform?: boolean;
}

export interface MovingPlatformDef {
  x: number;
  y: number;
  endX: number;
  endY: number;
  speed: number; // px/s
}

export interface MushroomDef {
  x: number;
  y: number; // bottom stem Y (sits on top of platform Y)
  bounceVy?: number;
}

export interface HedgehogDef {
  x: number;
  y: number; // feet Y (top of platform)
  minX: number;
  maxX: number;
  speed: number;
}

export interface BatDef {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  ampY?: number;
  freqY?: number;
}

export interface BossDef {
  name: string;
  x: number;
  y: number; // hooves Y (top of arena platform)
  minX: number;
  maxX: number;
  maxHp: number;
  chargeSpeed: number;
  triggerX: number;
}

export interface RockDropperDef {
  x: number;
  spawnY: number; // top Y where rock spawns
  warnY: number; // world Y where warning badge shows if camera is nearby
  intervalSec: number;
  initialDelaySec: number;
  fallSpeed?: number;
}

export interface PointDef {
  x: number;
  y: number;
}

export interface LevelBackgroundDef {
  type: 'image' | 'parallax';
  key: string;
  tint?: number;
  overlayColor?: number;
  overlayAlpha?: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  worldWidth: number;
  worldHeight: number;
  background: LevelBackgroundDef;
  spawn: PointDef;
  spawnFacing?: 1 | -1;
  keyPos: PointDef;
  keyFromBoss?: boolean;
  doorPos: PointDef; // bottom-center resting on platform top
  checkpoints: PointDef[];
  platforms: EarthPlatformDef[];
  movingPlatforms: MovingPlatformDef[];
  mushrooms: MushroomDef[];
  hedgehogs: HedgehogDef[];
  bats: BatDef[];
  rockDroppers: RockDropperDef[];
  stars: PointDef[];
  boss?: BossDef;
}

const BLOCK_SPAN = 118;

function halfWidthOf(blocks: number): number {
  return (blocks * BLOCK_SPAN + 6) * 0.5;
}

function hogOn(
  plat: EarthPlatformDef,
  speed: number,
  insetLeft = 28,
  insetRight = 28
): HedgehogDef {
  const hw = halfWidthOf(plat.blocks);
  const minX = Math.round(plat.x - hw + insetLeft);
  const maxX = Math.round(plat.x + hw - insetRight);
  return {
    x: Math.round((minX + maxX) * 0.5),
    y: plat.y,
    minX,
    maxX,
    speed,
  };
}

function batAt(
  x: number,
  y: number,
  span: number,
  speed: number,
  worldWidth: number,
  ampY = 22,
  freqY = 3.2
): BatDef {
  return {
    x,
    y,
    minX: Math.max(110, x - span),
    maxX: Math.min(worldWidth - 110, x + span),
    speed,
    ampY,
    freqY,
  };
}

function rockAbove(
  x: number,
  platY: number,
  intervalSec: number,
  initialDelaySec: number,
  fallSpeed: number,
  dropDist = 330
): RockDropperDef {
  return {
    x,
    spawnY: Math.max(24, platY - dropDist),
    warnY: Math.max(72, platY - Math.round(dropDist * 0.68)),
    intervalSec,
    initialDelaySec,
    fallSpeed,
  };
}

// LEVEL 1: Classic Left -> Right Gentle Horizontal Meadow (Difficulty 1/8)
function buildLevel1(): LevelDef {
  const worldWidth = 4450;
  const worldHeight = 980;
  const p0: EarthPlatformDef = { x: 220, y: 830, blocks: 3 };
  const p1: EarthPlatformDef = { x: 560, y: 775, blocks: 2 };
  const p2: EarthPlatformDef = { x: 890, y: 715, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1225, y: 760, blocks: 2 };
  const p4: EarthPlatformDef = { x: 1810, y: 690, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2140, y: 625, blocks: 2 };
  const p6: EarthPlatformDef = { x: 2480, y: 460, blocks: 3 }; // Checkpoint
  const p7: EarthPlatformDef = { x: 2830, y: 520, blocks: 2 };
  const p8: EarthPlatformDef = { x: 3170, y: 595, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 3210, y: 415, blocks: 2 };
  const p9: EarthPlatformDef = { x: 3745, y: 540, blocks: 2 };
  const p10: EarthPlatformDef = { x: 4100, y: 490, blocks: 3 };

  // Star branches
  const s1Step: EarthPlatformDef = { x: 1035, y: 625, blocks: 1 };
  const s1Perch: EarthPlatformDef = { x: 1170, y: 540, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 2460, y: 285, blocks: 1 };
  const s3Step: EarthPlatformDef = { x: 3840, y: 445, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 3990, y: 355, blocks: 1 };

  return {
    id: 1,
    name: 'Уровень 1: Тихая полянка',
    subtitle: 'Классический путь слева направо: собери ключ и открой дверь',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_forest_green' },
    spawn: { x: 160, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 4160, y: p10.y },
    checkpoints: [{ x: p6.x, y: p6.y }],
    platforms: [p0, p1, p2, p3, p4, p5, p6, p7, p8, pKey, p9, p10, s1Step, s1Perch, s2Perch, s3Step, s3Perch],
    movingPlatforms: [
      { x: 1455, y: 745, endX: 1580, endY: 705, speed: 76 },
      { x: 3400, y: 585, endX: 3515, endY: 550, speed: 80 },
    ],
    mushrooms: [
      { x: 2210, y: p5.y, bounceVy: -840 },
      { x: 3170, y: p8.y, bounceVy: -845 },
      { x: 2350, y: p6.y, bounceVy: -850 },
    ],
    hedgehogs: [hogOn(p2, 56), hogOn(p4, 60), hogOn(p7, 62), hogOn(p9, 64)],
    bats: [],
    rockDroppers: [],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 2: Vertical Bottom -> Top Canopy Tower Climb (Difficulty 2/8)
function buildLevel2(): LevelDef {
  const worldWidth = 1560;
  const worldHeight = 3100;
  const p0: EarthPlatformDef = { x: 780, y: 2940, blocks: 4 };
  const p1: EarthPlatformDef = { x: 420, y: 2855, blocks: 2 };
  const p2: EarthPlatformDef = { x: 260, y: 2770, blocks: 2 };
  const p3: EarthPlatformDef = { x: 460, y: 2595, blocks: 2 };
  const p4: EarthPlatformDef = { x: 810, y: 2515, blocks: 2 };
  const p5: EarthPlatformDef = { x: 1160, y: 2430, blocks: 2 };
  const p6: EarthPlatformDef = { x: 1000, y: 2245, blocks: 3 }; // Checkpoint 1
  const p7: EarthPlatformDef = { x: 460, y: 1975, blocks: 2 };
  const p8: EarthPlatformDef = { x: 780, y: 1890, blocks: 2 };
  const p9: EarthPlatformDef = { x: 1100, y: 1805, blocks: 2 };
  const p10: EarthPlatformDef = { x: 940, y: 1620, blocks: 2 };
  const p11: EarthPlatformDef = { x: 610, y: 1535, blocks: 2 };
  const p12: EarthPlatformDef = { x: 330, y: 1450, blocks: 3 }; // Checkpoint 2
  const p13: EarthPlatformDef = { x: 1020, y: 1200, blocks: 2 };
  const p14: EarthPlatformDef = { x: 1280, y: 1115, blocks: 2 };
  const p15: EarthPlatformDef = { x: 1080, y: 930, blocks: 2 };
  const p16: EarthPlatformDef = { x: 750, y: 845, blocks: 2 };
  const p17: EarthPlatformDef = { x: 420, y: 760, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 205, y: 680, blocks: 1 };
  const p18: EarthPlatformDef = { x: 640, y: 675, blocks: 2 };
  const p19: EarthPlatformDef = { x: 780, y: 490, blocks: 2 };
  const p19b: EarthPlatformDef = { x: 520, y: 415, blocks: 2 };
  const p20: EarthPlatformDef = { x: 780, y: 340, blocks: 3 };

  // Star perches
  const s1Perch: EarthPlatformDef = { x: 190, y: 2510, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 1190, y: 1545, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 1060, y: 415, blocks: 1 };

  return {
    id: 2,
    name: 'Уровень 2: Грибные кроны',
    subtitle: 'Вертикальный подъём вверх по древним ветвям к вершине кроны!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_forest_green' },
    spawn: { x: 780, y: p0.y },
    spawnFacing: -1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 780, y: p20.y },
    checkpoints: [
      { x: p6.x, y: p6.y },
      { x: p12.x, y: p12.y },
    ],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, p16, p17, pKey, p18, p19, p19b, p20,
      s1Perch, s2Perch, s3Perch,
    ],
    movingPlatforms: [
      { x: 680, y: 2220, endX: 680, endY: 1980, speed: 84 },
      { x: 600, y: 1430, endX: 810, endY: 1210, speed: 88 },
    ],
    mushrooms: [
      { x: 220, y: p2.y, bounceVy: -845 },
      { x: 1220, y: p5.y, bounceVy: -850 },
      { x: 1160, y: p9.y, bounceVy: -850 },
      { x: 1340, y: p14.y, bounceVy: -850 },
      { x: 685, y: p18.y, bounceVy: -850 },
    ],
    hedgehogs: [
      hogOn(p3, 66),
      hogOn(p7, 68),
      hogOn(p11, 70),
      hogOn(p13, 72),
      hogOn(p19, 72),
    ],
    bats: [
      batAt(660, 2410, 170, 94, worldWidth, 18, 3.0),
      batAt(940, 1510, 165, 98, worldWidth, 20, 3.1),
      batAt(750, 735, 175, 102, worldWidth, 20, 3.2),
      batAt(190, 2410, 110, 96, worldWidth, 16, 3.3),
      batAt(1190, 1450, 120, 98, worldWidth, 16, 3.3),
    ],
    rockDroppers: [
      rockAbove(780, p8.y, 3.25, 1.3, 310, 310),
      rockAbove(1080, p15.y, 3.15, 1.8, 315, 310),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 3: Horizontal Right -> Left Waterfall Trek (Difficulty 3/8)
function buildLevel3(): LevelDef {
  const worldWidth = 4800;
  const worldHeight = 1120;
  const p0: EarthPlatformDef = { x: 4560, y: 960, blocks: 3 };
  const p1: EarthPlatformDef = { x: 4200, y: 900, blocks: 2 };
  const p2: EarthPlatformDef = { x: 3860, y: 835, blocks: 2 };
  const p3: EarthPlatformDef = { x: 3520, y: 900, blocks: 2 };
  const p4: EarthPlatformDef = { x: 3170, y: 725, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2560, y: 780, blocks: 3 }; // Checkpoint
  const p6: EarthPlatformDef = { x: 2200, y: 705, blocks: 2 };
  const p7: EarthPlatformDef = { x: 1865, y: 625, blocks: 2 };
  const p8: EarthPlatformDef = { x: 1270, y: 690, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 1250, y: 505, blocks: 2 };
  const p9: EarthPlatformDef = { x: 950, y: 615, blocks: 2 };
  const p10: EarthPlatformDef = { x: 610, y: 535, blocks: 2 };
  const p11: EarthPlatformDef = { x: 250, y: 460, blocks: 3 };

  // Star perches
  const s1Step: EarthPlatformDef = { x: 4040, y: 750, blocks: 1 };
  const s1Perch: EarthPlatformDef = { x: 4180, y: 665, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 2830, y: 595, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 595, y: 360, blocks: 1 };

  return {
    id: 3,
    name: 'Уровень 3: Вершина дракона',
    subtitle: 'Поход справа налево по горным островам над водопадом!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_forest_waterfall' },
    spawn: { x: 4600, y: p0.y },
    spawnFacing: -1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 200, y: p11.y },
    checkpoints: [{ x: p5.x, y: p5.y }],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, pKey, p9, p10, p11,
      s1Step, s1Perch, s2Perch, s3Perch,
    ],
    movingPlatforms: [
      { x: 2955, y: 735, endX: 2835, endY: 770, speed: 94 },
      { x: 1650, y: 645, endX: 1485, endY: 680, speed: 98 },
    ],
    mushrooms: [
      { x: 3455, y: p3.y, bounceVy: -850 },
      { x: 2690, y: p5.y, bounceVy: -855 },
      { x: 1200, y: p8.y, bounceVy: -855 },
    ],
    hedgehogs: [
      hogOn(p1, 74),
      hogOn(p6, 78),
      hogOn(p8, 76, 94, 28),
      hogOn(pKey, 76),
      hogOn(p10, 82),
    ],
    bats: [
      batAt(3170, 610, 175, 104, worldWidth, 22, 3.2),
      batAt(1865, 515, 185, 108, worldWidth, 24, 3.2),
      batAt(950, 505, 175, 110, worldWidth, 22, 3.3),
      batAt(4180, 590, 140, 108, worldWidth, 18, 3.4),
      batAt(2830, 515, 145, 110, worldWidth, 18, 3.4),
      batAt(595, 290, 140, 112, worldWidth, 18, 3.4),
    ],
    rockDroppers: [
      rockAbove(3860, p2.y, 3.05, 1.2, 325, 340),
      rockAbove(1865, p7.y, 2.95, 1.6, 330, 340),
      rockAbove(950, p9.y, 2.9, 1.9, 335, 340),
      rockAbove(460, p11.y, 2.95, 1.5, 330, 260),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 4: Vertical Top -> Bottom Gorge Descent (Difficulty 4/8)
function buildLevel4(): LevelDef {
  const worldWidth = 1680;
  const worldHeight = 3300;
  const p0: EarthPlatformDef = { x: 840, y: 240, blocks: 3 };
  const p1: EarthPlatformDef = { x: 520, y: 420, blocks: 2 };
  const p2: EarthPlatformDef = { x: 940, y: 590, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1280, y: 770, blocks: 2 };
  const p4: EarthPlatformDef = { x: 460, y: 1110, blocks: 3 }; // Checkpoint 1
  const p5: EarthPlatformDef = { x: 840, y: 1290, blocks: 2 };
  const p6: EarthPlatformDef = { x: 1220, y: 1465, blocks: 2 };
  const p7: EarthPlatformDef = { x: 860, y: 1645, blocks: 2 };
  const p8: EarthPlatformDef = { x: 490, y: 1825, blocks: 2 };
  const p9: EarthPlatformDef = { x: 1260, y: 2155, blocks: 3 }; // Checkpoint 2
  const p10: EarthPlatformDef = { x: 880, y: 2340, blocks: 2 };
  const p11: EarthPlatformDef = { x: 420, y: 2495, blocks: 2 }; // Key ledge
  const p12: EarthPlatformDef = { x: 640, y: 2675, blocks: 2 };
  const p13: EarthPlatformDef = { x: 1060, y: 2850, blocks: 2 };
  const p14: EarthPlatformDef = { x: 840, y: 3120, blocks: 4 }; // Bottom Exit Chamber

  // Return bounce steps so player can climb back up from bottom/p12 to p11 and back to start
  const ret1: EarthPlatformDef = { x: 520, y: 2945, blocks: 2 };
  const ret2: EarthPlatformDef = { x: 580, y: 2765, blocks: 1 };
  const ret3: EarthPlatformDef = { x: 640, y: 2415, blocks: 1 };

  // Star perches
  const s1Perch: EarthPlatformDef = { x: 250, y: 355, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 1460, y: 1385, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 230, y: 2740, blocks: 1 };
  const s3Return: EarthPlatformDef = { x: 350, y: 2565, blocks: 1 };

  return {
    id: 4,
    name: 'Уровень 4: Сумеречная чаща',
    subtitle: 'Осторожный спуск сверху вниз в глубокое ущелье водопада!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_forest_waterfall' },
    spawn: { x: 840, y: p0.y },
    spawnFacing: -1,
    keyPos: { x: 380, y: p11.y - 58 },
    doorPos: { x: 860, y: p14.y },
    checkpoints: [
      { x: p4.x, y: p4.y },
      { x: p9.x, y: p9.y },
    ],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14,
      ret1, ret2, ret3, s1Perch, s2Perch, s3Perch, s3Return,
    ],
    movingPlatforms: [
      { x: 1060, y: 880, endX: 680, endY: 1005, speed: 102 },
      { x: 680, y: 1930, endX: 1080, endY: 2050, speed: 106 },
    ],
    mushrooms: [
      { x: 585, y: p1.y, bounceVy: -865 },
      { x: 875, y: p2.y, bounceVy: -865 },
      { x: 1215, y: p3.y, bounceVy: -865 },
      { x: 775, y: p5.y, bounceVy: -865 },
      { x: 1155, y: p6.y, bounceVy: -865 },
      { x: 925, y: p7.y, bounceVy: -865 },
      { x: 555, y: p8.y, bounceVy: -865 },
      { x: 945, y: p10.y, bounceVy: -865 },
      { x: 490, y: p11.y, bounceVy: -865 },
      { x: 575, y: p12.y, bounceVy: -855 },
      { x: 645, y: p14.y, bounceVy: -860 },
      { x: 455, y: ret1.y, bounceVy: -860 },
      { x: 230, y: s3Perch.y, bounceVy: -855 },
    ],
    hedgehogs: [
      hogOn(p1, 82, 28, 92),
      hogOn(p3, 86, 92, 28),
      hogOn(p5, 88, 92, 28),
      hogOn(p7, 90, 28, 92),
      hogOn(p10, 92, 28, 92),
      hogOn(p11, 84, 28, 96),
    ],
    bats: [
      batAt(740, 480, 190, 112, worldWidth, 24, 3.2),
      batAt(1040, 1340, 195, 116, worldWidth, 24, 3.3),
      batAt(640, 1710, 195, 118, worldWidth, 24, 3.3),
      batAt(880, 2740, 200, 120, worldWidth, 22, 3.4),
      batAt(250, 275, 120, 114, worldWidth, 16, 3.4),
      batAt(1460, 1310, 120, 118, worldWidth, 16, 3.4),
    ],
    rockDroppers: [
      rockAbove(1280, p3.y, 2.85, 1.1, 340, 320),
      rockAbove(1220, p6.y, 2.8, 1.4, 345, 320),
      rockAbove(880, p10.y, 2.75, 1.2, 345, 320),
      rockAbove(1060, p13.y, 2.75, 1.6, 350, 320),
      rockAbove(230, s3Perch.y, 2.8, 1.5, 345, 250),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 5: Zig-Zag / Switchback 4-Tier Canyon Ascent (Difficulty 5/8)
function buildLevel5(): LevelDef {
  const worldWidth = 2600;
  const worldHeight = 2400;

  // Tier 1 (Bottom L -> R)
  const p0: EarthPlatformDef = { x: 220, y: 2230, blocks: 3 };
  const p1: EarthPlatformDef = { x: 560, y: 2170, blocks: 2 };
  const p2: EarthPlatformDef = { x: 1240, y: 2170, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1580, y: 2115, blocks: 2 };
  const p4: EarthPlatformDef = { x: 1930, y: 2170, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2280, y: 2110, blocks: 2 };

  // Turn 1 (Right UP)
  const p6: EarthPlatformDef = { x: 2120, y: 1925, blocks: 2 };

  // Tier 2 (Mid R -> L)
  const p7: EarthPlatformDef = { x: 2120, y: 1735, blocks: 2 };
  const p8: EarthPlatformDef = { x: 1770, y: 1685, blocks: 2 };
  const p9: EarthPlatformDef = { x: 1370, y: 1720, blocks: 3 }; // Checkpoint 1
  const p10: EarthPlatformDef = { x: 630, y: 1660, blocks: 2 };
  const p11: EarthPlatformDef = { x: 280, y: 1590, blocks: 2 };

  // Turn 2 (Left UP)
  const p12: EarthPlatformDef = { x: 450, y: 1405, blocks: 2 };

  // Tier 3 (Upper L -> R)
  const p13: EarthPlatformDef = { x: 460, y: 1210, blocks: 2 };
  const p14: EarthPlatformDef = { x: 810, y: 1165, blocks: 2 };
  const p15: EarthPlatformDef = { x: 1210, y: 1185, blocks: 3 }; // Checkpoint 2
  const p16: EarthPlatformDef = { x: 1590, y: 1135, blocks: 1 };
  const p17: EarthPlatformDef = { x: 1865, y: 1175, blocks: 2 };
  const p18: EarthPlatformDef = { x: 2220, y: 1110, blocks: 2 };

  // Turn 3 & Key (Right UP)
  const p19: EarthPlatformDef = { x: 2320, y: 920, blocks: 2 }; // Key shrine
  const p20: EarthPlatformDef = { x: 2040, y: 835, blocks: 1 };

  // Tier 4 (Top R -> L to Exit)
  const p21: EarthPlatformDef = { x: 1850, y: 650, blocks: 2 };
  const p22: EarthPlatformDef = { x: 1165, y: 590, blocks: 2 };
  const p23: EarthPlatformDef = { x: 890, y: 545, blocks: 1 };
  const p24: EarthPlatformDef = { x: 615, y: 500, blocks: 2 };
  const p25: EarthPlatformDef = { x: 260, y: 500, blocks: 3 };

  // Star perches
  const s1Step: EarthPlatformDef = { x: 1415, y: 2025, blocks: 1 };
  const s1Perch: EarthPlatformDef = { x: 1560, y: 1940, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 720, y: 1480, blocks: 1 };
  const s3Step: EarthPlatformDef = { x: 1035, y: 500, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 1185, y: 415, blocks: 1 };

  return {
    id: 5,
    name: 'Уровень 5: Изумрудный каньон',
    subtitle: 'Зигзагообразный подъём серпантином по ярусам осеннего каньона!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_forest_autumn' },
    spawn: { x: 170, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: 2360, y: p19.y - 58 },
    doorPos: { x: 220, y: p25.y },
    checkpoints: [
      { x: p9.x, y: p9.y },
      { x: p15.x, y: p15.y },
    ],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, p16, p17, p18, p19, p20, p21, p22, p23, p24, p25,
      s1Step, s1Perch, s2Perch, s3Step, s3Perch,
    ],
    movingPlatforms: [
      { x: 775, y: 2165, endX: 1030, endY: 2165, speed: 108 },
      { x: 2340, y: 1915, endX: 2340, endY: 1735, speed: 104 },
      { x: 1095, y: 1715, endX: 835, endY: 1665, speed: 112 },
      { x: 240, y: 1390, endX: 240, endY: 1215, speed: 108 },
      { x: 1640, y: 645, endX: 1370, endY: 595, speed: 118 },
    ],
    mushrooms: [
      { x: 2340, y: p5.y, bounceVy: -855 },
      { x: 220, y: p11.y, bounceVy: -855 },
      { x: 560, y: p10.y, bounceVy: -855 },
      { x: 2280, y: p18.y, bounceVy: -860 },
      { x: 2040, y: p20.y, bounceVy: -860 },
    ],
    hedgehogs: [
      hogOn(p1, 90),
      hogOn(p3, 92),
      hogOn(p4, 94),
      hogOn(p7, 96),
      hogOn(p10, 92, 92, 28),
      hogOn(p13, 96),
      hogOn(p17, 98),
      hogOn(p19, 92, 28, 72),
      hogOn(p22, 100),
      hogOn(p24, 100),
    ],
    bats: [
      batAt(1580, 2005, 190, 122, worldWidth, 24, 3.3),
      batAt(2120, 1815, 175, 124, worldWidth, 20, 3.3),
      batAt(630, 1550, 190, 126, worldWidth, 22, 3.4),
      batAt(810, 1055, 190, 126, worldWidth, 22, 3.4),
      batAt(1590, 1020, 170, 128, worldWidth, 24, 3.4),
      batAt(1850, 540, 190, 130, worldWidth, 22, 3.5),
      batAt(1560, 1865, 145, 124, worldWidth, 16, 3.4),
      batAt(720, 1405, 145, 126, worldWidth, 16, 3.5),
      batAt(1185, 345, 145, 130, worldWidth, 18, 3.5),
    ],
    rockDroppers: [
      rockAbove(1240, p2.y, 2.75, 1.1, 355, 310),
      rockAbove(1770, p8.y, 2.7, 1.4, 355, 310),
      rockAbove(450, p12.y, 2.7, 1.6, 360, 280),
      rockAbove(810, p14.y, 2.65, 1.2, 360, 310),
      rockAbove(1165, p22.y, 2.6, 1.5, 365, 310),
      rockAbove(890, p23.y, 2.65, 1.8, 365, 310),
      rockAbove(1035, s3Step.y, 2.65, 1.5, 360, 250),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 6: Multi-Tiered Horizontal + Vertical Loop (Key-and-Return) (Difficulty 6/8)
function buildLevel6(): LevelDef {
  const worldWidth = 3200;
  const worldHeight = 1950;

  // Lower / Rightward Loop (y: 1040 -> 1620)
  const p0: EarthPlatformDef = { x: 240, y: 1040, blocks: 3 };
  const p1: EarthPlatformDef = { x: 600, y: 1140, blocks: 2 };
  const p2: EarthPlatformDef = { x: 950, y: 1245, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1310, y: 1360, blocks: 2 };
  const p4: EarthPlatformDef = { x: 2010, y: 1525, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2370, y: 1620, blocks: 2 };
  const p6: EarthPlatformDef = { x: 2780, y: 1620, blocks: 3 }; // Checkpoint 1

  // East Vertical Climb (y: 1620 -> 545)
  const p7: EarthPlatformDef = { x: 2740, y: 1435, blocks: 2 };
  const p8: EarthPlatformDef = { x: 2720, y: 1180, blocks: 2 };
  const p9: EarthPlatformDef = { x: 2440, y: 1100, blocks: 2 };
  const p10: EarthPlatformDef = { x: 2620, y: 910, blocks: 2 };
  const p11: EarthPlatformDef = { x: 2920, y: 825, blocks: 2 };
  const p12: EarthPlatformDef = { x: 2780, y: 635, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 2950, y: 545, blocks: 2 };

  // Upper Canopy Return (R -> L, y: 545 -> 500)
  const p14: EarthPlatformDef = { x: 2560, y: 545, blocks: 3 }; // Checkpoint 2
  const p15: EarthPlatformDef = { x: 1810, y: 515, blocks: 2 };
  const p16: EarthPlatformDef = { x: 1530, y: 470, blocks: 1 };
  const p17: EarthPlatformDef = { x: 1235, y: 535, blocks: 2 };
  const p18: EarthPlatformDef = { x: 560, y: 500, blocks: 2 };
  const p19: EarthPlatformDef = { x: 240, y: 500, blocks: 3 }; // Exit Door

  // Star perches & return pads
  const s1Perch: EarthPlatformDef = { x: 1740, y: 1785, blocks: 1 };
  const s1Return: EarthPlatformDef = { x: 1920, y: 1605, blocks: 1 };
  const s2Step: EarthPlatformDef = { x: 1450, y: 1180, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 1580, y: 1005, blocks: 1 };
  const s3Step: EarthPlatformDef = { x: 1390, y: 385, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 1540, y: 300, blocks: 1 };

  return {
    id: 6,
    name: 'Уровень 6: Огненная роща',
    subtitle: 'Большая петля: спустись по корням, поднимись за ключом и вернись по кронам!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_forest_autumn' },
    spawn: { x: 190, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: 2990, y: pKey.y - 58 },
    doorPos: { x: 200, y: p19.y },
    checkpoints: [
      { x: p6.x, y: p6.y },
      { x: p14.x, y: p14.y },
    ],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, pKey, p14, p15, p16, p17, p18, p19,
      s1Perch, s1Return, s2Step, s2Perch, s3Step, s3Perch,
    ],
    movingPlatforms: [
      { x: 1525, y: 1410, endX: 1795, endY: 1490, speed: 116 },
      { x: 2955, y: 1415, endX: 2955, endY: 1185, speed: 114 },
      { x: 2280, y: 545, endX: 2015, endY: 515, speed: 122 },
      { x: 1015, y: 535, endX: 775, endY: 500, speed: 124 },
    ],
    mushrooms: [
      { x: 2905, y: p6.y, bounceVy: -860 },
      { x: 2380, y: p9.y, bounceVy: -865 },
      { x: 2975, y: p11.y, bounceVy: -865 },
      { x: 1740, y: s1Perch.y, bounceVy: -860 },
      { x: 1310, y: p3.y, bounceVy: -860 },
      { x: 1450, y: s2Step.y, bounceVy: -860 },
    ],
    hedgehogs: [
      hogOn(p1, 98),
      hogOn(p3, 100, 28, 86),
      hogOn(p4, 102),
      hogOn(p7, 104),
      hogOn(p10, 104),
      hogOn(p15, 106),
      hogOn(p17, 106),
      hogOn(p18, 108),
    ],
    bats: [
      batAt(950, 1135, 195, 130, worldWidth, 24, 3.4),
      batAt(2370, 1495, 200, 132, worldWidth, 24, 3.4),
      batAt(2720, 1065, 195, 134, worldWidth, 22, 3.5),
      batAt(1810, 405, 195, 134, worldWidth, 22, 3.5),
      batAt(1235, 425, 195, 136, worldWidth, 24, 3.5),
      batAt(1740, 1710, 150, 130, worldWidth, 18, 3.5),
      batAt(1580, 935, 160, 134, worldWidth, 18, 3.5),
      batAt(1540, 230, 155, 136, worldWidth, 18, 3.5),
    ],
    rockDroppers: [
      rockAbove(1310, p3.y, 2.55, 1.0, 365, 310),
      rockAbove(2370, p5.y, 2.5, 1.4, 370, 310),
      rockAbove(2720, p8.y, 2.5, 1.2, 370, 300),
      rockAbove(2780, p12.y, 2.45, 1.6, 370, 300),
      rockAbove(1530, p16.y, 2.45, 1.1, 375, 310),
      rockAbove(560, p18.y, 2.45, 1.5, 375, 310),
      rockAbove(1390, s3Step.y, 2.5, 1.5, 370, 240),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 125 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 7: Steep Vertical + Moving-Platform Aerial Gauntlet (Difficulty 7/8)
function buildLevel7(): LevelDef {
  const worldWidth = 1800;
  const worldHeight = 3500;

  const p0: EarthPlatformDef = { x: 280, y: 3330, blocks: 3 };
  const p1: EarthPlatformDef = { x: 620, y: 3250, blocks: 2 };
  const p2: EarthPlatformDef = { x: 1320, y: 2990, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1520, y: 2905, blocks: 1 };
  const p4: EarthPlatformDef = { x: 1300, y: 2720, blocks: 2 };
  const p5: EarthPlatformDef = { x: 520, y: 2545, blocks: 2 };
  const p6: EarthPlatformDef = { x: 260, y: 2460, blocks: 2 };
  const p7: EarthPlatformDef = { x: 460, y: 2275, blocks: 3 }; // Checkpoint 1
  const p8: EarthPlatformDef = { x: 1235, y: 2020, blocks: 1 };
  const p9: EarthPlatformDef = { x: 1475, y: 1935, blocks: 2 };
  const p10: EarthPlatformDef = { x: 1300, y: 1745, blocks: 2 };
  const p11: EarthPlatformDef = { x: 520, y: 1575, blocks: 2 };
  const p12: EarthPlatformDef = { x: 280, y: 1490, blocks: 1 };
  const p13: EarthPlatformDef = { x: 485, y: 1300, blocks: 3 }; // Checkpoint 2
  const p14: EarthPlatformDef = { x: 970, y: 1015, blocks: 2 };
  const p15: EarthPlatformDef = { x: 1210, y: 935, blocks: 1 };
  const p16: EarthPlatformDef = { x: 1000, y: 750, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 1560, y: 685, blocks: 2 };
  const p18: EarthPlatformDef = { x: 710, y: 665, blocks: 2 };
  const p19: EarthPlatformDef = { x: 450, y: 580, blocks: 1 };
  const p20: EarthPlatformDef = { x: 675, y: 395, blocks: 2 };
  const p21: EarthPlatformDef = { x: 960, y: 330, blocks: 3 };

  // Star perches
  const s1Perch: EarthPlatformDef = { x: 1530, y: 2635, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 220, y: 1215, blocks: 1 };
  const s3Step: EarthPlatformDef = { x: 1390, y: 595, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 1550, y: 505, blocks: 1 };

  return {
    id: 7,
    name: 'Уровень 7: Туманный перевал',
    subtitle: 'Крутой вертикальный подъём по воздушным лифтам высоко в горы!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_forest_twilight' },
    spawn: { x: 240, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: 1590, y: pKey.y - 58 },
    doorPos: { x: 980, y: p21.y },
    checkpoints: [
      { x: p7.x, y: p7.y },
      { x: p13.x, y: p13.y },
    ],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, p16, pKey, p18, p19, p20, p21,
      s1Perch, s2Perch, s3Step, s3Perch,
    ],
    movingPlatforms: [
      { x: 830, y: 3220, endX: 1110, endY: 3000, speed: 116 },
      { x: 1090, y: 2690, endX: 740, endY: 2550, speed: 120 },
      { x: 730, y: 2245, endX: 1035, endY: 2030, speed: 124 },
      { x: 1085, y: 1720, endX: 735, endY: 1580, speed: 126 },
      { x: 757, y: 1280, endX: 757, endY: 1020, speed: 122 },
      { x: 1210, y: 745, endX: 1350, endY: 690, speed: 128 },
    ],
    mushrooms: [
      { x: 1520, y: p3.y, bounceVy: -865 },
      { x: 215, y: p6.y, bounceVy: -865 },
      { x: 1535, y: p9.y, bounceVy: -870 },
      { x: 280, y: p12.y, bounceVy: -870 },
      { x: 1210, y: p15.y, bounceVy: -865 },
      { x: 450, y: p19.y, bounceVy: -865 },
    ],
    hedgehogs: [
      hogOn(p1, 106),
      hogOn(p2, 108),
      hogOn(p5, 110),
      hogOn(p10, 112),
      hogOn(p11, 112),
      hogOn(p14, 114),
      hogOn(pKey, 112),
      hogOn(p20, 114),
    ],
    bats: [
      batAt(1300, 2605, 185, 136, worldWidth, 24, 3.5),
      batAt(1235, 1905, 185, 138, worldWidth, 24, 3.5),
      batAt(1300, 1630, 195, 140, worldWidth, 24, 3.6),
      batAt(955, 905, 195, 140, worldWidth, 24, 3.6),
      batAt(710, 555, 185, 142, worldWidth, 22, 3.6),
      batAt(1530, 2560, 140, 136, worldWidth, 18, 3.6),
      batAt(220, 1145, 135, 140, worldWidth, 18, 3.6),
      batAt(1550, 435, 140, 142, worldWidth, 18, 3.6),
    ],
    rockDroppers: [
      rockAbove(1320, p2.y, 2.4, 1.0, 380, 310),
      rockAbove(520, p5.y, 2.35, 1.3, 380, 310),
      rockAbove(1235, p8.y, 2.35, 1.1, 385, 310),
      rockAbove(520, p11.y, 2.3, 1.5, 385, 310),
      rockAbove(1000, p16.y, 2.3, 1.2, 390, 310),
      rockAbove(1530, s1Perch.y, 2.35, 1.4, 380, 250),
      rockAbove(1390, s3Step.y, 2.35, 1.6, 390, 240),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 8: Grand Finale Multi-Directional Gauntlet (Right -> Up -> Left -> Down -> Central Gate) (Difficulty 8/8)
function buildLevel8(): LevelDef {
  const worldWidth = 3600;
  const worldHeight = 2600;

  // Act 1: Bottom L -> R
  const p0: EarthPlatformDef = { x: 220, y: 2380, blocks: 3 };
  const p1: EarthPlatformDef = { x: 560, y: 2320, blocks: 2 };
  const p2: EarthPlatformDef = { x: 1270, y: 2270, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1580, y: 2205, blocks: 1 };
  const p4: EarthPlatformDef = { x: 1860, y: 2265, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2580, y: 2215, blocks: 2 };
  const p6: EarthPlatformDef = { x: 2920, y: 2150, blocks: 2 };
  const p7: EarthPlatformDef = { x: 3260, y: 2085, blocks: 2 };

  // Act 2: East Tower Climb UP
  const p8: EarthPlatformDef = { x: 3060, y: 1895, blocks: 2 };
  const p9: EarthPlatformDef = { x: 3140, y: 1620, blocks: 3 }; // Checkpoint 1
  const p10: EarthPlatformDef = { x: 3240, y: 1430, blocks: 2 };
  const p11: EarthPlatformDef = { x: 2940, y: 1345, blocks: 2 };
  const p12: EarthPlatformDef = { x: 2960, y: 1075, blocks: 2 };
  const p13: EarthPlatformDef = { x: 3260, y: 990, blocks: 2 };
  const p14: EarthPlatformDef = { x: 3100, y: 800, blocks: 2 };

  // Act 3: Top Skybridge R -> L
  const p15: EarthPlatformDef = { x: 2760, y: 730, blocks: 2 };
  const p16: EarthPlatformDef = { x: 2040, y: 685, blocks: 3 }; // Checkpoint 2
  const p17: EarthPlatformDef = { x: 1690, y: 625, blocks: 2 };
  const p18: EarthPlatformDef = { x: 1380, y: 560, blocks: 1 };
  const p19: EarthPlatformDef = { x: 740, y: 520, blocks: 2 };
  const p20: EarthPlatformDef = { x: 360, y: 500, blocks: 3 }; // Key Citadel Spire

  // Act 4: West Descent (with safety bounce mushrooms) & Central Gate Sprint
  const p21: EarthPlatformDef = { x: 560, y: 685, blocks: 2 };
  const p22: EarthPlatformDef = { x: 320, y: 870, blocks: 2 };
  const p23: EarthPlatformDef = { x: 620, y: 1060, blocks: 2 };
  const p24: EarthPlatformDef = { x: 420, y: 1255, blocks: 2 };
  const p25: EarthPlatformDef = { x: 740, y: 1455, blocks: 3 }; // Checkpoint 3
  const p26: EarthPlatformDef = { x: 1455, y: 1415, blocks: 1 };
  const p27: EarthPlatformDef = { x: 1700, y: 1455, blocks: 2 };
  const p28: EarthPlatformDef = { x: 2050, y: 1455, blocks: 3 }; // Castle Gate Exit

  // Star perches
  const s1Step: EarthPlatformDef = { x: 1715, y: 2175, blocks: 1 };
  const s1Perch: EarthPlatformDef = { x: 1865, y: 2085, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 3385, y: 725, blocks: 1 };
  const s3Step: EarthPlatformDef = { x: 1615, y: 1325, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 1465, y: 1235, blocks: 1 };

  return {
    id: 8,
    name: 'Уровень 8: Предместье замка',
    subtitle: 'Гранд-испытание во всех направлениях перед битвой со Стражем!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_forest_twilight' },
    spawn: { x: 170, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: 300, y: p20.y - 58 },
    doorPos: { x: 2100, y: p28.y },
    checkpoints: [
      { x: p9.x, y: p9.y },
      { x: p16.x, y: p16.y },
      { x: p25.x, y: p25.y },
    ],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7,
      p8, p9, p10, p11, p12, p13, p14,
      p15, p16, p17, p18, p19, p20,
      p21, p22, p23, p24, p25, p26, p27, p28,
      s1Step, s1Perch, s2Perch, s3Step, s3Perch,
    ],
    movingPlatforms: [
      { x: 775, y: 2310, endX: 1055, endY: 2270, speed: 132 },
      { x: 2075, y: 2265, endX: 2365, endY: 2215, speed: 134 },
      { x: 3410, y: 1880, endX: 3410, endY: 1625, speed: 128 },
      { x: 2735, y: 1320, endX: 2735, endY: 1080, speed: 130 },
      { x: 2545, y: 725, endX: 2310, endY: 685, speed: 136 },
      { x: 1210, y: 560, endX: 945, endY: 520, speed: 138 },
      { x: 1010, y: 1455, endX: 1260, endY: 1415, speed: 138 },
    ],
    mushrooms: [
      { x: 3320, y: p7.y, bounceVy: -870 },
      { x: 3010, y: p9.y, bounceVy: -870 },
      { x: 3320, y: p13.y, bounceVy: -870 },
      // West descent safety return mushrooms
      { x: 510, y: p21.y, bounceVy: -865 },
      { x: 370, y: p22.y, bounceVy: -865 },
      { x: 570, y: p23.y, bounceVy: -870 },
      { x: 470, y: p24.y, bounceVy: -870 },
      { x: 660, y: p25.y, bounceVy: -875 },
    ],
    hedgehogs: [
      hogOn(p1, 114),
      hogOn(p2, 116),
      hogOn(p4, 116),
      hogOn(p5, 118),
      hogOn(p8, 118),
      hogOn(p11, 118),
      hogOn(p14, 120),
      hogOn(p17, 120),
      hogOn(p19, 122),
      hogOn(p21, 114, 72, 28),
      hogOn(p23, 116, 28, 72),
      hogOn(p27, 124),
    ],
    bats: [
      batAt(1270, 2155, 200, 142, worldWidth, 24, 3.6),
      batAt(1860, 2145, 200, 144, worldWidth, 24, 3.6),
      batAt(2920, 2030, 195, 144, worldWidth, 22, 3.6),
      batAt(3240, 1315, 190, 144, worldWidth, 22, 3.6),
      batAt(2960, 960, 195, 146, worldWidth, 22, 3.7),
      batAt(2760, 615, 195, 146, worldWidth, 22, 3.7),
      batAt(1380, 445, 190, 148, worldWidth, 24, 3.7),
      batAt(320, 765, 180, 144, worldWidth, 20, 3.6),
      batAt(1455, 1300, 185, 148, worldWidth, 22, 3.7),
      batAt(1865, 2015, 150, 144, worldWidth, 18, 3.7),
      batAt(3385, 655, 140, 146, worldWidth, 18, 3.7),
      batAt(1465, 1160, 150, 148, worldWidth, 18, 3.7),
    ],
    rockDroppers: [
      rockAbove(560, p1.y, 2.35, 1.0, 385, 310),
      rockAbove(1580, p3.y, 2.3, 1.3, 390, 310),
      rockAbove(2580, p5.y, 2.3, 1.5, 390, 310),
      rockAbove(3240, p10.y, 2.3, 1.2, 390, 300),
      rockAbove(2960, p12.y, 2.25, 1.6, 395, 300),
      rockAbove(2760, p15.y, 2.25, 1.1, 395, 300),
      rockAbove(1690, p17.y, 2.25, 1.4, 395, 300),
      rockAbove(740, p19.y, 2.25, 1.7, 395, 300),
      rockAbove(420, p24.y, 2.3, 1.3, 390, 290),
      rockAbove(1455, p26.y, 2.25, 1.5, 395, 300),
      rockAbove(1615, s3Step.y, 2.3, 1.4, 395, 250),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// Level 9 (Boss Arena) — kept completely unchanged!
const LEVEL_9_BOSS: LevelDef = {
  id: 9,
  name: 'Уровень 9: Громорог',
  subtitle: 'Перепрыгни на арену, уклоняйся от атак и опали Стража пламенем!',
  worldWidth: 1680,
  worldHeight: 900,
  background: {
    type: 'image',
    key: 'bg_forest_storm',
  },
  spawn: { x: 205, y: 720 },
  keyPos: { x: 1010, y: 685 },
  keyFromBoss: true,
  doorPos: { x: 1525, y: 740 },
  checkpoints: [],
  platforms: [
    // Starting platform right beside the boss arena (disappears once Drakosha jumps onto the arena)
    { x: 205, y: 720, blocks: 2, isStartPlatform: true },
    // Wide main arena floor (427..1613, center X = 1020)
    { x: 1020, y: 740, blocks: 10 },
    // Tactical elevated ledges (one-way pass-through, reachable by normal jump)
    { x: 680, y: 630, blocks: 2 },
    { x: 1280, y: 630, blocks: 2 },
    { x: 980, y: 525, blocks: 2 },
    // High challenging star perches
    { x: 510, y: 525, blocks: 1 },
    { x: 980, y: 415, blocks: 1 },
    { x: 1450, y: 525, blocks: 1 },
  ],
  movingPlatforms: [],
  mushrooms: [],
  hedgehogs: [],
  bats: [],
  rockDroppers: [],
  stars: [
    { x: 510, y: 470 },
    { x: 980, y: 360 },
    { x: 1450, y: 470 },
  ],
  boss: {
    name: 'Громорог',
    x: 1180,
    y: 740,
    minX: 495,
    maxX: 1525,
    maxHp: 10,
    chargeSpeed: 540,
    triggerX: 425,
  },
};

export const LEVELS: LevelDef[] = [
  buildLevel1(),
  buildLevel2(),
  buildLevel3(),
  buildLevel4(),
  buildLevel5(),
  buildLevel6(),
  buildLevel7(),
  buildLevel8(),
  LEVEL_9_BOSS,
];
