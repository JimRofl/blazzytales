export interface EarthPlatformDef {
  x: number; // center X
  y: number; // top grass surface Y
  blocks: number; // number of 120px earth blocks wide
  isStartPlatform?: boolean;
  extendGroundFill?: boolean; // draws solid earth/stone sub-ground down to world bottom
  style?: 'earth' | 'ruin' | 'wood';
  widthPx?: number; // optional explicit width for wood/branch one-way platforms
}

export interface SuspensionBridgeDef {
  x: number; // center X
  y: number; // top walkable plank surface Y
  width: number; // total horizontal span in px
}

export interface ClimbRopeDef {
  x: number; // center X
  topY: number; // top anchor Y
  bottomY: number; // bottom tip Y
}

export interface ThornPitDef {
  x: number; // left X
  y: number; // bottom base Y of the thorns
  width: number; // horizontal span in px
}

export interface SceneryPropDef {
  key: string;
  x: number;
  y: number;
  scale: number;
  depth?: number;
  originX?: number;
  originY?: number;
  flipX?: boolean;
  alpha?: number;
}

export interface SolidWallDef {
  x: number; // left X
  y: number; // top Y
  cols: number; // 64px stone wall blocks wide
  rows: number; // 64px stone wall blocks tall
}

export interface SecretWallDef {
  x: number; // left X
  y: number; // top Y
  cols: number; // 64px illusory stone wall blocks wide
  rows: number; // 64px illusory stone wall blocks tall
}

export interface ArmadilloDef {
  x: number;
  y: number; // feet Y (top of ground/platform)
  minX: number;
  maxX: number;
  speed: number;
  walkDuration?: number;
  curlDuration?: number;
}

export interface EchidnaDef {
  x: number;
  y: number; // feet Y (top of ground/platform)
  minX: number;
  maxX: number;
  speed: number;
}

export interface RetractableSpikeDef {
  x: number; // center X
  y: number; // ground surface Y
  upDuration?: number;
  downDuration?: number;
  initialOffsetSec?: number;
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
  style?: 'classic' | 'glow';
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
  suspensionBridges?: SuspensionBridgeDef[];
  climbRopes?: ClimbRopeDef[];
  thornPits?: ThornPitDef[];
  sceneryProps?: SceneryPropDef[];
  coins?: PointDef[];
  solidWalls?: SolidWallDef[];
  secretWalls?: SecretWallDef[];
  movingPlatforms: MovingPlatformDef[];
  mushrooms: MushroomDef[];
  hedgehogs: HedgehogDef[];
  bats: BatDef[];
  armadillos?: ArmadilloDef[];
  echidnas?: EchidnaDef[];
  retractableSpikes?: RetractableSpikeDef[];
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
  name: 'Уровень 15: Гаврюша',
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
    name: 'Гаврюша',
    x: 1180,
    y: 740,
    minX: 495,
    maxX: 1525,
    maxHp: 10,
    chargeSpeed: 540,
    triggerX: 425,
  },
};

