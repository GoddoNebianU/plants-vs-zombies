import EventEmitter from 'eventemitter3';
import { PLANT_ORDER, START_SUN, type PlantType, type Tool, type ZombieType } from './config';
import type { Message } from './i18n';
import { buildRun, type GameMode, type RunSpec } from './run';

export type GameEvents = {
  banner: [Message];
  gameover: ['win' | 'lose'];
  toast: [Message];
  sunCollected: [number];
};

export class GameState extends EventEmitter<GameEvents> {
  sun = START_SUN;
  selected: Tool = null;
  cooldowns: Record<PlantType, number> = {
    sunflower: 0,
    peashooter: 0,
    wallnut: 0,
    snowpea: 0,
    cherrybomb: 0,
    repeater: 0,
  };

  mode: GameMode = 'classic';
  cycle = 1;
  wave = 0;
  totalWaves: number;
  waves: ZombieType[][];
  defeated = 0;
  totalZombies: number;
  zombiesLeft: number;
  hpScale = 1;
  sunInterval: number;
  paused = false;
  over: 'win' | 'lose' | null = null;
  muted = false;

  mowersUsed = 0;
  stars = 0;
  bestWave = 0;
  newBestWave = false;
  newBestStars = false;
  unlockedEndless = false;

  constructor(mode: GameMode = 'classic') {
    super();
    const run = buildRun(mode, 1);
    this.mode = run.mode;
    this.cycle = run.cycle;
    this.totalWaves = run.totalWaves;
    this.waves = run.waves;
    this.totalZombies = run.totalZombies;
    this.zombiesLeft = run.totalZombies;
    this.hpScale = run.hpScale;
    this.sunInterval = run.sunInterval;
  }

  applyRun(run: RunSpec): void {
    this.mode = run.mode;
    this.cycle = run.cycle;
    this.totalWaves = run.totalWaves;
    this.waves = run.waves;
    this.totalZombies = run.totalZombies;
    this.zombiesLeft = run.totalZombies;
    this.hpScale = run.hpScale;
    this.sunInterval = run.sunInterval;
    this.wave = 0;
    this.defeated = 0;
  }

  tickCooldowns(dt: number): void {
    for (const type of PLANT_ORDER) {
      if (this.cooldowns[type] > 0) {
        this.cooldowns[type] = Math.max(0, this.cooldowns[type] - dt);
      }
    }
  }
}
