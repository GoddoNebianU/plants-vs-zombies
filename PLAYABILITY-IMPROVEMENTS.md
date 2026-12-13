# PvZ playability — Wave 1, Stage A (progress and stars)

Scope: `Games/plants-vs-zombies`. This stage only makes a completed run leave something behind. Rule-variant levels, the responsive HUD, and the wave-10 clump are deferred to Stage B.

## What changed

### 1. One save record: `bs-progress-v1`

`src/core/save.ts` owns the durable record:

```json
{ "wins": 1, "bestWave": 10, "stars": 3, "endlessUnlocked": true, "muted": false, "lang": "en" }
```

- `wins` counts cleared cycles (classic wins and endless cycles).
- `bestWave` keeps the highest wave reached and never regresses.
- `stars` keeps the best three-star rating ever earned.
- `endlessUnlocked` flips on the first classic win.
- `muted` and `lang` moved out of `bs-muted` / `bs-lang`. On first load the old keys are read, folded into the v1 record, and then removed; settings survive the migration. Corrupt fields are clamped (`normalizeProgress`) instead of crashing the boot.
- Audio and i18n now read/write the same record, so the two sources cannot diverge.

### 2. Three-star rating

| Lawnmowers used | Stars |
| ---: | :---: |
| 0 | ★★★ |
| 1 | ★★☆ |
| 2 or more | ★☆☆ |

`mowersUsed` increments only when `Lawnmower.start()` actually succeeds. The result overlay draws three stars, the best wave, a `NEW RECORD — wave N` line when the wave record falls, and `ENDLESS UNLOCKED` on the first clear. Losses show empty stars and still update `bestWave`.

### 3. Endless mode

Unlocked by the first classic win and started from the menu's right-hand panel.

| Cycle | Waves | Zombies | Zombie HP | Sky sun interval |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 10 | 49 | ×1.00 | 7.500 s |
| 2 | 11 | 63 | ×1.08 | 7.725 s |
| 3 | 12 | 77 | ×1.16 | 7.950 s |
| 4 | 13 | 91 | ×1.24 | 8.175 s |

- Wave count: `round(10 × (1 + 0.10 × (cycle − 1)))`.
- Zombie HP and armor: `1 + 0.08 × (cycle − 1)`.
- Sky-sun interval: `SKY_SUN_INTERVAL × (1 + 0.03 × (cycle − 1))`.
- Waves 1–10 of every cycle reuse the authored `WAVES` table. Extra waves replay the authored finale plus one buckethead, so a cycle still ends on its biggest wave instead of a lone walker.
- Finishing a cycle does not end the run: the cycle is banked (`wins`, `bestWave`), the next run spec is applied, and play continues after a 3.2 s breather. The HUD shows `CYCLE N` under the wave bar; the result overlay only appears on a loss (or a classic win).

### 4. Faster opening

- Prep is 5 seconds, counted against a wall-clock deadline, so a frame-rate dip does not stretch the wait. Pausing shifts the deadline.
- `Start wave now` button at the bottom left during prep; it begins the wave in ~0.3 s.
- The first zombie of wave 1 spawns at the right edge and moves at 125% speed (26.25 px/s), so first contact lands well inside 20 s. The wave-1 banner still fires at the 2.2 s mark.
- Restart/retry keeps the same 5 s prep.

### 5. Menu honesty and progress panel

- The menu no longer advertises `R restart` (R is in-game only). Its control line now says `Enter start`, which works.
- A `YOUR RECORD` card shows victories, the best star rating, and the best wave.
- The `Endless` button is disabled with `Endless — win to unlock` and an explanatory hint until the first clear; after that it is a green `Endless` entry with the scaling summary.

## Verification

All commands run on 2026-12-13, Bun 1.4.5, Chromium (Playwright headless).

| Check | Result |
| --- | --- |
| `bun test` | 9 pass, 0 fail, 45 assertions |
| `bun run typecheck` | zero errors |
| `bun run build` | zero errors; 678 modules; JS 1,696.17 kB (411.95 kB gzip) |
| Star rules | 0 / 1 / 2+ mowers → 3 / 2 / 1 stars (unit test) |
| Save migration | `bs-muted=1`, `bs-lang=zh` → v1 record `{muted:true, lang:'zh'}`, legacy keys removed |
| Save corruption | negative wins, string wave, stars > 3, non-boolean unlock all clamp |
| Endless escalation | cycle 2 → 11 waves, HP ×1.08, sun 7.725 s; cycle 3 → 12 waves, HP ×1.16 |
| Best wave | advances, survives reload, never regresses on a worse run |
| Real 10-wave win | 49/49 zombies, wave 10, 0 mowers, 3 stars, `bestWave=10`, endless unlocked |
| Saved record after win | `{"wins":1,"bestWave":10,"stars":3,"endlessUnlocked":true,...}` |
| Refresh | menu shows `Victories · 1`, three gold stars, `Best wave 10`, enabled `Endless` |
| First zombie in lawn | 16.79 s from clicking Start (≤ 20 s) |
| Retry prep | 5.13 s from clicking Play again (≤ 6 s) |
| Start wave now | wave begins 0.32 s after the click |
| Endless cycle advance | run stays alive, cycle 2, 11 waves / 63 zombies, HP ×1.08, sun 7.725 s, HUD `CYCLE 2` |
| Console / page errors | none |

Screenshots: `screenshots/progress.png` (menu after the saved win) and `screenshots/endless.png` (cycle 2, HUD `CYCLE 2`, cycle banner).

The browser run reached the classic win by playing every authored wave: an automated player collected nothing, let the first zombie enter the lawn for the timing measurement, then killed each subsequent zombie as it spawned until all 49 were stopped. No `finish('win')` shortcut was used for the recorded result.

## Stage B suggestions

1. **Three modifier levels** behind `level.modifier`, reusing the wave table: night (half sky sun), drought (100 starting sun, no sky sun for two waves), and a wave-7 twin-bucket lane (two bucketheads in the same column) to give the advanced plants a job.
2. **Responsive HUD**: scale from `scale.displaySize`, keep every control at least 44 px, and show a rotate-to-landscape cover in portrait instead of shrinking 1280 × 720 to a phone.
3. **Wave-10 cluster**: group five zombies in a 3 × 3 area so Cherry Bomb has an authored best use, and add the 1.5× flag zombie to wave 9.
4. If Endless needs more shape later: a persisted best cycle, a seeded run, and a "next cycle" preview of the scaled numbers.
