import { SKY_SUN_INTERVAL, WAVES, type ZombieType } from './config';

export type GameMode = 'classic' | 'endless';

export const ENDLESS_WAVE_STEP = 0.1;
export const ENDLESS_HP_STEP = 0.08;
export const ENDLESS_SUN_STEP = 0.03;

export interface RunSpec {
  mode: GameMode;
  cycle: number;
  totalWaves: number;
  waves: ZombieType[][];
  totalZombies: number;
  hpScale: number;
  sunInterval: number;
}

const BASE_WAVES: ZombieType[][] = WAVES.map((wave) => [...wave]);
const SURGE_WAVE: ZombieType[] = [...WAVES[WAVES.length - 1], 'bucket'];

/** Cycle 1 is the base ten waves; each later cycle adds 10% of the base count. */
export function endlessWaveCount(cycle: number): number {
  const safe = Math.max(1, Math.floor(cycle));
  return Math.round(WAVES.length * (1 + ENDLESS_WAVE_STEP * (safe - 1)));
}

export function endlessHpScale(cycle: number): number {
  return 1 + ENDLESS_HP_STEP * (Math.max(1, Math.floor(cycle)) - 1);
}

export function endlessSunInterval(cycle: number): number {
  return SKY_SUN_INTERVAL * (1 + ENDLESS_SUN_STEP * (Math.max(1, Math.floor(cycle)) - 1));
}

/**
 * Reuses the authored wave table for the first ten waves of every cycle.
 * Extra waves replay the authored finale as a surge, so a cycle still ends on
 * the biggest wave while the HP and economy curves carry the real escalation.
 */
export function wavesForCycle(cycle: number): ZombieType[][] {
  const count = endlessWaveCount(cycle);
  const waves = BASE_WAVES.slice(0, Math.min(count, BASE_WAVES.length));
  for (let i = waves.length; i < count; i += 1) waves.push([...SURGE_WAVE]);
  return waves;
}

export function buildRun(mode: GameMode, cycle = 1): RunSpec {
  const safeCycle = Math.max(1, Math.floor(cycle));
  const waves = mode === 'endless' ? wavesForCycle(safeCycle) : BASE_WAVES;
  return {
    mode,
    cycle: safeCycle,
    totalWaves: waves.length,
    waves,
    totalZombies: waves.reduce((sum, wave) => sum + wave.length, 0),
    hpScale: mode === 'endless' ? endlessHpScale(safeCycle) : 1,
    sunInterval: mode === 'endless' ? endlessSunInterval(safeCycle) : SKY_SUN_INTERVAL,
  };
}
