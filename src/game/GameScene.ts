import Phaser from 'phaser';
import { range, shuffle } from 'lodash-es';
import { audio } from '../core/audio';
import {
  CELL_H,
  CELL_W,
  COLS,
  LAWN_W,
  LAWN_X,
  LAWN_Y,
  PLANT_DEFS,
  ROWS,
  W,
  cellCenterX,
  cellCenterY,
  groundY,
  type Tool,
  type ZombieType,
} from '../core/config';
import { lang, message, onLangChange } from '../core/i18n';
import { buildRun, type GameMode } from '../core/run';
import { recordOutcome, starsFor } from '../core/save';
import { GameState } from '../core/state';
import { Lawnmower } from '../game/Lawnmower';
import { Pea } from '../game/Pea';
import { Plant, type PlantHost } from '../game/Plant';
import { SunDrop } from '../game/Sun';
import { Zombie, type ZombieCause, type ZombieHost } from '../game/Zombie';

interface SpawnOrder {
  type: ZombieType;
  at: number;
  near?: boolean;
}

type Phase = 'prep' | 'wave' | 'between' | 'over';

const PREP_TIME = 5;

export class GameScene extends Phaser.Scene implements PlantHost, ZombieHost {
  state!: GameState;
  private mode: GameMode = 'classic';

  private grid: Array<Array<Plant | null>> = [];
  private plants: Plant[] = [];
  private zombies: Zombie[] = [];
  private mowers: Lawnmower[] = [];
  private suns: SunDrop[] = [];
  private peas!: Phaser.Physics.Arcade.Group;
  private zombieGroup!: Phaser.Physics.Arcade.Group;
  private hoverGfx!: Phaser.GameObjects.Graphics;
  private ghost!: Phaser.GameObjects.Image;
  private hoverCell: { row: number; col: number } | null = null;

  private background!: Phaser.GameObjects.Image;
  private offLang: (() => void) | null = null;
  private elapsed = 0;
  private phase: Phase = 'prep';
  private prepTimer = PREP_TIME;
  private prepDeadline = 0;
  private pausedAt = 0;
  private betweenTimer = 0;
  private waveCursor = 0;
  private waveQueue: SpawnOrder[] = [];
  private laneBag: number[] = [];
  private sunTimer = 4;
  private warned = false;

  constructor() {
    super('GameScene');
  }

  init(data?: { mode?: GameMode }): void {
    this.mode = data?.mode === 'endless' ? 'endless' : 'classic';
  }

