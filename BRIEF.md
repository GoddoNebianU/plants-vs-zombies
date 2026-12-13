# BRIEF: Plants vs. Zombies clone (植物大战僵尸)

Build a complete, playable lane-defense game in THIS folder only. Work autonomously end to end. Never ask for confirmation; decide and proceed. Do not read or modify sibling project folders.

## Stack (required)
- Bun for install/scripts/dev/build. Vite + TypeScript.
- Phaser 3 for rendering/scenes/input; Arcade physics for projectiles/collisions; grid-based plant/zombie logic.
- Use at least 5 real third-party libs that are actually used: phaser, howler, gsap, and 2+ more (e.g. lodash-es, eventemitter3, simplex-noise). No remote assets.
- `bun install` clean. Dev server port 5176. `bun run build` passes.

## Gameplay (must all work)
- 5 rows x 9 columns lawn, house on the left. Day level.
- Sun economy: falling sun + sunflowers produce sun; click/tap to collect; sun counter. Seed packets with cost and cooldown; insufficient sun/cooldown disables packet visually.
- Plants (at least 6): Sunflower, Peashooter, Wall-nut, Snow Pea (slows), Cherry Bomb (3x3 explosion), Repeater. Plants have HP, attack timers, animations (idle bob, shoot, eat reaction).
- Zombies (at least 4): normal, cone-head, bucket-head (armor absorbs damage), flag zombie leading a wave. Zombies walk left, eat plants (DPS), armor visuals degrade.
- Waves with increasing density and a final huge wave; progress bar / wave indicator. Win when all waves cleared. Lose when a zombie reaches the house (after lawnmowers).
- Lawnmowers: one per row, trigger once, kill all zombies in that row.
- Shovel tool to remove plants (with refund policy = none), pause (Esc/P), restart, main menu.
- Visuals: recognizable procedural/vector plants and zombies (Graphics/generated textures): green peashooter head, yellow sunflower, brown wall-nut, gray bucket, orange cone. Lawn checkerboard, house/porch, sun glow, pea projectiles, particles, hit flashes, screen shake on cherry bomb.
- Audio: plant, shoot, sun collect, zombie groan, chomp, explosion, win/lose; Howler/WebAudio generated or tiny local assets, no remote URLs; mute toggle.
- HUD and seed bank must be readable and clickable; show plant cost, selected tool highlight, cooldown overlay.

## Acceptance
- `bun run build` passes with zero TypeScript errors.
- Dev server serves the game; playable with mouse. Verify a full wave including lawnmower and win/lose in a browser if tooling available (screenshot evidence); otherwise state verification.
- No TODOs, stubs, or fake buttons. Every plant, zombie, tool, and screen works.
- Short README with controls and run commands.

Start by scaffolding, then implement and verify incrementally. Do not stop until the game is fully playable and the build passes.