// EPISODE 2, LEVEL 1: Wide Stone Labyrinth with Solid Walls, Secret Passages, Pits, Spikes, Armadillos & Echidnas
function buildEp2Level1(): LevelDef {
  const worldWidth = 5400;
  const worldHeight = 1280;
  const groundY = 1040;

  // 5 wide earth ground segments separated by 4 jumpable pits/chasms (160–164px edge-to-edge)
  const g1: EarthPlatformDef = { x: 475, y: groundY, blocks: 8, extendGroundFill: true }; // 0..950
  const g2: EarthPlatformDef = { x: 1585, y: groundY, blocks: 8, extendGroundFill: true }; // 1110..2060
  const g3: EarthPlatformDef = { x: 2699, y: groundY, blocks: 8, extendGroundFill: true }; // 2224..3174
  const g4: EarthPlatformDef = { x: 3813, y: groundY, blocks: 8, extendGroundFill: true }; // 3338..4288
  const g5: EarthPlatformDef = { x: 4923, y: groundY, blocks: 8, extendGroundFill: true }; // 4448..5398

  // Elevated platforms & stepping ledges
  const p2a: EarthPlatformDef = { x: 1410, y: 925, blocks: 1 };
  const p3a: EarthPlatformDef = { x: 2540, y: 920, blocks: 1 };
  const p3b: EarthPlatformDef = { x: 2860, y: 840, blocks: 3 };
  const p4a: EarthPlatformDef = { x: 3640, y: 925, blocks: 1 };
  const p4b: EarthPlatformDef = { x: 3800, y: 830, blocks: 1 };
  const p5a: EarthPlatformDef = { x: 4650, y: 780, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 4930, y: 720, blocks: 2 };

  return {
    id: 1,
    name: '2-1 Каменный лабиринт',
    subtitle: 'Ищи потайные проходы в стенах, избегай шипов, броненосцев и игл ехидн!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_5' },
    spawn: { x: 160, y: groundY },
    spawnFacing: 1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 5260, y: groundY },
    checkpoints: [{ x: 2360, y: groundY }],
    platforms: [g1, g2, g3, g4, g5, p2a, p3a, p3b, p4a, p4b, p5a, pKey],
    solidWalls: [
      // Left cavern entrance framing wall
      { x: 0, y: 784, cols: 1, rows: 4 },
      // Zone 2 Stone Ruin (ground hall underneath + upper secret vault)
      { x: 1520, y: 848, cols: 7, rows: 1 }, // Ruin 2nd floor (1520..1968, y=848..912)
      { x: 1520, y: 656, cols: 7, rows: 1 }, // Upper vault roof (1520..1968, y=656..720)
      { x: 1904, y: 720, cols: 1, rows: 2 }, // Upper vault right solid wall
      // Zone 4 Stone Fortress (walkable roof at y=784, secret tunnel underneath at y=912..1040)
      { x: 3920, y: 784, cols: 5, rows: 2 }, // Fortress upper block (3920..4240, y=784..912)
      // Zone 5 Secret Turret housing Star #3
      { x: 5136, y: 720, cols: 4, rows: 1 }, // Turret floor
      { x: 5136, y: 528, cols: 4, rows: 1 }, // Turret roof
      { x: 5328, y: 592, cols: 1, rows: 2 }, // Turret right back wall
    ],
    secretWalls: [
      // Secret Passage #1: Left illusory wall into Zone 2 upper vault (hides Star #1)
      { x: 1520, y: 720, cols: 1, rows: 2 },
      // Secret Passage #2 & #3: Ground-level secret tunnel through Zone 4 fortress (hides Star #2)
      { x: 3920, y: 912, cols: 1, rows: 2 },
      { x: 4176, y: 912, cols: 1, rows: 2 },
      // Secret Passage #4: Illusory left wall of Zone 5 high turret (hides Star #3)
      { x: 5136, y: 592, cols: 1, rows: 2 },
    ],
    movingPlatforms: [],
    mushrooms: [{ x: 4510, y: groundY, bounceVy: -820 }],
    hedgehogs: [],
    bats: [],
    armadillos: [
      { x: 640, y: groundY, minX: 450, maxX: 870, speed: 58, walkDuration: 3.1, curlDuration: 2.2 },
      { x: 2660, y: groundY, minX: 2470, maxX: 2830, speed: 64, walkDuration: 3.0, curlDuration: 2.3 },
      { x: 3710, y: groundY, minX: 3530, maxX: 3875, speed: 68, walkDuration: 2.9, curlDuration: 2.3 },
      { x: 4980, y: groundY, minX: 4860, maxX: 5140, speed: 66, walkDuration: 2.9, curlDuration: 2.2 },
    ],
    echidnas: [
      { x: 1750, y: groundY, minX: 1560, maxX: 1940, speed: 54 },
      { x: 2860, y: p3b.y, minX: 2720, maxX: 3000, speed: 56 },
      { x: 4080, y: 784, minX: 3960, maxX: 4200, speed: 58 },
      { x: 4650, y: p5a.y, minX: 4565, maxX: 4735, speed: 56 },
    ],
    retractableSpikes: [
      { x: 1220, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.0 },
      { x: 1365, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 1.7 },
      { x: 2925, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.4 },
      { x: 3075, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 2.0 },
      { x: 3440, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.9 },
      { x: 4635, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.2 },
      { x: 4780, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 1.8 },
    ],
    rockDroppers: [],
    stars: [
      { x: 1740, y: 792 }, // Star #1: Behind Secret Wall #1 in Zone 2 upper vault
      { x: 4080, y: 985 }, // Star #2: Inside Zone 4 fortress secret wall tunnel
      { x: 5264, y: 665 }, // Star #3: Behind Secret Wall #4 in Zone 5 high turret
    ],
  };
}

export const EP2_LEVEL_1: LevelDef = buildEp2Level1();

