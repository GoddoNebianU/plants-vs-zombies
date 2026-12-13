export const W = 1280;
export const H = 720;

export const COLS = 9;
export const ROWS = 5;
export const CELL_W = 88;
export const CELL_H = 102;
export const LAWN_X = 218;
export const LAWN_Y = 128;
export const LAWN_W = COLS * CELL_W;
export const LAWN_H = ROWS * CELL_H;

export const MOWER_X = 196;

export const cellCenterX = (col: number) => LAWN_X + col * CELL_W + CELL_W / 2;
export const cellCenterY = (row: number) => LAWN_Y + row * CELL_H + CELL_H / 2;
export const groundY = (row: number) => LAWN_Y + row * CELL_H + CELL_H - 12;

export type PlantType =
  | 'sunflower'
  | 'peashooter'
  | 'wallnut'
  | 'snowpea'
  | 'cherrybomb'
  | 'repeater';

export type Tool = PlantType | 'shovel' | null;

export interface PlantDef {
  type: PlantType;
  name: string;
  cost: number;
  cooldown: number;
  hp: number;
  blurb: string;
  accent: number;
}

export const PLANT_DEFS: Record<PlantType, PlantDef> = {
  sunflower: {
    type: 'sunflower',
    name: 'Sunflower',
    cost: 50,
    cooldown: 7,
    hp: 300,
    blurb: 'Makes 25 sun every 10 seconds',
    accent: 0xf4c430,
  },
  peashooter: {
    type: 'peashooter',
    name: 'Peashooter',
    cost: 100,
    cooldown: 7,
    hp: 300,
    blurb: 'Fires a pea every 1.4 seconds',
    accent: 0x62b53c,
  },
  wallnut: {
    type: 'wallnut',
    name: 'Wall-nut',
    cost: 50,
    cooldown: 24,
    hp: 1400,
    blurb: 'Soaks up damage so others can shoot',
    accent: 0xa9743f,
  },
  snowpea: {
    type: 'snowpea',
    name: 'Snow Pea',
    cost: 175,
    cooldown: 8,
    hp: 300,
    blurb: 'Slows zombies to half speed',
    accent: 0x72d7ef,
  },
  cherrybomb: {
    type: 'cherrybomb',
    name: 'Cherry Bomb',
    cost: 150,
    cooldown: 32,
    hp: 250,
    blurb: 'Explodes in a 3x3 area after a short fuse',
    accent: 0xd93a2f,
  },
  repeater: {
    type: 'repeater',
    name: 'Repeater',
    cost: 200,
    cooldown: 8,
    hp: 300,
    blurb: 'Fires two peas per volley',
    accent: 0x3f8f34,
  },
};

export const PLANT_ORDER: PlantType[] = [
  'sunflower',
  'peashooter',
  'wallnut',
  'snowpea',
  'cherrybomb',
  'repeater',
];

export type ZombieType = 'normal' | 'cone' | 'bucket' | 'flag';

export interface ZombieDef {
  type: ZombieType;
  name: string;
  hp: number;
  armor: number;
  speed: number;
  label: string;
}

export const ZOMBIE_DEFS: Record<ZombieType, ZombieDef> = {
  normal: { type: 'normal', name: 'Zombie', hp: 220, armor: 0, speed: 21, label: 'Basic' },
  cone: { type: 'cone', name: 'Conehead', hp: 220, armor: 340, speed: 20, label: 'Armored' },
  bucket: { type: 'bucket', name: 'Buckethead', hp: 220, armor: 760, speed: 18, label: 'Heavy armor' },
  flag: { type: 'flag', name: 'Flag Zombie', hp: 260, armor: 0, speed: 29, label: 'Wave leader' },
};

export const START_SUN = 200;
export const SKY_SUN_INTERVAL = 7.5;
export const SUN_VALUE = 25;
export const PEA_DAMAGE = 20;
export const ZOMBIE_DPS = 68;
export const MOWER_SPEED = 760;

export const WAVES: ZombieType[][] = [
  ['normal'],
  ['normal', 'normal'],
  ['normal', 'cone'],
  ['normal', 'cone', 'normal'],
  ['flag', 'normal', 'cone', 'normal'],
  ['normal', 'normal', 'cone', 'cone', 'bucket'],
  ['normal', 'cone', 'cone', 'bucket', 'normal', 'normal'],
  ['normal', 'normal', 'cone', 'bucket', 'bucket', 'cone'],
  ['normal', 'cone', 'bucket', 'normal', 'cone', 'bucket', 'flag'],
  [
    'flag',
    'normal',
    'normal',
    'cone',
    'cone',
    'bucket',
    'normal',
    'bucket',
    'normal',
    'cone',
    'bucket',
    'normal',
    'cone',
  ],
];

export const TOTAL_ZOMBIES = WAVES.reduce((sum, wave) => sum + wave.length, 0);
