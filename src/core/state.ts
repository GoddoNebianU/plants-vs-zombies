import EventEmitter from 'eventemitter3';
import {
  PLANT_ORDER,
  START_SUN,
  TOTAL_ZOMBIES,
  WAVES,
  type PlantType,
  type Tool,
} from './config';

export type GameEvents = {
  banner: [string];
  gameover: ['win' | 'lose'];
  toast: [string];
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
  wave = 0;
  totalWaves = WAVES.length;
  defeated = 0;
  totalZombies = TOTAL_ZOMBIES;
  zombiesLeft = TOTAL_ZOMBIES;
  paused = false;
  over: 'win' | 'lose' | null = null;
  muted = false;

  tickCooldowns(dt: number): void {
    for (const type of PLANT_ORDER) {
      if (this.cooldowns[type] > 0) {
        this.cooldowns[type] = Math.max(0, this.cooldowns[type] - dt);
      }
    }
  }

}