// EPISODE 2, LEVEL 2: Massive Ancient Citadel — 5x wider (27000x2400) horizontal & vertical exploration
// with moving platforms, secret passages, pits, retractable spikes, and both old (hedgehogs, bats) & new (armadillos, echidnas) enemies
function buildEp2Level2(): LevelDef {
  const worldWidth = 27000;
  const worldHeight = 2400;
  const groundY = 2160;

  // --- ZONE 1 (0 .. 5320): Outer Courtyard & Sunken Aqueduct ---
  const g1: EarthPlatformDef = { x: 593, y: groundY, blocks: 10, extendGroundFill: true }; // 0..1186
  const g2: EarthPlatformDef = { x: 1825, y: groundY, blocks: 8, extendGroundFill: true }; // 1350..2300
  const g3: EarthPlatformDef = { x: 3335, y: groundY, blocks: 8, extendGroundFill: true }; // 2860..3810
  const g4: EarthPlatformDef = { x: 4563, y: groundY, blocks: 10, extendGroundFill: true }; // 3970..5156

  const p1a: EarthPlatformDef = { x: 3000, y: 2050, blocks: 1 };
  const p1b: EarthPlatformDef = { x: 3180, y: 1945, blocks: 1 };

  // --- ZONE 2 (5320 .. 10500): Twin Stone Towers & Skybridge ---
  const g5: EarthPlatformDef = { x: 5795, y: groundY, blocks: 8, extendGroundFill: true }; // 5320..6270
  const g6: EarthPlatformDef = { x: 7030, y: groundY, blocks: 10, extendGroundFill: true }; // 6437..7623
  const g7: EarthPlatformDef = { x: 8260, y: groundY, blocks: 8, extendGroundFill: true }; // 7785..8735
  const g8: EarthPlatformDef = { x: 9493, y: groundY, blocks: 10, extendGroundFill: true }; // 8900..10086

  // Tower 1 vertical ascent + upper skybridge
  const p2a: EarthPlatformDef = { x: 6040, y: 1955, blocks: 2 };
  const p2b: EarthPlatformDef = { x: 5720, y: 1850, blocks: 2 };
  const p2c: EarthPlatformDef = { x: 5980, y: 1740, blocks: 2 };
  const p2d: EarthPlatformDef = { x: 6620, y: 1380, blocks: 4 };
  const p2e: EarthPlatformDef = { x: 7180, y: 1320, blocks: 3 };
  const p2f: EarthPlatformDef = { x: 8260, y: 1150, blocks: 4 };
  const p2g: EarthPlatformDef = { x: 8780, y: 1290, blocks: 2 };
  const p2h: EarthPlatformDef = { x: 9160, y: 1450, blocks: 2 };
  const p2i: EarthPlatformDef = { x: 9580, y: 1580, blocks: 3 };
  const p2cp: EarthPlatformDef = { x: 10180, y: 1640, blocks: 4 }; // Checkpoint 2 terrace
  // Climb back up from low route (g8) to Checkpoint 2 terrace
  const p2up1: EarthPlatformDef = { x: 9780, y: 1945, blocks: 2 };
  const p2up2: EarthPlatformDef = { x: 10020, y: 1755, blocks: 2 };

  // --- ZONE 3 (10500 .. 16100): Hanging Bridges & Sky Spire ---
  const p3a: EarthPlatformDef = { x: 11260, y: 1600, blocks: 3 };
  const p3b: EarthPlatformDef = { x: 12360, y: 1440, blocks: 4 };
  // Sky Spire vertical climb up to Star #2 (y = 560)
  const p3s1: EarthPlatformDef = { x: 12240, y: 1225, blocks: 2 };
  const p3s2: EarthPlatformDef = { x: 12540, y: 1120, blocks: 2 };
  const p3s3: EarthPlatformDef = { x: 12500, y: 760, blocks: 3 };
  const p3s4: EarthPlatformDef = { x: 12620, y: 560, blocks: 2 };
  // Eastward descent to Checkpoint 3
  const p3c: EarthPlatformDef = { x: 13520, y: 1480, blocks: 4 };
  const p3d: EarthPlatformDef = { x: 14040, y: 1680, blocks: 3 };
  const p3e: EarthPlatformDef = { x: 14540, y: 1900, blocks: 3 };
  const g9: EarthPlatformDef = { x: 15440, y: groundY, blocks: 10, extendGroundFill: true }; // 14847..16033

  // --- ZONE 4 (16100 .. 22160): Labyrinth Bastion (3-Story Stone Citadel) ---
  const g10: EarthPlatformDef = { x: 16788, y: groundY, blocks: 10, extendGroundFill: true }; // 16195..17381
  const g11: EarthPlatformDef = { x: 18138, y: groundY, blocks: 10, extendGroundFill: true }; // 17545..18731
  const p4b: EarthPlatformDef = { x: 16460, y: 1785, blocks: 1 };
  const p4c: EarthPlatformDef = { x: 18140, y: 1648, blocks: 4 };
  const p4d: EarthPlatformDef = { x: 19380, y: 2000, blocks: 2 };
  const g12: EarthPlatformDef = { x: 20453, y: groundY, blocks: 10, extendGroundFill: true }; // 19860..21046
  const g13: EarthPlatformDef = { x: 21685, y: groundY, blocks: 8, extendGroundFill: true }; // 21210..22160

  // --- ZONE 5 (22160 .. 27000): Royal Keep, Golden Key Peak & Exit Gate ---
  const g14: EarthPlatformDef = { x: 22918, y: groundY, blocks: 10, extendGroundFill: true }; // 22325..23511
  const g15: EarthPlatformDef = { x: 24653, y: groundY, blocks: 8, extendGroundFill: true }; // 24178..25128
  const g16: EarthPlatformDef = { x: 26146, y: groundY, blocks: 14, extendGroundFill: true }; // 25317..26975

  const p5a: EarthPlatformDef = { x: 24560, y: 1945, blocks: 2 };
  const p5b: EarthPlatformDef = { x: 24860, y: 1840, blocks: 2 };
  const p5c: EarthPlatformDef = { x: 24760, y: 1420, blocks: 3 };
  const p5d: EarthPlatformDef = { x: 24900, y: 1210, blocks: 2 };
  const pKey: EarthPlatformDef = { x: 25280, y: 1120, blocks: 3 };
  const p5desc1: EarthPlatformDef = { x: 25660, y: 1460, blocks: 2 };
  const p5desc2: EarthPlatformDef = { x: 26000, y: 1800, blocks: 2 };

  return {
    id: 2,
    name: '2-2 Древняя цитадель',
    subtitle: 'Огромная крепость с башнями, потайными ходами, шипами и движущимися платформами!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_6' },
    spawn: { x: 180, y: groundY },
    spawnFacing: 1,
    keyPos: { x: pKey.x, y: pKey.y - 58 },
    doorPos: { x: 26720, y: groundY },
    checkpoints: [
      { x: 5000, y: groundY },
      { x: 10200, y: p2cp.y },
      { x: 15800, y: groundY },
      { x: 21450, y: groundY },
    ],
    platforms: [
      g1, g2, g3, g4, p1a, p1b,
      g5, g6, g7, g8, p2a, p2b, p2c, p2d, p2e, p2f, p2g, p2h, p2i, p2cp, p2up1, p2up2,
      p3a, p3b, p3s1, p3s2, p3s3, p3s4, p3c, p3d, p3e, g9,
      g10, g11, p4b, p4c, p4d, g12, g13,
      g14, g15, g16, p5a, p5b, p5c, p5d, pKey, p5desc1, p5desc2,
    ],
    solidWalls: [
      // Left entrance stone wall
      { x: 0, y: 1904, cols: 1, rows: 4 },
      // Zone 1 Upper Aqueduct Vault (houses Star #1 behind Secret Wall #1)
      { x: 3264, y: 1856, cols: 7, rows: 1 }, // 3264..3712, y=1856..1920
      { x: 3264, y: 1664, cols: 7, rows: 1 }, // 3264..3712, y=1664..1728
      { x: 3648, y: 1728, cols: 1, rows: 2 }, // right back wall
      // Zone 2 Low Route Stone Fortress (walkable roof y=1904, secret tunnel underneath)
      { x: 6784, y: 1904, cols: 6, rows: 2 }, // 6784..7168, y=1904..2032
      // Zone 3 Sky Spire Summit Vault (houses Star #2 behind Secret Wall #2)
      { x: 12800, y: 560, cols: 6, rows: 1 }, // 12800..13184, y=560..624
      { x: 12800, y: 368, cols: 6, rows: 1 }, // 12800..13184, y=368..432
      { x: 13120, y: 432, cols: 1, rows: 2 }, // right back wall
      // Zone 4 3-Story Bastion floors & secret tunnel fortress
      { x: 16512, y: 1904, cols: 10, rows: 1 }, // Bastion Floor 2 (16512..17152)
      { x: 16640, y: 1648, cols: 8, rows: 1 }, // Bastion Floor 3 (16640..17152)
      { x: 17920, y: 1904, cols: 6, rows: 2 }, // East Bastion fortress block (17920..18304)
      // Zone 5 Royal Keep Secret Turret (houses Star #3 behind Secret Wall #3)
      { x: 25536, y: 1120, cols: 5, rows: 1 }, // 25536..25856, y=1120..1184
      { x: 25536, y: 928, cols: 5, rows: 1 }, // 25536..25856, y=928..992
      { x: 25792, y: 992, cols: 1, rows: 2 }, // right back wall
    ],
    secretWalls: [
      // Secret Passage #1: Left illusory wall of Zone 1 Aqueduct Vault (Star #1)
      { x: 3264, y: 1728, cols: 1, rows: 2 },
      // Secret Tunnel through Zone 2 low fortress
      { x: 6784, y: 2032, cols: 1, rows: 2 },
      { x: 7104, y: 2032, cols: 1, rows: 2 },
      // Secret Passage #2: Left illusory wall of Zone 3 Sky Spire Summit Vault (Star #2)
      { x: 12800, y: 432, cols: 1, rows: 2 },
      // Secret Tunnel through Zone 4 East Bastion
      { x: 17920, y: 2032, cols: 1, rows: 2 },
      { x: 18240, y: 2032, cols: 1, rows: 2 },
      // Secret Passage #3: Left illusory wall of Zone 5 Royal Keep Turret (Star #3)
      { x: 25536, y: 992, cols: 1, rows: 2 },
    ],
    movingPlatforms: [
      // Zone 1 Canyon bridge
      { x: 2450, y: 2135, endX: 2710, endY: 2135, speed: 112 },
      // Zone 2 Vertical elevator & high skybridge shuttle
      { x: 6260, y: 1720, endX: 6260, endY: 1410, speed: 108 },
      { x: 7520, y: 1310, endX: 7880, endY: 1180, speed: 116 },
      // Zone 3 Hanging bridge sequence & Sky Spire vertical lift
      { x: 10580, y: 1640, endX: 10960, endY: 1640, speed: 120 },
      { x: 11600, y: 1580, endX: 11980, endY: 1460, speed: 122 },
      { x: 12800, y: 1100, endX: 12800, endY: 790, speed: 115 },
      { x: 12770, y: 1440, endX: 13170, endY: 1440, speed: 124 },
      // Zone 4 Bastion high bridge & double canyon shuttle
      { x: 17320, y: 1648, endX: 17720, endY: 1648, speed: 126 },
      { x: 18890, y: 2130, endX: 19130, endY: 2030, speed: 122 },
      { x: 19640, y: 2020, endX: 19780, endY: 2130, speed: 122 },
      // Zone 5 Royal Keep approach bridge & vertical lift to Key Peak
      { x: 23670, y: 2130, endX: 24030, endY: 2130, speed: 128 },
      { x: 25130, y: 1810, endX: 25130, endY: 1450, speed: 124 },
    ],
    mushrooms: [
      { x: 6140, y: groundY, bounceVy: -855 },
      { x: 9920, y: groundY, bounceVy: -855 },
      { x: 9780, y: p2up1.y, bounceVy: -855 },
      { x: 12480, y: p3b.y, bounceVy: -860 },
      { x: 12390, y: p3s3.y, bounceVy: -855 },
      { x: 16360, y: groundY, bounceVy: -855 },
      { x: 16560, y: 1904, bounceVy: -865 },
      { x: 24360, y: groundY, bounceVy: -865 },
      { x: 24650, y: p5c.y, bounceVy: -865 },
    ],
    // Mix of OLD enemies (Hedgehogs + Bats)
    hedgehogs: [
      hogOn(g1, 88, 520, 48),
      hogOn(g2, 92, 340, 60),
      hogOn(g4, 96, 260, 420),
      hogOn(p2d, 98),
      hogOn(p2f, 102),
      hogOn(p2i, 96),
      hogOn(p3a, 100),
      hogOn(p3c, 104),
      hogOn(g9, 104, 180, 460),
      hogOn(p4c, 106),
      hogOn(g12, 108, 320, 260),
      hogOn(g14, 110, 300, 320),
      hogOn(g16, 112, 360, 460),
    ],
    bats: [
      batAt(2580, 1980, 200, 122, worldWidth, 24, 3.3),
      batAt(3480, 1550, 210, 124, worldWidth, 22, 3.4),
      batAt(6880, 1230, 220, 128, worldWidth, 24, 3.4),
      batAt(7700, 1120, 220, 130, worldWidth, 26, 3.5),
      batAt(9380, 1440, 210, 128, worldWidth, 22, 3.4),
      batAt(10770, 1490, 210, 132, worldWidth, 24, 3.5),
      batAt(12540, 960, 190, 134, worldWidth, 24, 3.5),
      batAt(12960, 1300, 220, 134, worldWidth, 24, 3.5),
      batAt(14300, 1660, 220, 132, worldWidth, 24, 3.5),
      batAt(17520, 1510, 210, 136, worldWidth, 24, 3.6),
      batAt(19380, 1840, 240, 138, worldWidth, 26, 3.6),
      batAt(22900, 1980, 220, 138, worldWidth, 24, 3.6),
      batAt(25280, 980, 200, 142, worldWidth, 24, 3.7),
      batAt(26100, 1940, 240, 140, worldWidth, 24, 3.7),
    ],
    // Mix of NEW enemies (Armadillos + Echidnas — both drop 3-coin / heart like bats)
    armadillos: [
      { x: 1620, y: groundY, minX: 1420, maxX: 1840, speed: 64, walkDuration: 3.0, curlDuration: 2.2 },
      { x: 3420, y: groundY, minX: 3180, maxX: 3680, speed: 66, walkDuration: 3.0, curlDuration: 2.2 },
      { x: 5680, y: groundY, minX: 5400, maxX: 5980, speed: 68, walkDuration: 2.9, curlDuration: 2.2 },
      { x: 7420, y: groundY, minX: 7220, maxX: 7560, speed: 68, walkDuration: 2.9, curlDuration: 2.3 },
      { x: 8260, y: groundY, minX: 7900, maxX: 8620, speed: 70, walkDuration: 2.9, curlDuration: 2.2 },
      { x: 9320, y: groundY, minX: 9020, maxX: 9660, speed: 70, walkDuration: 2.8, curlDuration: 2.2 },
      { x: 15250, y: groundY, minX: 14960, maxX: 15540, speed: 72, walkDuration: 2.8, curlDuration: 2.2 },
      { x: 16840, y: groundY, minX: 16560, maxX: 17260, speed: 72, walkDuration: 2.8, curlDuration: 2.3 },
      { x: 18520, y: groundY, minX: 18350, maxX: 18670, speed: 72, walkDuration: 2.8, curlDuration: 2.2 },
      { x: 20460, y: groundY, minX: 20120, maxX: 20880, speed: 74, walkDuration: 2.8, curlDuration: 2.2 },
      { x: 22920, y: groundY, minX: 22580, maxX: 23340, speed: 74, walkDuration: 2.7, curlDuration: 2.2 },
      { x: 24720, y: groundY, minX: 24500, maxX: 25040, speed: 74, walkDuration: 2.7, curlDuration: 2.2 },
      { x: 25950, y: groundY, minX: 25520, maxX: 26340, speed: 76, walkDuration: 2.7, curlDuration: 2.2 },
    ],
    echidnas: [
      { x: 4380, y: groundY, minX: 4080, maxX: 4680, speed: 58 },
      { x: 6976, y: 1904, minX: 6820, maxX: 7130, speed: 58 },
      { x: 7180, y: p2e.y, minX: 7050, maxX: 7310, speed: 60 },
      { x: 12360, y: p3b.y, minX: 12170, maxX: 12550, speed: 60 },
      { x: 12500, y: p3s3.y, minX: 12370, maxX: 12630, speed: 60 },
      { x: 14540, y: p3e.y, minX: 14410, maxX: 14670, speed: 62 },
      { x: 16880, y: 1904, minX: 16660, maxX: 17100, speed: 62 },
      { x: 16900, y: 1648, minX: 16690, maxX: 17100, speed: 62 },
      { x: 18112, y: 1904, minX: 17960, maxX: 18260, speed: 62 },
      { x: 21800, y: groundY, minX: 21600, maxX: 22060, speed: 64 },
      { x: 24760, y: p5c.y, minX: 24630, maxX: 24890, speed: 64 },
      { x: 25280, y: pKey.y, minX: 25150, maxX: 25410, speed: 64 },
    ],
    retractableSpikes: [
      // Zone 1
      { x: 860, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.0 },
      { x: 1010, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 1.7 },
      { x: 2040, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.5 },
      { x: 2180, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 2.0 },
      { x: 4760, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.8 },
      // Zone 2
      { x: 6610, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.2 },
      { x: 8040, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 1.4 },
      { x: 8510, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.0 },
      { x: 9680, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 1.9 },
      // Zone 3
      { x: 12620, y: p3s4.y, upDuration: 1.5, downDuration: 1.9, initialOffsetSec: 0.6 },
      { x: 15060, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.3 },
      { x: 15540, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 1.8 },
      // Zone 4
      { x: 16720, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.4 },
      { x: 17120, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 2.0 },
      { x: 17740, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.9 },
      { x: 20080, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.1 },
      { x: 20820, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 1.6 },
      // Zone 5
      { x: 22540, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.5 },
      { x: 23280, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 2.1 },
      { x: 24860, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.7 },
      { x: 25620, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 0.2 },
      { x: 26340, y: groundY, upDuration: 1.6, downDuration: 1.8, initialOffsetSec: 1.7 },
    ],
    rockDroppers: [],
    stars: [
      { x: 3500, y: 1800 }, // Star #1: Behind Secret Wall #1 in Zone 1 Upper Aqueduct Vault
      { x: 13000, y: 505 }, // Star #2: Behind Secret Wall #2 at top of Zone 3 Sky Spire
      { x: 25700, y: 1065 }, // Star #3: Behind Secret Wall #3 in Zone 5 Royal Keep Turret
    ],
  };
}