  create(): void {
    this.state = new GameState(this.mode);
    this.state.muted = audio.isMuted();
    this.grid = Array.from({ length: ROWS }, () => Array<Plant | null>(COLS).fill(null));
    this.plants = [];
    this.zombies = [];
    this.suns = [];
    this.peas = this.physics.add.group({ allowGravity: false });
    this.zombieGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    this.elapsed = 0;
    this.phase = 'prep';
    this.prepTimer = PREP_TIME;
    this.prepDeadline = performance.now() + PREP_TIME * 1000;
    this.pausedAt = 0;
    this.betweenTimer = 0;
    this.waveCursor = 0;
    this.waveQueue = [];
    this.sunTimer = 4;
    this.warned = false;
    this.hoverCell = null;

    this.background = this.add
      .image(0, 0, lang() === 'zh' ? 'bg-zh' : 'bg')
      .setOrigin(0, 0)
      .setDepth(-100);
    this.offLang = onLangChange(() => {
      this.background.setTexture(lang() === 'zh' ? 'bg-zh' : 'bg');
    });
    this.cameras.main.fadeIn(350, 10, 18, 6);

    this.hoverGfx = this.add.graphics().setDepth(8);
    this.ghost = this.add
      .image(0, 0, 'peashooter')
      .setOrigin(0.5, 1)
      .setAlpha(0.72)
      .setDepth(1200)
      .setVisible(false);

    this.mowers = [];
    for (let row = 0; row < ROWS; row += 1) {
      this.mowers.push(new Lawnmower(this, row));
    }

    this.physics.add.overlap(this.peas, this.zombieGroup, (peaObj, zombieObj) => {
      const pea = peaObj as Pea;
      const zombie = zombieObj as Zombie;
      if (!pea.active || !zombie.active || zombie.dead) return;
      zombie.takeDamage(pea.damage, 'shot');
      if (pea.snow) zombie.slow(3.2);
      this.burst(pea.x, pea.y, 'spark', 5, 0xd8ffea, 120, 0.6);
      pea.destroy();
    });

    this.input.on(
      'pointerdown',
      (pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
        if (this.state.over) return;
        if (over.length > 0) return;
        this.handleLawnClick(pointer);
      },
    );
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.updateHover(pointer);
    });
    this.input.on('pointerout', () => {
      this.hoverCell = null;
    });

    this.scene.launch('UIScene', { state: this.state });
    this.time.delayedCall(600, () => {
      if (!this.state.over) this.state.emit('banner', message('banner.intro'));
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.offLang?.();
      this.offLang = null;
      this.state?.removeAllListeners();
    });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    if (this.state.over) return;
    this.elapsed += dt;
    this.state.tickCooldowns(dt);

    for (const plant of this.plants) plant.update(dt);

    for (const zombie of this.zombies) zombie.update(dt);

    for (const mower of this.mowers) {
      mower.update(dt);
      if (mower.mode === 'running') {
        for (const zombie of this.zombies) {
          if (!zombie.dead && zombie.active && zombie.row === mower.row && zombie.x < mower.x + 34) {
            zombie.kill('mower');
            this.burst(zombie.x, zombie.y - 40, 'leaf-bit', 6, 0x5a9a36, 120, 1);
          }
        }
      }
    }

    this.peas.getChildren().forEach((child) => {
      const pea = child as Pea;
      if (pea.active && pea.x > W + 50) pea.destroy();
    });

    this.suns = this.suns.filter((sun) => sun.active);
    for (const sun of this.suns) sun.update(dt);
    if (this.sunTimer > 0) {
      this.sunTimer -= dt;
      if (this.sunTimer <= 0) {
        this.sunTimer = this.state.sunInterval;
        if (this.suns.length < 9) this.spawnSkySun();
      }
    }

    this.zombies = this.zombies.filter((zombie) => zombie.active);
    this.plants = this.plants.filter((plant) => plant.active);
    for (const row of this.grid) {
      for (let i = 0; i < row.length; i += 1) {
        if (row[i] && !row[i]!.active) row[i] = null;
      }
    }

    this.state.zombiesLeft = Math.max(0, this.state.totalZombies - this.state.defeated);
    this.updateWaves(dt);
    this.drawHover();
    this.updateGhost();
  }

  private updateWaves(dt: number): void {
    if (this.phase === 'prep') {
      // Wall-clock deadline: a 5 s wait stays 5 s even when the frame rate dips.
      this.prepTimer = Math.max(0, (this.prepDeadline - performance.now()) / 1000);
      if (!this.warned && this.prepTimer < 2.2) {
        this.warned = true;
        this.state.emit('banner', message('banner.first'));
      }
      if (this.prepTimer <= 0) this.startWave();
      return;
    }
    if (this.phase === 'wave') {
      if (this.waveQueue.length > 0) {
        const due = this.waveQueue.filter((entry) => entry.at <= this.elapsed);
        if (due.length > 0) {
          this.waveQueue = this.waveQueue.filter((entry) => entry.at > this.elapsed);
          for (const entry of due) this.spawnZombie(entry.type, entry.near === true);
        }
      }
      const alive = this.zombies.filter((z) => !z.dead && z.active).length;
      if (this.waveQueue.length === 0 && alive === 0) {
        if (this.waveCursor >= this.state.totalWaves) {
          this.finish('win');
        } else {
          this.phase = 'between';
          this.betweenTimer = 4.2;
        }
      }
      return;
    }
    if (this.phase === 'between') {
      this.betweenTimer -= dt;
      if (this.betweenTimer <= 0) this.startWave();
    }
  }

  private startWave(): void {
    if (this.waveCursor >= this.state.totalWaves) {
      this.finish('win');
      return;
    }
    const index = this.waveCursor;
    const list = this.state.waves[index];
    this.state.wave = index + 1;
    this.waveQueue = list.map((type, i) => ({
      type,
      at: this.elapsed + i * 1.15,
      near: index === 0 && i === 0,
    }));
    this.phase = 'wave';
    this.waveCursor += 1;
    const final = index === this.state.totalWaves - 1;
    if (final) {
      this.state.emit('banner', message('banner.huge'));
      audio.play('wave', 1);
    } else if (index === 4) {
      this.state.emit('banner', message('banner.wave'));
      audio.play('wave', 0.7);
    } else if (index > 0) {
      this.state.emit(
        'banner',
        message('banner.waveN', { wave: index + 1, total: this.state.totalWaves }),
      );
    }
  }

  private nextLane(): number {
    if (this.laneBag.length === 0) this.laneBag = shuffle(range(ROWS));
    return this.laneBag.pop() ?? Phaser.Math.Between(0, ROWS - 1);
  }

  private spawnZombie(type: ZombieType, near = false): void {
    const row = this.nextLane();
    // The opening zombie starts at the right edge and lurches in a little faster,
    // so the first contact lands inside the 20 s promise even on slow devices.
    const x = near ? W + Phaser.Math.Between(-20, 20) : W + 60 + Math.random() * 100;
    const zombie = new Zombie(
      this,
      x,
      groundY(row),
      type,
      row,
      this,
      this.state.hpScale,
      near ? 1.25 : 1,
    );
    this.zombieGroup.add(zombie);
    this.zombies.push(zombie);
  }

  private finish(result: 'win' | 'lose'): void {
    if (this.state.over) return;
    if (result === 'win' && this.state.mode === 'endless') {
      this.advanceCycle();
      return;
    }
    this.state.over = result;
    this.phase = 'over';
    this.recordRun(result);
    if (result === 'win') {
      audio.play('win', 0.9);
      this.cameras.main.flash(500, 255, 240, 170);
      this.state.emit('banner', message('banner.win'));
      this.state.emit('gameover', 'win');
    } else {
      audio.play('lose', 0.9);
      this.cameras.main.flash(500, 120, 20, 10);
      this.state.emit('gameover', 'lose');
    }
    this.time.delayedCall(900, () => {
      if (this.state.over === result) this.scene.pause();
    });
  }

  private recordRun(result: 'win' | 'lose'): void {
    const stars = result === 'win' ? starsFor(this.state.mowersUsed) : 0;
    const record = recordOutcome({
      win: result === 'win',
      wave: this.state.wave,
      stars,
      unlockEndless: result === 'win',
    });
    this.state.stars = stars;
    this.state.bestWave = record.progress.bestWave;
    this.state.newBestWave = record.newBestWave;
    this.state.newBestStars = record.newBestStars;
    this.state.unlockedEndless = record.unlockedEndless;
  }

  /** Endless mode never ends on a won cycle: bank it and raise the next one. */
  private advanceCycle(): void {
    const record = recordOutcome({
      win: true,
      wave: this.state.wave,
      stars: 0,
      unlockEndless: false,
    });
    this.state.bestWave = record.progress.bestWave;
    this.state.newBestWave = record.newBestWave;
    this.state.applyRun(buildRun('endless', this.state.cycle + 1));
    this.waveCursor = 0;
    this.waveQueue = [];
    this.laneBag = [];
    this.phase = 'between';
    this.betweenTimer = 3.2;
    this.state.emit('banner', message('banner.cycle', { cycle: this.state.cycle }));
    audio.play('wave', 0.9);
    this.cameras.main.flash(450, 255, 220, 150);
  }

  private handleLawnClick(pointer: Phaser.Input.Pointer): void {
    const cell = this.cellAt(pointer.worldX, pointer.worldY);
    const tool = this.state.selected;
    if (!cell || !tool) return;
    const existing = this.grid[cell.row][cell.col];
    if (tool === 'shovel') {
      if (!existing) {
        this.state.emit('toast', message('toast.nothingToDig'));
        audio.play('error', 0.35);
        return;
      }
      existing.remove('dug');
      this.state.selected = null;
      this.state.emit('toast', message('toast.plantRemoved'));
      audio.play('click');
      this.burst(existing.x, existing.y - 30, 'leaf-bit', 7, 0x5a9a36, 130, 1);
      return;
    }
    const def = PLANT_DEFS[tool];
    if (existing) {
      this.state.emit('toast', message('toast.tileOccupied'));
      audio.play('error', 0.35);
      return;
    }
    if (this.state.cooldowns[tool] > 0) {
      this.state.emit('toast', message('toast.recharging', { plant: tool }));
      audio.play('error', 0.35);
      return;
    }
    if (this.state.sun < def.cost) {
      this.state.emit('toast', message('toast.notEnoughSun', { plant: tool }));
      audio.play('error', 0.35);
      return;
    }
    this.state.sun -= def.cost;
    this.state.cooldowns[tool] = def.cooldown;
    const plant = new Plant(
      this,
      cellCenterX(cell.col),
      cellCenterY(cell.row) + 38,
      tool,
      cell.row,
      cell.col,
      this,
    );
    this.grid[cell.row][cell.col] = plant;
    this.plants.push(plant);
    this.state.selected = null;
    audio.play('plant', 0.75);
    this.burst(plant.x, plant.y - 8, 'smoke', 5, 0x8a6a3e, 55, 0.9);
    this.burst(plant.x, plant.y - 12, 'spark', 4, 0xd7ff9a, 70, 0.7);
  }

  private cellAt(x: number, y: number): { row: number; col: number } | null {
    if (x < LAWN_X || x >= LAWN_X + LAWN_W) return null;
    if (y < LAWN_Y || y >= LAWN_Y + ROWS * CELL_H) return null;
    const col = Math.floor((x - LAWN_X) / CELL_W);
    const row = Math.floor((y - LAWN_Y) / CELL_H);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
    return { row, col };
  }

  private updateHover(pointer: Phaser.Input.Pointer): void {
    this.hoverCell = this.cellAt(pointer.worldX, pointer.worldY);
  }

  private drawHover(): void {
    this.hoverGfx.clear();
    const cell = this.hoverCell;
    const tool = this.state.selected;
    if (!cell || !tool || this.state.over) return;
    const x = LAWN_X + cell.col * CELL_W;
    const y = LAWN_Y + cell.row * CELL_H;
    const occupied = this.grid[cell.row][cell.col] !== null;
    const valid = tool === 'shovel' ? occupied : !occupied;
    this.hoverGfx.fillStyle(valid ? 0xf5ffd9 : 0xff6a54, 0.16);
    this.hoverGfx.fillRect(x + 2, y + 2, CELL_W - 4, CELL_H - 4);
    this.hoverGfx.lineStyle(2.5, valid ? 0xf3ffcc : 0xff7a64, 0.9);
    this.hoverGfx.strokeRect(x + 2, y + 2, CELL_W - 4, CELL_H - 4);
  }

  private updateGhost(): void {
    const tool = this.state.selected;
    const cell = this.hoverCell;
    if (!tool || !cell) {
      this.ghost.setVisible(false);
      return;
    }
    const occupied = this.grid[cell.row][cell.col] !== null;
    const valid = tool === 'shovel' ? occupied : !occupied;
    if (tool === 'shovel') {
      this.ghost
        .setTexture('shovel')
        .setOrigin(0.5, 0.5)
        .setPosition(cellCenterX(cell.col), cellCenterY(cell.row))
        .setScale(1);
    } else {
      this.ghost
        .setTexture(tool)
        .setOrigin(0.5, 1)
        .setPosition(cellCenterX(cell.col), cellCenterY(cell.row) + 38)
        .setScale(0.9);
    }
    this.ghost.setTint(valid ? 0xffffff : 0xff7060);
    this.ghost.setAlpha(valid ? 0.76 : 0.55);
    this.ghost.setVisible(true);
  }

  private spawnSkySun(): void {
    const x = Phaser.Math.Between(LAWN_X + 40, LAWN_X + LAWN_W - 40);
    const target = Phaser.Math.Between(LAWN_Y + 80, LAWN_Y + ROWS * CELL_H - 70);
    const sun = new SunDrop(this, x, LAWN_Y - 30, target, (s) => this.collectSun(s));
    this.suns.push(sun);
  }

  private addSun(x: number, y: number): void {
    const sun = new SunDrop(this, x, y, y, (s) => this.collectSun(s));
    this.suns.push(sun);
  }

  private collectSun(sun: SunDrop): void {
    if (!sun.active) return;
    this.state.sun += sun.value;
    this.state.emit('sunCollected', sun.value);
    audio.play('sun', 0.7);
    this.burst(sun.x, sun.y, 'spark', 8, 0xffe45c, 100, 0.8);
  }

  private burst(
    x: number,
    y: number,
    texture: string,
    count: number,
    tint: number,
    speed: number,
    life: number,
  ): void {
    const emitter = this.add.particles(x, y, texture, {
      speed: { min: speed * 0.4, max: speed },
      angle: { min: 0, max: 360 },
      lifespan: { min: 260 * life, max: 620 * life },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint,
      emitting: false,
    });
    emitter.setDepth(1300);
    emitter.explode(count);
    this.time.delayedCall(900, () => emitter.destroy());
  }

  hasZombieAhead(row: number, x: number): boolean {
    return this.zombies.some(
      (z) => !z.dead && z.active && z.row === row && z.x > x - 8 && z.x < W + 120,
    );
  }

  firePea(plant: Plant, snow: boolean): void {
    if (!plant.active) return;
    const pea = new Pea(this, plant.x + 30, plant.y - 64, snow);
    this.peas.add(pea);
    const body = pea.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(470);
    audio.play('shoot', 0.3);
    this.burst(plant.x + 42, plant.y - 64, 'spark', 3, snow ? 0xbdf3ff : 0xc9ff8f, 70, 0.35);
  }

  produceSun(plant: Plant): void {
    if (!plant.active) return;
    this.addSun(plant.x + Phaser.Math.Between(-10, 10), plant.y - 88);
    audio.play('sun', 0.28);
  }

  explodeCherry(plant: Plant): void {
    const cx = plant.x;
    const cy = plant.y - 30;
    audio.play('explosion', 1);
    this.cameras.main.shake(320, 0.013);
    this.cameras.main.flash(200, 255, 190, 90);
    for (const zombie of this.zombies) {
      if (zombie.dead || !zombie.active) continue;
      if (Math.abs(zombie.row - plant.row) <= 1 && Math.abs(zombie.x - cx) <= CELL_W * 1.6) {
        zombie.takeDamage(1900, 'explosion');
      }
    }
    const shock = this.add.circle(cx, cy, 24, 0xffc35c, 0.4).setDepth(1250);
    this.tweens.add({
      targets: shock,
      scale: 9,
      alpha: 0,
      duration: 420,
      ease: 'Quad.easeOut',
      onComplete: () => shock.destroy(),
    });
    this.burst(cx, cy, 'spark', 26, 0xffd166, 300, 1.1);
    this.burst(cx, cy, 'smoke', 16, 0x6d5b46, 160, 1.4);
    this.burst(cx, cy, 'leaf-bit', 12, 0x8a3a22, 220, 1.1);
  }

  onPlantRemoved(plant: Plant, mode: 'dug' | 'eaten' | 'exploded'): void {
    this.plants = this.plants.filter((p) => p !== plant);
    if (this.grid[plant.row][plant.col] === plant) this.grid[plant.row][plant.col] = null;
    if (mode === 'eaten') {
      audio.play('chomp', 0.4);
      this.burst(plant.x, plant.y - 40, 'leaf-bit', 8, 0x5f9c38, 120, 1);
    }
    if (mode === 'exploded') {
      this.burst(plant.x, plant.y - 30, 'smoke', 6, 0x554033, 90, 1);
    }
  }

  plantAhead(zombie: Zombie): Plant | null {
    const row = this.grid[zombie.row];
    for (let col = COLS - 1; col >= 0; col -= 1) {
      const plant = row[col];
      if (!plant || !plant.active || plant.dying) continue;
      const gap = zombie.x - plant.x;
      if (gap >= 0 && gap < 46) return plant;
    }
    return null;
  }

  onZombieKilled(zombie: Zombie, cause: ZombieCause): void {
    this.state.defeated += 1;
    this.state.zombiesLeft = Math.max(0, this.state.totalZombies - this.state.defeated);
    if (cause === 'mower') {
      this.burst(zombie.x, zombie.y - 30, 'leaf-bit', 4, 0x7a5a34, 100, 0.8);
    } else if (cause === 'explosion') {
      this.burst(zombie.x, zombie.y - 40, 'spark', 4, 0xffb15c, 140, 0.7);
    } else {
      this.burst(zombie.x - 10, zombie.y - 60, 'spark', 3, 0xb6e58a, 60, 0.5);
    }
  }

  onZombieBreach(zombie: Zombie): void {
    const mower = this.mowers[zombie.row];
    if (mower && mower.mode === 'idle') {
      if (mower.start()) this.state.mowersUsed += 1;
      this.state.emit('toast', message('toast.mower'));
      return;
    }
    if (!mower || mower.mode === 'gone') {
      this.finish('lose');
    }
  }

  selectTool(tool: Tool): void {
    if (this.state.over) return;
    if (tool === null) {
      this.state.selected = null;
      return;
    }
    if (tool === 'shovel') {
      this.state.selected = this.state.selected === 'shovel' ? null : 'shovel';
      audio.play('click', 0.5);
      return;
    }
    if (this.state.cooldowns[tool] > 0) {
      this.state.emit('toast', message('toast.recharging', { plant: tool }));
      audio.play('error', 0.3);
      return;
    }
    if (this.state.sun < PLANT_DEFS[tool].cost) {
      this.state.emit('toast', message('toast.notEnoughSun', { plant: tool }));
      audio.play('error', 0.3);
      return;
    }
    this.state.selected = this.state.selected === tool ? null : tool;
    audio.play('click', 0.45);
  }

  isPrepping(): boolean {
    return this.phase === 'prep' && !this.state.over && !this.state.paused;
  }

  prepRemaining(): number {
    if (this.phase !== 'prep') return 0;
    return Math.max(0, (this.prepDeadline - performance.now()) / 1000);
  }

  startWaveNow(): void {
    if (this.phase !== 'prep' || this.state.over) return;
    this.prepDeadline = performance.now();
    this.prepTimer = 0;
    this.startWave();
    audio.play('click', 0.6);
  }

  togglePause(): void {
    if (this.state.over) return;
    this.state.paused = !this.state.paused;
    if (this.state.paused) {
      this.pausedAt = performance.now();
      this.scene.pause();
    } else {
      if (this.pausedAt > 0) this.prepDeadline += performance.now() - this.pausedAt;
      this.pausedAt = 0;
      this.scene.resume();
    }
  }

  restartGame(): void {
    this.state.paused = false;
    this.state.over = null;
    const manager = this.scene.manager;
    manager.stop('UIScene');
    manager.stop('GameScene');
    manager.start('GameScene', { mode: this.mode });
  }

  goMenu(): void {
    this.state.paused = false;
    this.state.over = null;
    const manager = this.scene.manager;
    manager.stop('UIScene');
    manager.stop('GameScene');
    manager.start('MenuScene');
  }
}
