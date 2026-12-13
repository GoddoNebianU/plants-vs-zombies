import type { Lang } from './i18n';

/** v1 progress record. One key holds every durable setting and record. */
export interface Progress {
  wins: number;
  bestWave: number;
  stars: number;
  endlessUnlocked: boolean;
  muted: boolean;
  lang: Lang;
}

export const PROGRESS_KEY = 'bs-progress-v1';
export const LEGACY_MUTED_KEY = 'bs-muted';
export const LEGACY_LANG_KEY = 'bs-lang';

export const MAX_STARS = 3;

export const DEFAULT_PROGRESS: Progress = {
  wins: 0,
  bestWave: 0,
  stars: 0,
  endlessUnlocked: false,
  muted: false,
  lang: 'en',
};

/** 3 stars: no lawnmower spent. 2: at most one. 1: a clear that needed two or more. */
export function starsFor(mowersUsed: number): number {
  const used = Math.max(0, Math.floor(Number.isFinite(mowersUsed) ? mowersUsed : 0));
  if (used === 0) return 3;
  if (used === 1) return 2;
  return 1;
}

function intOr(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

export function normalizeProgress(
  raw: unknown,
  legacyMuted = DEFAULT_PROGRESS.muted,
  legacyLang: Lang = DEFAULT_PROGRESS.lang,
): Progress {
  const record =
    raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
  return {
    wins: intOr(record?.wins, DEFAULT_PROGRESS.wins, 0, 999_999),
    bestWave: intOr(record?.bestWave, DEFAULT_PROGRESS.bestWave, 0, 9_999),
    stars: intOr(record?.stars, DEFAULT_PROGRESS.stars, 0, MAX_STARS),
    endlessUnlocked:
      typeof record?.endlessUnlocked === 'boolean'
        ? record.endlessUnlocked
        : DEFAULT_PROGRESS.endlessUnlocked,
    muted: typeof record?.muted === 'boolean' ? record.muted : legacyMuted,
    lang: record?.lang === 'zh' || record?.lang === 'en' ? record.lang : legacyLang,
  };
}

function storageGet(key: string): string | null {
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function storageSet(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    /* private mode: the session still works, it just will not persist */
  }
}

function storageRemove(key: string): void {
  try {
    globalThis.localStorage?.removeItem(key);
  } catch {
    /* ignore */
  }
}

let cached: Progress | null = null;

function persist(progress: Progress): void {
  storageSet(PROGRESS_KEY, JSON.stringify(progress));
}

export function getProgress(): Progress {
  if (cached) return cached;
  const raw = storageGet(PROGRESS_KEY);
  const legacyMuted = storageGet(LEGACY_MUTED_KEY) === '1';
  const legacyLang: Lang = storageGet(LEGACY_LANG_KEY) === 'zh' ? 'zh' : 'en';
  let parsed: unknown = null;
  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
  }
  const next = normalizeProgress(parsed, legacyMuted, legacyLang);
  cached = next;
  // Writing the v1 record here also folds the legacy mute/lang keys into it, so
  // the two sources cannot diverge on the next visit.
  persist(next);
  storageRemove(LEGACY_MUTED_KEY);
  storageRemove(LEGACY_LANG_KEY);
  return next;
}

export function updateProgress(patch: Partial<Progress>): Progress {
  const next = { ...getProgress(), ...patch };
  cached = next;
  persist(next);
  return next;
}

export interface Outcome {
  win: boolean;
  wave: number;
  stars: number;
  unlockEndless?: boolean;
}

export interface OutcomeRecord {
  progress: Progress;
  newBestWave: boolean;
  newBestStars: boolean;
  unlockedEndless: boolean;
}

/** Apply a finished run (or a completed endless cycle) to the saved record. */
export function recordOutcome(outcome: Outcome): OutcomeRecord {
  const before = getProgress();
  const wave = Math.max(0, Math.floor(Number.isFinite(outcome.wave) ? outcome.wave : 0));
  const runStars = outcome.win
    ? Math.max(0, Math.min(MAX_STARS, Math.floor(outcome.stars)))
    : 0;
  const next: Progress = {
    wins: before.wins + (outcome.win ? 1 : 0),
    bestWave: Math.max(before.bestWave, wave),
    stars: Math.max(before.stars, runStars),
    endlessUnlocked: before.endlessUnlocked || Boolean(outcome.unlockEndless),
    muted: before.muted,
    lang: before.lang,
  };
  cached = next;
  persist(next);
  return {
    progress: next,
    newBestWave: wave > before.bestWave,
    newBestStars: runStars > before.stars,
    unlockedEndless: !before.endlessUnlocked && next.endlessUnlocked,
  };
}

/** Test hook: drop the in-memory record so the next read hits storage again. */
export function resetProgressCache(): void {
  cached = null;
}
