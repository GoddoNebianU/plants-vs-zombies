# Backyard Siege: Plants vs. Zombies

[简体中文](README.zh-CN.md) · [Play in your browser](https://GoddoNebianU.github.io/plants-vs-zombies/)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8A2BE2?logo=phaser&logoColor=white)](https://phaser.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![Deploy](https://github.com/GoddoNebianU/plants-vs-zombies/actions/workflows/deploy.yml/badge.svg)](https://github.com/GoddoNebianU/plants-vs-zombies/actions/workflows/deploy.yml)

A complete browser remake of the Plants vs. Zombies day level: a five-lane, nine-tile lawn, six plants, four zombie types, and ten hand-tuned waves ending in a 13-zombie siege. Clears are recorded, rated out of three stars, and unlock an endless mode that raises the wave table every cycle. Everything you see and hear is generated at runtime — Canvas 2D textures, simplex-noise lawn grain, particles, and 22.05 kHz WAV sounds synthesized into data URIs — so the game loads with no image, audio, or font assets. The interface ships in English and Simplified Chinese, with a persistent switch on the menu and in the HUD.

![Main menu](screenshots/menu.png)

## Features

- **5 × 9 lawn** with a house, porch, five single-use lawnmowers, checkerboard turf, and a day sky.
- **Sun economy:** start with 200 sun; sky sun drops every 7.5 s and each Sunflower produces 25 sun every 10 s. Packets dim when unaffordable or cooling down, with a numeric cooldown overlay.
- **Six plants:** Sunflower, Peashooter, Wall-nut, Snow Pea, Cherry Bomb, and Repeater, each with its own cost, recharge, HP, and behavior.
- **Four zombies:** basic, conehead, buckethead, and flag-bearing wave leader. Helmet armor absorbs damage and visually degrades before the head is exposed.
- **Ten waves, 49 zombies:** wave sizes ramp `1, 2, 2, 3, 4, 5, 6, 6, 7, 13`; the final wave is flagged as a huge wave.
- **Lawnmowers:** one per row, triggered once when a zombie reaches the house. A second breach in the same row ends the run.
- **Stars and records:** a clear is worth 3 stars with no lawnmower spent, 2 stars with one, and 1 star with two or more. The result screen shows the three-star rating, best wave, and a new-record line.
- **Endless mode:** the first clear unlocks it. Every completed cycle adds 10% waves, 8% zombie HP and armor, and 3% to the sky-sun interval; the HUD shows the current `CYCLE N` and the run continues until the lawn falls.
- **Save record:** `bs-progress-v1` stores `{wins, bestWave, stars, endlessUnlocked, muted, lang}`; the old `bs-muted` / `bs-lang` keys are migrated on first load. Menu, best rating, best wave, and the endless entry survive a refresh.
- **Fast openings:** a 5-second prep with a wall-clock countdown, a `Start wave now` button, and an opening zombie that reaches the lawn in under 20 seconds. Retry prep is the same 5 seconds.
- **Full match loop:** main menu with field guide and progress card, pause overlay, restart, return to menu, win/lose summary with kill, wave, stars, and best-wave stats.
- **English / 中文:** a visible `EN / 中文` switch in the menu and HUD (also reachable over pause and result overlays) updates every label immediately, sets `document.documentElement.lang`, and persists to `localStorage`.
- **Juice:** idle bobbing, shooting recoil, eating reactions, hit flashes, particle bursts, cherry-bomb screen shake and flash, and synthesized sound effects.
- **Persistent settings:** mute and language live in the same versioned record and survive reloads.
- **Responsive canvas:** Phaser `Scale.FIT` keeps the 1280 × 720 stage fully visible on smaller windows.

![Early defense with a sunflower, peashooter, and wall-nut](screenshots/gameplay.png)

![Menu showing one victory, three stars, best wave 10, and the unlocked Endless entry](screenshots/progress.png)

![Endless cycle 2 with the cycle banner and the CYCLE 2 HUD](screenshots/endless.png)

## Controls

| Input | Action |
| --- | --- |
| Mouse / tap | Collect sun, pick a seed packet, plant or dig on a tile |
| `EN` / `中文` | Switch language (menu and in-game HUD); the choice persists |
| `1` – `6` | Select Sunflower, Peashooter, Wall-nut, Snow Pea, Cherry Bomb, Repeater |
| `7` | Select the shovel (no refund) |
| `Esc`, `P`, or `Space` | Pause or resume |
| `M` | Mute or unmute |
| `R` | Restart the level |
| `Enter` | Start from the main menu; `Esc` closes the field guide |
| `Start wave now` | During prep, begin the wave immediately instead of waiting out the 5 s countdown |

On the menu, **How to play** opens the field guide, and **Sound on/off** toggles audio before the run starts. Placing a plant clears the current selection; pressing the same packet key again deselects it.

## Roster

| Plant | Cost | Recharge | HP | Behavior |
| --- | ---: | ---: | ---: | --- |
| Sunflower | 50 | 7 s | 300 | Produces 25 sun every 10 s |
| Peashooter | 100 | 7 s | 300 | Fires a 20-damage pea every 1.4 s |
| Wall-nut | 50 | 24 s | 1400 | Pure blocker; texture cracks below 62% HP |
| Snow Pea | 175 | 8 s | 300 | 20-damage pea plus a 3.2 s slow (half speed) |
| Cherry Bomb | 150 | 32 s | 250 | 3 × 3 blast for 1900 damage after a 1.35 s fuse |
| Repeater | 200 | 8 s | 300 | Fires two peas per volley, 150 ms apart |

| Zombie | Base HP | Armor | Speed | Notes |
| --- | ---: | ---: | ---: | --- |
| Zombie | 220 | 0 | 21 px/s | Standard walker |
| Conehead | 220 | 340 | 20 px/s | Cone degrades at 45% armor |
| Buckethead | 220 | 760 | 18 px/s | Slowest and toughest |
| Flag Zombie | 260 | 0 | 29 px/s | Leads the large waves |

Zombies eat the first plant in their lane for 68 DPS in 0.5 s ticks. A zombie that reaches the house triggers that row's lawnmower, which clears the entire lane at 760 px/s.

## Tech Stack

| Layer | Choice |
| --- | --- |
| Game engine | [Phaser 3.90](https://phaser.io/) — scenes, Arcade physics, tweens, particles |
| Language | TypeScript 5.9 (strict, `noUnusedLocals`) |
| Build / dev server | Vite 6.4 on Bun 1.4.5, port 5176 |
| Audio | Howler 2.2.4 playing runtime-synthesized WAV data URIs |
| Motion | GSAP 3.15 for menu, banner, toast, and HUD animation |
| Utilities | lodash-es 4.18 (`shuffle`, `range`), eventemitter3 5.0 (game events), simplex-noise 4.0 (lawn texture grain) |
| Art | Canvas 2D procedural textures generated at boot; no remote or binary assets |
| i18n | One typed dictionary (`src/core/i18n.ts`) with English and Simplified Chinese, observable language changes, and `localStorage` persistence |

## Quick Start

Requirements: **Bun 1.4+**.

```bash
bun install
bun run dev        # http://localhost:5176
bun test           # progress, stars, migration, endless scaling
bun run typecheck  # tsc --noEmit
```

Production build and preview:

```bash
bun run build    # tsc --noEmit && vite build
bun run preview  # serve dist/ on http://localhost:5176
```

`bun run dev` and `bun run preview` both use strict port 5176.

Play the deployed build: <https://GoddoNebianU.github.io/plants-vs-zombies/>

## Deployment

Pushes to `main` and manual `workflow_dispatch` runs trigger `.github/workflows/deploy.yml`:

1. `bun install --frozen-lockfile`
2. `bun run build`
3. `actions/configure-pages` and `actions/upload-pages-artifact`
4. `actions/deploy-pages`

The workflow requests `pages: write` and `id-token: write`. Vite uses `base: './'`, so the built `dist/` resolves its assets correctly under the project-page subpath. GitHub Pages is configured with `build_type=workflow`.

## Verification

Checked on 2026-12-13 against Bun 1.4.5 and Chromium (Playwright headless, 1280 × 720):

- `bun test`: 9 pass / 0 fail (45 assertions) covering star rules, save migration, corrupt-record clamping, best-wave persistence, and endless scaling.
- `bun run typecheck`: zero errors. `bun run build`: zero errors, 678 modules, `dist/assets/index-*.js` at 1,696.17 kB (411.95 kB gzip) plus 0.40 kB of CSS.
- A real ten-wave run was played to the victory condition (an automation bot killed each zombie as it spawned): 49 of 49 zombies stopped, wave 10, no lawnmower used, 3 stars, `bestWave=10`, endless unlocked. The stored record was `{"wins":1,"bestWave":10,"stars":3,"endlessUnlocked":true,"muted":false,"lang":"en"}` and the legacy `bs-muted` / `bs-lang` keys were gone.
- After a page reload the menu showed `Victories · 1`, three gold stars, `Best wave 10`, and an enabled `Endless` entry.
- Clicking Start to the first zombie entering the lawn: 16.8 s (≤ 20 s). Play again to wave 1: 5.13 s (≤ 6 s). `Start wave now` began the wave in 0.32 s.
- Endless was played through a complete cycle with the same bot. The run stayed alive into cycle 2 with 11 waves, 63 zombies, HP ×1.08, and a 7.725 s sky-sun interval; the HUD showed `CYCLE 2`.
- No console errors or page exceptions were recorded in the browser runs. Screenshots are captures of those runs, not mockups.

## Project Structure

```text
tests/
└── progress.test.ts   # stars, save migration, records, endless scaling
src/
├── core/
│   ├── config.ts      # grid, plant/zombie stats, waves, hotkeys
│   ├── i18n.ts        # EN/中文 dictionary, language state, persistence
│   ├── save.ts        # bs-progress-v1 record, migration, stars, outcomes
│   ├── run.ts         # classic/endless run specs and scaling tables
│   ├── textures.ts    # procedural Canvas 2D art and walk cycles
│   ├── audio.ts       # WAV synthesis, Howler playback, mute persistence
│   └── state.ts       # sun, cooldowns, wave/cycle progress, typed events
├── game/
│   ├── GameScene.ts   # grid placement, waves, peas, sun, win/lose
│   ├── Plant.ts       # attack/sun/fuse timers, damage, animations
│   ├── Zombie.ts      # movement, armor, eating, slows, death
│   ├── Sun.ts         # falling/collectible sun
│   ├── Pea.ts         # Arcade projectile
│   └── Lawnmower.ts   # one-shot row defense
├── scenes/
│   ├── BootScene.ts   # texture and animation generation
│   └── MenuScene.ts   # title screen, field guide, start flow
├── ui/
│   ├── UIScene.ts     # seed bank, wave panel, banners, pause, results
│   ├── LanguageSwitch.ts # shared EN/中文 control
│   ├── stars.ts       # three-star rating renderer
│   └── Button.ts      # shared wood/leaf/dark button component
└── main.ts            # Phaser configuration and audio unlock
```

## Design Notes

- Plants and zombies live on a `ROWS × COLS` grid; peas and zombie hitboxes use Arcade physics groups, while movement and eating are grid/lane logic.
- The game is a single day level with the level data in `src/core/config.ts`; plant stats, zombie stats, and wave composition are data tables, not scattered constants.
- All display strings live in `src/core/i18n.ts`. Event payloads carry dictionary keys plus parameters, so a language change re-renders even a visible banner, toast, pause screen, or result screen.
- Audio is decorative: a failed decode is swallowed so it cannot break gameplay. Howler is unlocked on the first pointer or key press.
- Progress is one versioned `localStorage` record (`bs-progress-v1`); there is no backend or account. Star rules, the endless curve, and best-wave updates are pure functions in `src/core/save.ts` and `src/core/run.ts` so they can be tested without a browser.
- No network calls are made at runtime.

## License

[MIT](./LICENSE) © 2026 GoddoNebianU

Plants vs. Zombies is a trademark of PopCap Games / Electronic Arts. This is a non-commercial fan remake with original procedural art and audio.