export const EP2_LEVEL_2: LevelDef = buildEp2Level2();

function coinArc(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  count: number,
  arcLift = 42
): PointDef[] {
  const pts: PointDef[] = [];
  for (let i = 0; i < count; i++) {
    const t = count <= 1 ? 0.5 : i / (count - 1);
    const x = Math.round(x1 + (x2 - x1) * t);
    const base = y1 + (y2 - y1) * t;
    const lift = Math.sin(t * Math.PI) * arcLift;
    pts.push({ x, y: Math.round(base - lift) });
  }
  return pts;
}

// EPISODE 2, LEVEL 3: Forest Ruins — Multi-layered mossy stone ruins, suspension bridges,
// wooden scaffolding & waterfall aqueduct, climbable hollow tree with upper branch,
// glowing mushroom bounce pads, thorny bramble pit, coin arcs, and Episode 2 enemies.
function buildEp2Level3(): LevelDef {
  const worldWidth = 3400;
  const worldHeight = 1440;

  // --- SECTION 1: Ancient Shrine Start & Lower/Upper Left Ruins ---
  const pStart: EarthPlatformDef = {
    x: 260,
    y: 1080,
    blocks: 4,
    style: 'ruin',
    extendGroundFill: true,
  }; // 21..499
  const pMidLow: EarthPlatformDef = {
    x: 1010,
    y: 1080,
    blocks: 3,
    style: 'ruin',
    extendGroundFill: true,
  }; // 830..1190
  const pMidStep: EarthPlatformDef = {
    x: 1125,
    y: 975,
    blocks: 1,
    style: 'wood',
    widthPx: 128,
  };
  const pMidUpper: EarthPlatformDef = {
    x: 990,
    y: 870,
    blocks: 2,
    style: 'ruin',
  }; // 869..1111
  const pTopLeft: EarthPlatformDef = {
    x: 315,
    y: 845,
    blocks: 3,
    style: 'ruin',
  }; // 135..495
  const pTempleTop: EarthPlatformDef = {
    x: 175,
    y: 740,
    blocks: 2,
    style: 'ruin',
  }; // 54..296

  // --- SECTION 2: Wooden Scaffolding, Aqueduct & Waterfall Crossing ---
  const pScafLow: EarthPlatformDef = {
    x: 1365,
    y: 945,
    blocks: 2,
    style: 'wood',
    widthPx: 220,
  }; // 1255..1475
  const pScafMid: EarthPlatformDef = {
    x: 1410,
    y: 845,
    blocks: 1,
    style: 'wood',
    widthPx: 140,
  };
  const pScafHigh: EarthPlatformDef = {
    x: 1455,
    y: 745,
    blocks: 2,
    style: 'wood',
    widthPx: 230,
  }; // 1340..1570
  const pAquaDeck: EarthPlatformDef = {
    x: 1785,
    y: 735,
    blocks: 3,
    style: 'ruin',
  }; // 1605..1965 (Midway Checkpoint!)
  const pAquaStar: EarthPlatformDef = {
    x: 1835,
    y: 535,
    blocks: 2,
    style: 'wood',
    widthPx: 185,
  }; // Star #2 high waterfall overlook
  const pFloat: EarthPlatformDef = {
    x: 1740,
    y: 980,
    blocks: 2,
    style: 'ruin',
  }; // Floating mossy stone block in front of waterfall (1619..1861)
  const pWaterBranch: EarthPlatformDef = {
    x: 2155,
    y: 845,
    blocks: 1,
    style: 'wood',
    widthPx: 155,
  }; // Connects upper aqueduct to right cliff

  // --- SECTION 3: Massive Hollow Tree, Climbable Rope, Upper Branch & Exit Portal ---
  const pRightCliff: EarthPlatformDef = {
    x: 2790,
    y: 1040,
    blocks: 9,
    style: 'ruin',
    extendGroundFill: true,
  }; // 2256..3324
  const pTreeLeft: EarthPlatformDef = {
    x: 2475,
    y: 915,
    blocks: 1,
    style: 'wood',
    widthPx: 150,
  };
  // One-way wooden platforms inside the hollow tree trunk
  const pHollow1: EarthPlatformDef = {
    x: 2685,
    y: 930,
    blocks: 1,
    style: 'wood',
    widthPx: 150,
  };
  const pHollow2: EarthPlatformDef = {
    x: 2665,
    y: 815,
    blocks: 1,
    style: 'wood',
    widthPx: 150,
  };
  const pHollow3: EarthPlatformDef = {
    x: 2695,
    y: 700,
    blocks: 1,
    style: 'wood',
    widthPx: 155,
  };
  // Upper-right mossy tree branch (secret Star #3 area!)
  const pTreeBranch: EarthPlatformDef = {
    x: 2940,
    y: 650,
    blocks: 2,
    style: 'ruin',
  }; // 2819..3061
  // High ruin perch for the Golden Key
  const pKeyPerch: EarthPlatformDef = {
    x: 3210,
    y: 745,
    blocks: 2,
    style: 'ruin',
  }; // 3089..3331

  const coins: PointDef[] = [
    // Arc over Lower Suspension Bridge #1
    ...coinArc(555, 1020, 760, 1020, 4, 38),
    // Arc over Upper Suspension Bridge #2 (leading to Star #1)
    ...coinArc(565, 795, 815, 795, 5, 44),
    // Arc from Central Ruin across to Wooden Scaffolding
    ...coinArc(1135, 790, 1345, 710, 4, 46),
    // Cascading arc down from Scaffolding to Floating Waterfall Stone
    ...coinArc(1490, 885, 1735, 920, 4, 42),
    // Arc across the waterfall moving platform to the Right Cliff
    ...coinArc(1920, 895, 2245, 955, 4, 48),
    // Arc from Upper Tree Branch to Golden Key Perch
    ...coinArc(3025, 595, 3165, 665, 4, 46),
  ];

  return {
    id: 3,
    name: '2-3 Лесные руины',
    subtitle: 'Древние руины у водопада: подвесные мосты, дупло великого дерева и шипастая пропасть!',
    worldWidth,
    worldHeight,
    background: { type: 'image', key: 'bg_level_2_3' },
    spawn: { x: 165, y: pStart.y },
    spawnFacing: 1,
    keyPos: { x: 3225, y: pKeyPerch.y - 58 },
    doorPos: { x: 3225, y: pRightCliff.y },
    checkpoints: [{ x: 1735, y: pAquaDeck.y }],
    platforms: [
      pStart,
      pMidLow,
      pMidStep,
      pMidUpper,
      pTopLeft,
      pTempleTop,
      pScafLow,
      pScafMid,
      pScafHigh,
      pAquaDeck,
      pAquaStar,
      pFloat,
      pWaterBranch,
      pRightCliff,
      pTreeLeft,
      pHollow1,
      pHollow2,
      pHollow3,
      pTreeBranch,
      pKeyPerch,
    ],
    suspensionBridges: [
      // Lower wooden suspension bridge connecting start shrine to central ruin
      { x: 665, y: 1086, width: 345 },
      // Upper wooden suspension bridge connecting central ruin to upper-left temple
      { x: 682, y: 858, width: 382 },
    ],
    climbRopes: [
      // Wooden scaffolding climbable rope
      { x: 1350, topY: 745, bottomY: 945 },
      // Massive hollow tree interior climbable vine/rope
      { x: 2682, topY: 645, bottomY: 1020 },
    ],
    thornPits: [
      // Lower chasm thorny purple brambles beneath bridges and waterfall
      { x: 475, y: worldHeight - 18, width: 390 },
      { x: 1170, y: worldHeight - 18, width: 1110 },
    ],
    sceneryProps: [
      // Glowing amber stone lantern shrine at start (left lower)
      { key: 'ruin_arch_decor', x: 165, y: pStart.y + 8, scale: 0.44, depth: 4.5, originY: 1 },
      // Carved stone ruin archway on central cliff
      { key: 'ruin_arch_decor', x: 960, y: pMidLow.y + 8, scale: 0.42, depth: 4.5, originY: 1, flipX: true },
      // Upper-left temple shrine archway behind Star #1
      { key: 'ruin_arch_decor', x: 155, y: pTempleTop.y + 8, scale: 0.38, depth: 4.5, originY: 1 },
      // Massive ancient hollow tree trunk on right cliff
      { key: 'hollow_tree', x: 2690, y: pRightCliff.y + 18, scale: 0.92, depth: 4.3, originY: 1 },
    ],
    coins,
    movingPlatforms: [
      // Mossy log shuttle carrying player across the waterfall mist to the right cliff
      { x: 1965, y: 970, endX: 2145, endY: 930, speed: 95 },
    ],
    mushrooms: [
      // Glowing amber-and-turquoise mushroom bounce pads
      { x: 1152, y: pMidLow.y, bounceVy: -855, style: 'glow' },
      { x: 1915, y: pAquaDeck.y, bounceVy: -855, style: 'glow' },
      { x: 3060, y: pRightCliff.y, bounceVy: -865, style: 'glow' },
    ],
    hedgehogs: [
      hogOn(pMidLow, 84, 34, 96),
      hogOn(pRightCliff, 92, 620, 220),
    ],
    bats: [
      batAt(1560, 625, 195, 112, worldWidth, 22, 3.3),
      batAt(2930, 540, 175, 118, worldWidth, 20, 3.4),
    ],
    armadillos: [
      { x: 325, y: pTopLeft.y, minX: 175, maxX: 460, speed: 66, walkDuration: 3.0, curlDuration: 2.2 },
      { x: 2495, y: pRightCliff.y, minX: 2310, maxX: 2645, speed: 70, walkDuration: 2.9, curlDuration: 2.2 },
    ],
    echidnas: [
      { x: 1795, y: pAquaDeck.y, minX: 1645, maxX: 1865, speed: 58 },
      { x: 3190, y: pKeyPerch.y, minX: 3115, maxX: 3295, speed: 58 },
    ],
    retractableSpikes: [],
    rockDroppers: [],
    stars: [
      { x: 155, y: pTempleTop.y - 54 }, // Star #1: Upper-left ancient stone temple
      { x: 1835, y: pAquaStar.y - 54 }, // Star #2: High aqueduct overlook above the waterfall
      { x: 2965, y: pTreeBranch.y - 54 }, // Star #3: Upper-right branch of the massive hollow tree
    ],
  };
}

export const EP2_LEVEL_3: LevelDef = buildEp2Level3();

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

export function getLevelDef(episodeIndex: number, levelIndex: number): LevelDef {
  if (episodeIndex === 1 && levelIndex === 0) {
    return EP2_LEVEL_1;
  }
  if (episodeIndex === 1 && levelIndex === 1) {
    return EP2_LEVEL_2;
  }
  if (episodeIndex === 1 && levelIndex === 2) {
    return EP2_LEVEL_3;
  }
  return LEVELS[levelIndex] ?? LEVELS[0];
}
