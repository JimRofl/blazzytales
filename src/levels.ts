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
    background: { type: 'image', key: 'bg_level_1' },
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
    background: { type: 'image', key: 'bg_level_1' },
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
    background: { type: 'image', key: 'bg_level_2' },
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
    background: { type: 'image', key: 'bg_level_2' },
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
    background: { type: 'image', key: 'bg_level_3' },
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
    background: { type: 'image', key: 'bg_level_3' },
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
    background: { type: 'image', key: 'bg_level_4' },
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
    background: { type: 'image', key: 'bg_level_4' },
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

// LEVEL 9: Mossy Ruins — Horizontal L -> R Ancient Stoneway (Difficulty 9/14)
function buildLevel9(): LevelDef {
  const worldWidth = 4850;
  const worldHeight = 1220;

  const p0: EarthPlatformDef = { x: 220, y: 980, blocks: 3 };
  const p1: EarthPlatformDef = { x: 580, y: 910, blocks: 2 };
  const p2: EarthPlatformDef = { x: 920, y: 830, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1270, y: 920, blocks: 2 };
  const p4: EarthPlatformDef = { x: 1940, y: 860, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2290, y: 780, blocks: 2 };
  const p6: EarthPlatformDef = { x: 2660, y: 610, blocks: 3 }; // Midpoint Checkpoint
  const p7: EarthPlatformDef = { x: 3040, y: 690, blocks: 2 };
  const p8: EarthPlatformDef = { x: 3390, y: 775, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 3420, y: 580, blocks: 2 };
  const p9: EarthPlatformDef = { x: 4060, y: 710, blocks: 2 };
  const p10: EarthPlatformDef = { x: 4480, y: 635, blocks: 3 };

  // Star perches (challenging high perches with clean return)
  const s1Perch: EarthPlatformDef = { x: 920, y: 635, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 2660, y: 415, blocks: 1 };
  const s3Step: EarthPlatformDef = { x: 4230, y: 545, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 4060, y: 455, blocks: 1 };

  return {
    id: 9,
    name: 'Уровень 9: Мшистые руины',
    subtitle: 'Древние каменные мосты и высокие своды — доберись до ключа и ворот!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_5' },
    spawn: { x: 165, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 4545, y: p10.y },
    checkpoints: [{ x: p6.x, y: p6.y }],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, pKey, p9, p10,
      s1Perch, s2Perch, s3Step, s3Perch,
    ],
    movingPlatforms: [
      { x: 1500, y: 905, endX: 1710, endY: 865, speed: 122 },
      { x: 3630, y: 765, endX: 3830, endY: 720, speed: 128 },
    ],
    mushrooms: [
      { x: 985, y: p2.y, bounceVy: -865 },
      { x: 2350, y: p5.y, bounceVy: -865 },
      { x: 2540, y: p6.y, bounceVy: -865 },
      { x: 3340, y: p8.y, bounceVy: -865 },
    ],
    hedgehogs: [
      hogOn(p1, 112),
      hogOn(p3, 114),
      hogOn(p4, 116),
      hogOn(p7, 118),
      hogOn(pKey, 114),
      hogOn(p9, 120),
    ],
    bats: [
      batAt(920, 560, 175, 138, worldWidth, 22, 3.5),
      batAt(1940, 745, 195, 140, worldWidth, 22, 3.6),
      batAt(2660, 345, 155, 142, worldWidth, 18, 3.6),
      batAt(3040, 580, 185, 142, worldWidth, 22, 3.6),
      batAt(4060, 385, 155, 144, worldWidth, 18, 3.6),
    ],
    rockDroppers: [
      rockAbove(1270, p3.y, 2.3, 1.1, 390, 320),
      rockAbove(2290, p5.y, 2.25, 1.4, 395, 320),
      rockAbove(3040, p7.y, 2.25, 1.2, 395, 320),
      rockAbove(4060, p9.y, 2.2, 1.5, 400, 310),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 10: Whispering Spire — Vertical Bottom -> Top Tower Ascent (Difficulty 10/14)
function buildLevel10(): LevelDef {
  const worldWidth = 1860;
  const worldHeight = 3320;

  const p0: EarthPlatformDef = { x: 930, y: 3140, blocks: 3 };
  const p1: EarthPlatformDef = { x: 560, y: 3055, blocks: 2 };
  const p2: EarthPlatformDef = { x: 280, y: 2965, blocks: 2 };
  const p3: EarthPlatformDef = { x: 510, y: 2775, blocks: 2 };
  const p4: EarthPlatformDef = { x: 870, y: 2690, blocks: 2 };
  const p5: EarthPlatformDef = { x: 1230, y: 2605, blocks: 2 };
  const p6: EarthPlatformDef = { x: 1560, y: 2515, blocks: 2 };
  const p7: EarthPlatformDef = { x: 1310, y: 2325, blocks: 2 };
  const p8: EarthPlatformDef = { x: 600, y: 2075, blocks: 2 };
  const p9: EarthPlatformDef = { x: 300, y: 1985, blocks: 2 };
  const p10: EarthPlatformDef = { x: 560, y: 1790, blocks: 3 }; // Midpoint Checkpoint
  const p11: EarthPlatformDef = { x: 1260, y: 1545, blocks: 2 };
  const p12: EarthPlatformDef = { x: 1560, y: 1455, blocks: 2 };
  const p13: EarthPlatformDef = { x: 1320, y: 1260, blocks: 2 };
  const p14: EarthPlatformDef = { x: 960, y: 1175, blocks: 2 };
  const p15: EarthPlatformDef = { x: 600, y: 1090, blocks: 2 };
  const p16: EarthPlatformDef = { x: 310, y: 1000, blocks: 2 };
  const p17: EarthPlatformDef = { x: 560, y: 805, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 1560, y: 740, blocks: 2 };
  const p18: EarthPlatformDef = { x: 880, y: 560, blocks: 2 };
  const p19: EarthPlatformDef = { x: 1240, y: 470, blocks: 2 };
  const p20: EarthPlatformDef = { x: 930, y: 365, blocks: 3 };

  // Star perches
  const s1Perch: EarthPlatformDef = { x: 220, y: 2695, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 1620, y: 1185, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 520, y: 475, blocks: 1 };

  return {
    id: 10,
    name: 'Уровень 10: Шепчущий шпиль',
    subtitle: 'Восхождение по древней башне сквозь туман и воздушные лифты!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_5' },
    spawn: { x: 930, y: p0.y },
    spawnFacing: -1,
    keyPos: { x: 1605, y: pKey.y - 58 },
    doorPos: { x: 930, y: p20.y },
    checkpoints: [{ x: p10.x, y: p10.y }],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, p16, p17, pKey, p18, p19, p20,
      s1Perch, s2Perch, s3Perch,
    ],
    movingPlatforms: [
      { x: 1075, y: 2300, endX: 835, endY: 2095, speed: 126 },
      { x: 865, y: 1765, endX: 1030, endY: 1565, speed: 130 },
      { x: 795, y: 800, endX: 1325, endY: 750, speed: 134 },
      { x: 1325, y: 705, endX: 1095, endY: 605, speed: 128 },
    ],
    mushrooms: [
      { x: 225, y: p2.y, bounceVy: -870 },
      { x: 1615, y: p6.y, bounceVy: -870 },
      { x: 245, y: p9.y, bounceVy: -870 },
      { x: 1615, y: p12.y, bounceVy: -870 },
      { x: 255, y: p16.y, bounceVy: -870 },
      { x: 515, y: p17.y, bounceVy: -870 },
    ],
    hedgehogs: [
      hogOn(p1, 114),
      hogOn(p4, 116),
      hogOn(p7, 118),
      hogOn(p8, 118),
      hogOn(p11, 120),
      hogOn(p14, 122),
      hogOn(pKey, 116, 28, 86),
      hogOn(p19, 124),
    ],
    bats: [
      batAt(220, 2620, 145, 142, worldWidth, 18, 3.6),
      batAt(870, 2580, 195, 144, worldWidth, 22, 3.6),
      batAt(960, 1065, 200, 146, worldWidth, 22, 3.7),
      batAt(1620, 1110, 145, 146, worldWidth, 18, 3.7),
      batAt(520, 400, 155, 148, worldWidth, 18, 3.7),
    ],
    rockDroppers: [
      rockAbove(510, p3.y, 2.25, 1.0, 395, 310),
      rockAbove(1230, p5.y, 2.25, 1.4, 395, 310),
      rockAbove(1320, p13.y, 2.2, 1.2, 400, 310),
      rockAbove(600, p15.y, 2.2, 1.6, 400, 310),
      rockAbove(880, p18.y, 2.15, 1.3, 405, 290),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 11: Shadow Ravine — Horizontal R -> L High-Ridge Expedition (Difficulty 11/14)
function buildLevel11(): LevelDef {
  const worldWidth = 5050;
  const worldHeight = 1280;

  const p0: EarthPlatformDef = { x: 4800, y: 1020, blocks: 3 };
  const p1: EarthPlatformDef = { x: 4430, y: 940, blocks: 2 };
  const p2: EarthPlatformDef = { x: 4080, y: 855, blocks: 2 };
  const p3: EarthPlatformDef = { x: 3420, y: 920, blocks: 2 };
  const p4: EarthPlatformDef = { x: 3070, y: 740, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2560, y: 810, blocks: 3 }; // Midpoint Checkpoint
  const p6: EarthPlatformDef = { x: 1920, y: 740, blocks: 2 };
  const p7: EarthPlatformDef = { x: 1580, y: 655, blocks: 2 };
  const p8: EarthPlatformDef = { x: 1230, y: 750, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 1230, y: 550, blocks: 2 };
  const p9: EarthPlatformDef = { x: 600, y: 675, blocks: 2 };
  const p10: EarthPlatformDef = { x: 240, y: 590, blocks: 3 };

  // Star perches
  const s1Perch: EarthPlatformDef = { x: 4080, y: 655, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 2560, y: 605, blocks: 1 };
  const s3Step: EarthPlatformDef = { x: 490, y: 492, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 630, y: 405, blocks: 1 };

  return {
    id: 11,
    name: 'Уровень 11: Теневое ущелье',
    subtitle: 'Стремительный поход справа налево над глубоким тёмным ущельем!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_6' },
    spawn: { x: 4860, y: p0.y },
    spawnFacing: -1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 185, y: p10.y },
    checkpoints: [{ x: p5.x, y: p5.y }],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, pKey, p9, p10,
      s1Perch, s2Perch, s3Step, s3Perch,
    ],
    movingPlatforms: [
      { x: 3850, y: 865, endX: 3650, endY: 910, speed: 134 },
      { x: 2295, y: 795, endX: 2145, endY: 750, speed: 136 },
      { x: 1005, y: 740, endX: 825, endY: 685, speed: 138 },
    ],
    mushrooms: [
      { x: 4020, y: p2.y, bounceVy: -870 },
      { x: 3355, y: p3.y, bounceVy: -870 },
      { x: 2680, y: p5.y, bounceVy: -870 },
      { x: 1290, y: p8.y, bounceVy: -870 },
    ],
    hedgehogs: [
      hogOn(p1, 120),
      hogOn(p4, 122),
      hogOn(p6, 124),
      hogOn(p7, 124),
      hogOn(pKey, 120),
      hogOn(p9, 126),
    ],
    bats: [
      batAt(4080, 580, 160, 146, worldWidth, 18, 3.7),
      batAt(3070, 625, 195, 148, worldWidth, 24, 3.7),
      batAt(2560, 530, 155, 148, worldWidth, 18, 3.7),
      batAt(1580, 540, 195, 150, worldWidth, 24, 3.8),
      batAt(600, 335, 155, 150, worldWidth, 18, 3.8),
    ],
    rockDroppers: [
      rockAbove(4430, p1.y, 2.2, 1.0, 405, 320),
      rockAbove(3420, p3.y, 2.15, 1.3, 405, 320),
      rockAbove(1920, p6.y, 2.15, 1.5, 410, 320),
      rockAbove(1230, pKey.y, 2.15, 1.2, 410, 300),
      rockAbove(600, p9.y, 2.1, 1.6, 410, 310),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 12: Crystal Ascent — 3-Tier Switchback Gauntlet (Difficulty 12/14)
function buildLevel12(): LevelDef {
  const worldWidth = 2850;
  const worldHeight = 2280;

  // Tier 1 (Bottom L -> R)
  const p0: EarthPlatformDef = { x: 230, y: 2080, blocks: 3 };
  const p1: EarthPlatformDef = { x: 600, y: 2010, blocks: 2 };
  const p2: EarthPlatformDef = { x: 1290, y: 1960, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1640, y: 2020, blocks: 2 };
  const p4: EarthPlatformDef = { x: 2000, y: 1945, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2370, y: 1875, blocks: 2 };

  // East Turn UP
  const p6: EarthPlatformDef = { x: 2540, y: 1680, blocks: 2 };

  // Tier 2 (Mid R -> L, Checkpoint)
  const p7: EarthPlatformDef = { x: 2220, y: 1430, blocks: 2 };
  const p8: EarthPlatformDef = { x: 1860, y: 1365, blocks: 2 };
  const p9: EarthPlatformDef = { x: 1450, y: 1400, blocks: 3 }; // Midpoint Checkpoint
  const p10: EarthPlatformDef = { x: 760, y: 1340, blocks: 2 };
  const p11: EarthPlatformDef = { x: 380, y: 1270, blocks: 2 };

  // West Turn UP
  const p12: EarthPlatformDef = { x: 240, y: 1075, blocks: 2 };

  // Tier 3 (Top L -> R to Key & Exit)
  const p13: EarthPlatformDef = { x: 560, y: 825, blocks: 2 };
  const p14: EarthPlatformDef = { x: 920, y: 755, blocks: 2 };
  const p15: EarthPlatformDef = { x: 1600, y: 710, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 1600, y: 510, blocks: 2 };
  const p16: EarthPlatformDef = { x: 1960, y: 650, blocks: 2 };
  const p17: EarthPlatformDef = { x: 2550, y: 590, blocks: 3 };

  // Star perches
  const s1Perch: EarthPlatformDef = { x: 1640, y: 1815, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 1860, y: 1165, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 920, y: 550, blocks: 1 };

  return {
    id: 12,
    name: 'Уровень 12: Хрустальный подъём',
    subtitle: 'Три яруса горного серпантина с хитрыми подъёмниками и ловушками!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_6' },
    spawn: { x: 175, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 2610, y: p17.y },
    checkpoints: [{ x: p9.x, y: p9.y }],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, p15, pKey, p16, p17,
      s1Perch, s2Perch, s3Perch,
    ],
    movingPlatforms: [
      { x: 825, y: 2005, endX: 1065, endY: 1965, speed: 136 },
      { x: 2560, y: 1585, endX: 2450, endY: 1435, speed: 132 },
      { x: 1175, y: 1390, endX: 985, endY: 1345, speed: 138 },
      { x: 240, y: 975, endX: 340, endY: 830, speed: 134 },
      { x: 1145, y: 750, endX: 1375, endY: 715, speed: 140 },
      { x: 2180, y: 645, endX: 2295, endY: 600, speed: 140 },
    ],
    mushrooms: [
      { x: 1705, y: p3.y, bounceVy: -870 },
      { x: 2430, y: p5.y, bounceVy: -875 },
      { x: 1920, y: p8.y, bounceVy: -870 },
      { x: 320, y: p11.y, bounceVy: -875 },
      { x: 980, y: p14.y, bounceVy: -870 },
      { x: 1660, y: p15.y, bounceVy: -875 },
    ],
    hedgehogs: [
      hogOn(p1, 124),
      hogOn(p2, 124),
      hogOn(p4, 126),
      hogOn(p7, 126),
      hogOn(p10, 128),
      hogOn(p13, 128),
      hogOn(pKey, 122),
      hogOn(p16, 130),
    ],
    bats: [
      batAt(1640, 1745, 160, 150, worldWidth, 18, 3.7),
      batAt(2000, 1835, 195, 150, worldWidth, 24, 3.7),
      batAt(1860, 1090, 160, 152, worldWidth, 18, 3.8),
      batAt(760, 1225, 195, 152, worldWidth, 22, 3.8),
      batAt(920, 475, 160, 154, worldWidth, 18, 3.8),
      batAt(1960, 535, 195, 154, worldWidth, 22, 3.8),
    ],
    rockDroppers: [
      rockAbove(1290, p2.y, 2.15, 1.0, 410, 300),
      rockAbove(2000, p4.y, 2.15, 1.4, 410, 300),
      rockAbove(2220, p7.y, 2.1, 1.2, 415, 300),
      rockAbove(760, p10.y, 2.1, 1.5, 415, 300),
      rockAbove(1600, pKey.y, 2.1, 1.3, 415, 290),
      rockAbove(1960, p16.y, 2.05, 1.6, 420, 300),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 13: Obsidian Bridge — High-Altitude Aerial Precision Run (Difficulty 13/14)
function buildLevel13(): LevelDef {
  const worldWidth = 5150;
  const worldHeight = 1340;

  const p0: EarthPlatformDef = { x: 220, y: 1060, blocks: 3 };
  const p1: EarthPlatformDef = { x: 590, y: 980, blocks: 2 };
  const p2: EarthPlatformDef = { x: 910, y: 900, blocks: 1 };
  const p3: EarthPlatformDef = { x: 1550, y: 960, blocks: 2 };
  const p4: EarthPlatformDef = { x: 1900, y: 775, blocks: 2 };
  const p5: EarthPlatformDef = { x: 2550, y: 840, blocks: 3 }; // Midpoint Checkpoint
  const p6: EarthPlatformDef = { x: 2920, y: 755, blocks: 1 };
  const p7: EarthPlatformDef = { x: 3560, y: 810, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 3560, y: 605, blocks: 2 };
  const p8: EarthPlatformDef = { x: 3910, y: 730, blocks: 2 };
  const p9: EarthPlatformDef = { x: 4540, y: 660, blocks: 2 };
  const p10: EarthPlatformDef = { x: 4900, y: 585, blocks: 3 };

  // Star perches
  const s1Perch: EarthPlatformDef = { x: 910, y: 695, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 2550, y: 635, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 4540, y: 455, blocks: 1 };

  return {
    id: 13,
    name: 'Уровень 13: Обсидиановый мост',
    subtitle: 'Узкие парящие камни, быстрые платформы и шквал камнепадов!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_7' },
    spawn: { x: 165, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 4960, y: p10.y },
    checkpoints: [{ x: p5.x, y: p5.y }],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, pKey, p8, p9, p10,
      s1Perch, s2Perch, s3Perch,
    ],
    movingPlatforms: [
      { x: 1120, y: 905, endX: 1325, endY: 955, speed: 142 },
      { x: 2130, y: 785, endX: 2295, endY: 830, speed: 144 },
      { x: 3130, y: 760, endX: 3335, endY: 805, speed: 146 },
      { x: 4140, y: 720, endX: 4315, endY: 670, speed: 148 },
    ],
    mushrooms: [
      { x: 910, y: p2.y, bounceVy: -875 },
      { x: 1615, y: p3.y, bounceVy: -875 },
      { x: 2430, y: p5.y, bounceVy: -875 },
      { x: 3625, y: p7.y, bounceVy: -875 },
      { x: 4605, y: p9.y, bounceVy: -875 },
    ],
    hedgehogs: [
      hogOn(p1, 128),
      hogOn(p3, 126, 28, 92),
      hogOn(p4, 130),
      hogOn(pKey, 126),
      hogOn(p8, 132),
      hogOn(p9, 130, 28, 92),
    ],
    bats: [
      batAt(910, 620, 160, 154, worldWidth, 18, 3.8),
      batAt(1900, 660, 195, 156, worldWidth, 24, 3.8),
      batAt(2550, 560, 155, 156, worldWidth, 18, 3.8),
      batAt(2920, 645, 185, 158, worldWidth, 22, 3.9),
      batAt(3910, 615, 195, 158, worldWidth, 24, 3.9),
      batAt(4540, 380, 155, 160, worldWidth, 18, 3.9),
    ],
    rockDroppers: [
      rockAbove(590, p1.y, 2.05, 1.0, 420, 320),
      rockAbove(1550, p3.y, 2.05, 1.3, 420, 320),
      rockAbove(1900, p4.y, 2.0, 1.6, 425, 320),
      rockAbove(2920, p6.y, 2.0, 1.2, 425, 310),
      rockAbove(3560, pKey.y, 2.0, 1.5, 425, 300),
      rockAbove(3910, p8.y, 1.95, 1.1, 430, 310),
      rockAbove(4540, p9.y, 1.95, 1.4, 430, 310),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// LEVEL 14: Citadel Steps — Grand Pre-Boss Fortress Ascent (Difficulty 14/14)
function buildLevel14(): LevelDef {
  const worldWidth = 2450;
  const worldHeight = 2900;

  // Lower Approach (L -> R)
  const p0: EarthPlatformDef = { x: 240, y: 2700, blocks: 3 };
  const p1: EarthPlatformDef = { x: 610, y: 2615, blocks: 2 };
  const p2: EarthPlatformDef = { x: 1290, y: 2545, blocks: 2 };
  const p3: EarthPlatformDef = { x: 1650, y: 2465, blocks: 2 };
  const p4: EarthPlatformDef = { x: 2040, y: 2380, blocks: 2 };

  // East Ascent
  const p5: EarthPlatformDef = { x: 2170, y: 2180, blocks: 2 };
  const p6: EarthPlatformDef = { x: 1850, y: 1930, blocks: 2 };
  const p7: EarthPlatformDef = { x: 1490, y: 1845, blocks: 2 };
  const p8: EarthPlatformDef = { x: 1120, y: 1760, blocks: 3 }; // Midpoint Checkpoint
  const p9: EarthPlatformDef = { x: 460, y: 1680, blocks: 2 };

  // West Ascent
  const p10: EarthPlatformDef = { x: 290, y: 1480, blocks: 2 };
  const p11: EarthPlatformDef = { x: 610, y: 1225, blocks: 2 };
  const p12: EarthPlatformDef = { x: 960, y: 1140, blocks: 2 };
  const p13: EarthPlatformDef = { x: 1640, y: 1065, blocks: 2 };
  const p14: EarthPlatformDef = { x: 2010, y: 980, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 2140, y: 780, blocks: 2 };

  // Upper Citadel Bridge (R -> L to Gate)
  const p15: EarthPlatformDef = { x: 1740, y: 695, blocks: 2 };
  const p16: EarthPlatformDef = { x: 1060, y: 620, blocks: 2 };
  const p17: EarthPlatformDef = { x: 690, y: 540, blocks: 2 };
  const p18: EarthPlatformDef = { x: 310, y: 460, blocks: 3 };

  // Star perches
  const s1Perch: EarthPlatformDef = { x: 1650, y: 2260, blocks: 1 };
  const s2Perch: EarthPlatformDef = { x: 960, y: 935, blocks: 1 };
  const s3Perch: EarthPlatformDef = { x: 1060, y: 415, blocks: 1 };

  return {
    id: 14,
    name: 'Уровень 14: Ступени цитадели',
    subtitle: 'Последний рубеж перед троном Стража — соберись с силами!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_7' },
    spawn: { x: 185, y: p0.y },
    spawnFacing: 1,
    keyPos: { x: 2195, y: pKey.y - 58 },
    doorPos: { x: 245, y: p18.y },
    checkpoints: [{ x: p8.x, y: p8.y }],
    platforms: [
      p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13, p14, pKey, p15, p16, p17, p18,
      s1Perch, s2Perch, s3Perch,
    ],
    movingPlatforms: [
      { x: 835, y: 2605, endX: 1065, endY: 2555, speed: 146 },
      { x: 2170, y: 2080, endX: 2075, endY: 1935, speed: 142 },
      { x: 845, y: 1750, endX: 685, endY: 1690, speed: 148 },
      { x: 290, y: 1380, endX: 385, endY: 1230, speed: 144 },
      { x: 1185, y: 1135, endX: 1415, endY: 1075, speed: 150 },
      { x: 1515, y: 690, endX: 1285, endY: 630, speed: 152 },
    ],
    mushrooms: [
      { x: 1715, y: p3.y, bounceVy: -875 },
      { x: 2105, y: p4.y, bounceVy: -875 },
      { x: 395, y: p9.y, bounceVy: -875 },
      { x: 1025, y: p12.y, bounceVy: -875 },
      { x: 2075, y: p14.y, bounceVy: -875 },
      { x: 1125, y: p16.y, bounceVy: -875 },
    ],
    hedgehogs: [
      hogOn(p1, 130),
      hogOn(p2, 132),
      hogOn(p6, 134),
      hogOn(p7, 134),
      hogOn(p11, 136),
      hogOn(p13, 136),
      hogOn(pKey, 128, 28, 92),
      hogOn(p15, 138),
      hogOn(p17, 138),
    ],
    bats: [
      batAt(1650, 2190, 160, 156, worldWidth, 18, 3.8),
      batAt(1490, 1735, 195, 158, worldWidth, 24, 3.9),
      batAt(960, 865, 160, 160, worldWidth, 18, 3.9),
      batAt(1640, 955, 195, 160, worldWidth, 24, 3.9),
      batAt(1060, 345, 160, 162, worldWidth, 18, 4.0),
      batAt(690, 425, 190, 162, worldWidth, 22, 4.0),
    ],
    rockDroppers: [
      rockAbove(1290, p2.y, 1.95, 1.0, 430, 300),
      rockAbove(1850, p6.y, 1.95, 1.3, 430, 300),
      rockAbove(460, p9.y, 1.95, 1.5, 430, 300),
      rockAbove(610, p11.y, 1.9, 1.1, 435, 300),
      rockAbove(1640, p13.y, 1.9, 1.4, 435, 300),
      rockAbove(1740, p15.y, 1.9, 1.2, 435, 290),
      rockAbove(690, p17.y, 1.85, 1.6, 440, 290),
    ],
    stars: [
      { x: s1Perch.x, y: s1Perch.y - 52 },
      { x: s2Perch.x, y: s2Perch.y - 52 },
      { x: s3Perch.x, y: s3Perch.y - 52 },
    ],
  };
}

// Level 15 (Final Boss Arena — moved from Level 9, arena layout unchanged!)
const LEVEL_15_BOSS: LevelDef = {
  id: 15,
  name: 'Уровень 15: Громорог',
  subtitle: 'Перепрыгни на арену, уклоняйся от атак и опали Стража пламенем!',
  worldWidth: 1680,
  worldHeight: 900,
  background: {
    type: 'image',
    key: 'bg_level_8',
  },
  spawn: { x: 205, y: 720 },
  keyPos: { x: 1010, y: 685 },
  keyFromBoss: true,
  doorPos: { x: 1525, y: 740 },
  checkpoints: [],
  platforms: [
    // Starting platform right beside the boss arena (disappears once hero jumps onto the arena)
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
  buildLevel9(),
  buildLevel10(),
  buildLevel11(),
  buildLevel12(),
  buildLevel13(),
  buildLevel14(),
  LEVEL_15_BOSS,
];
