import { beforeEach, describe, expect, test } from 'bun:test';
import {
  LEGACY_LANG_KEY,
  LEGACY_MUTED_KEY,
  PROGRESS_KEY,
  getProgress,
  normalizeProgress,
  recordOutcome,
  resetProgressCache,
  starsFor,
  updateProgress,
} from '../src/core/save';
import {
  buildRun,
  endlessHpScale,
  endlessSunInterval,
  endlessWaveCount,
  wavesForCycle,
} from '../src/core/run';
import { WAVES } from '../src/core/config';

class MemoryStorage {
  private data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, String(value));
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  clear(): void {
    this.data.clear();
  }

  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }

  get length(): number {
    return this.data.size;
  }
}

const storage = new MemoryStorage();
Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });

beforeEach(() => {
  storage.clear();
  resetProgressCache();
});

describe('star rating', () => {
  test('no mower is three stars, one is two, two or more is one', () => {
    expect(starsFor(0)).toBe(3);
    expect(starsFor(1)).toBe(2);
    expect(starsFor(2)).toBe(1);
    expect(starsFor(5)).toBe(1);
  });
});

describe('save migration', () => {
  test('folds legacy mute and language into bs-progress-v1', () => {
    storage.setItem(LEGACY_MUTED_KEY, '1');
    storage.setItem(LEGACY_LANG_KEY, 'zh');
    const progress = getProgress();
    expect(progress).toEqual({
      wins: 0,
      bestWave: 0,
      stars: 0,
      endlessUnlocked: false,
      muted: true,
      lang: 'zh',
    });
    const raw = storage.getItem(PROGRESS_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw!)).toEqual(progress);
    expect(storage.getItem(LEGACY_MUTED_KEY)).toBeNull();
    expect(storage.getItem(LEGACY_LANG_KEY)).toBeNull();
  });

  test('an existing v1 record wins over legacy keys', () => {
    storage.setItem(
      PROGRESS_KEY,
      JSON.stringify({
        wins: 4,
        bestWave: 11,
        stars: 2,
        endlessUnlocked: true,
        muted: false,
        lang: 'en',
      }),
    );
    storage.setItem(LEGACY_MUTED_KEY, '1');
    storage.setItem(LEGACY_LANG_KEY, 'zh');
    expect(getProgress()).toMatchObject({
      wins: 4,
      bestWave: 11,
      stars: 2,
      endlessUnlocked: true,
      muted: false,
      lang: 'en',
    });
  });

  test('corrupt fields fall back to clamped defaults', () => {
    const progress = normalizeProgress(
      { wins: -3, bestWave: '12', stars: 9, endlessUnlocked: 'yes', muted: 'no', lang: 'fr' },
      true,
      'zh',
    );
    expect(progress).toEqual({
      wins: 0,
      bestWave: 12,
      stars: 3,
      endlessUnlocked: false,
      muted: true,
      lang: 'zh',
    });
  });

  test('setting updates persist through the record', () => {
    updateProgress({ muted: true, lang: 'zh' });
    resetProgressCache();
    expect(getProgress()).toMatchObject({ muted: true, lang: 'zh' });
  });
});

describe('run records', () => {
  test('best wave never regresses and stars keep their maximum', () => {
    const first = recordOutcome({ win: true, wave: 10, stars: 3, unlockEndless: true });
    expect(first.progress).toMatchObject({
      wins: 1,
      bestWave: 10,
      stars: 3,
      endlessUnlocked: true,
    });
    expect(first.newBestWave).toBe(true);
    expect(first.newBestStars).toBe(true);
    expect(first.unlockedEndless).toBe(true);

    const worse = recordOutcome({ win: false, wave: 4, stars: 3 });
    expect(worse.progress.bestWave).toBe(10);
    expect(worse.progress.stars).toBe(3);
    expect(worse.progress.wins).toBe(1);
    expect(worse.newBestWave).toBe(false);

    const better = recordOutcome({ win: true, wave: 12, stars: 1 });
    expect(better.progress.bestWave).toBe(12);
    expect(better.progress.stars).toBe(3);
    expect(better.progress.wins).toBe(2);
    expect(better.newBestWave).toBe(true);
    expect(better.newBestStars).toBe(false);
  });

  test('the record survives a reload', () => {
    recordOutcome({ win: true, wave: 10, stars: 3, unlockEndless: true });
    resetProgressCache();
    expect(getProgress()).toMatchObject({
      wins: 1,
      bestWave: 10,
      stars: 3,
      endlessUnlocked: true,
    });
  });
});

describe('endless scaling', () => {
  test('waves, HP and sun interval step every cycle', () => {
    expect(endlessWaveCount(1)).toBe(WAVES.length);
    expect(endlessWaveCount(2)).toBe(11);
    expect(endlessWaveCount(3)).toBe(12);
    expect(endlessHpScale(1)).toBe(1);
    expect(endlessHpScale(2)).toBeCloseTo(1.08, 6);
    expect(endlessHpScale(3)).toBeCloseTo(1.16, 6);
    expect(endlessSunInterval(1)).toBe(7.5);
    expect(endlessSunInterval(2)).toBeCloseTo(7.725, 6);
    expect(endlessSunInterval(3)).toBeCloseTo(7.95, 6);
  });

  test('a cycle reuses the authored table and adds a surge wave', () => {
    const cycle2 = wavesForCycle(2);
    expect(cycle2.length).toBe(11);
    expect(cycle2.slice(0, WAVES.length)).toEqual(WAVES);
    expect(cycle2[10].length).toBeGreaterThan(WAVES[0].length);
    const run = buildRun('endless', 2);
    expect(run.totalWaves).toBe(11);
    expect(run.totalZombies).toBe(run.waves.reduce((sum, wave) => sum + wave.length, 0));
    expect(run.hpScale).toBeCloseTo(1.08, 6);
    const classic = buildRun('classic');
    expect(classic.totalWaves).toBe(10);
    expect(classic.totalZombies).toBe(49);
    expect(classic.hpScale).toBe(1);
    expect(classic.sunInterval).toBe(7.5);
  });
});
