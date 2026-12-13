import Phaser from 'phaser';
import { ZOMBIE_DEFS, ZOMBIE_DPS, type ZombieType } from '../core/config';
import { audio } from '../core/audio';
import { ZOMBIE_ANIM } from '../core/textures';
import type { Plant } from './Plant';

export type ZombieCause = 'shot' | 'mower' | 'explosion';
export interface ZombieHost {
  plantAhead(zombie: Zombie): Plant | null;
  onZombieKilled(zombie: Zombie, cause: ZombieCause): void;
  onZombieBreach(zombie: Zombie): void;
}

const EAT_TICK = 0.5;

export class Zombie extends Phaser.Physics.Arcade.Sprite {
  readonly kind: ZombieType;
  readonly row: number;
  readonly def: (typeof ZOMBIE_DEFS)[ZombieType];
  hp: number;
  armor: number;
  armorMax: number;
  dead = false;
  host: ZombieHost;
  private readonly speedScale: number;

  private shadow: Phaser.GameObjects.Image;
  private visual = '';
  private eatTimer = 0;
  private groanTimer = 4 + Math.random() * 8;
  private slowUntil = 0;
  private flashUntil = 0;
  private breachSent = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    groundY: number,
    kind: ZombieType,
    row: number,
    host: ZombieHost,
    hpScale = 1,
    speedScale = 1,
  ) {
    const def = ZOMBIE_DEFS[kind];
    const base = kind === 'flag' ? 'zombie-flag' : kind === 'cone' ? 'zombie-cone' : kind === 'bucket' ? 'zombie-bucket' : 'zombie-normal';
    super(scene, x, groundY + 10, `${base}-0`);
    this.kind = kind;
    this.row = row;
    this.def = def;
    this.hp = Math.round(def.hp * hpScale);
    this.armor = Math.round(def.armor * hpScale);
    this.armorMax = this.armor;
    this.host = host;
    this.speedScale = speedScale;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.setDepth(this.y);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(48, 102);
    body.setOffset(26, 36);
    body.setAllowGravity(false);
    body.setImmovable(true);
    this.play(this.stageAnimSuffix());
    this.visual = this.stageKey();
    this.shadow = scene.add
      .image(this.x - 4, this.y - 4, 'shadow')
      .setScale(1, 0.7)
      .setAlpha(0.72)
      .setDepth(this.y - 2);
  }

  private stageKey(): string {
    if (this.kind === 'flag') return 'zombie-flag';
    if (this.armor <= 0) return 'zombie-normal';
    const damaged = this.armor <= this.armorMax * 0.45;
    if (this.kind === 'cone') return damaged ? 'zombie-cone-dmg' : 'zombie-cone';
    if (this.kind === 'bucket') return damaged ? 'zombie-bucket-dmg' : 'zombie-bucket';
    return 'zombie-normal';
  }

  private stageAnimSuffix(): string {
    const key = this.stageKey();
    return ZOMBIE_ANIM[key] ?? 'walk-normal';
  }

  private syncVisual(): void {
    const key = this.stageKey();
    if (key === this.visual) return;
    this.visual = key;
    this.anims.stop();
    const suffix = ZOMBIE_ANIM[key];
    this.play(suffix);
  }

  update(dt: number): void {
    if (this.dead) return;
    const now = this.scene.time.now;
    this.syncVisual();
    const slowed = now < this.slowUntil;
    if (now >= this.flashUntil) {
      if (slowed) this.setTint(0x9fe8ff);
      else this.clearTint();
    }

    const plant = this.host.plantAhead(this);
    if (plant) {
      this.eatTimer += dt;
      this.setAngle(Math.sin(now * 0.008) * 3.4);
      if (this.eatTimer >= EAT_TICK) {
        this.eatTimer = 0;
        plant.takeDamage(ZOMBIE_DPS * EAT_TICK);
        audio.play('chomp', 0.32);
        this.scene.tweens.add({
          targets: this,
          scaleX: 1.04,
          duration: 90,
          yoyo: true,
        });
      }
    } else {
      this.eatTimer = 0;
      this.setAngle(0);
      const speed = this.def.speed * (slowed ? 0.5 : 1) * this.speedScale;
      this.x -= speed * dt;
      if (!this.breachSent && this.x <= 224) {
        this.breachSent = true;
        this.host.onZombieBreach(this);
      }
    }

    this.groanTimer -= dt;
    if (this.groanTimer <= 0) {
      this.groanTimer = 6 + Math.random() * 9;
      if (this.x < 1290) audio.play('groan', 0.22);
    }
    this.setDepth(this.y);
    this.shadow.setPosition(this.x - 4, this.y - 4).setDepth(this.y - 2);
  }

  takeDamage(amount: number, cause: ZombieCause = 'shot'): void {
    if (this.dead) return;
    let remaining = amount;
    if (this.armor > 0) {
      this.armor -= remaining;
      if (this.armor >= 0) {
        remaining = 0;
      } else {
        remaining = -this.armor;
        this.armor = 0;
      }
    }
    if (remaining > 0) this.hp -= remaining;
    this.syncVisual();
    this.flashUntil = this.scene.time.now + 70;
    this.setTintFill(0xffffff);
    if (this.hp <= 0) this.kill(cause);
  }

  slow(duration: number): void {
    this.slowUntil = this.scene.time.now + duration * 1000;
  }

  kill(cause: ZombieCause): void {
    if (this.dead) return;
    this.dead = true;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;
    this.anims.stop();
    this.clearTint();
    this.host.onZombieKilled(this, cause);
    const dur = cause === 'mower' ? 380 : 620;
    this.scene.tweens.add({
      targets: this,
      angle: cause === 'mower' ? -110 : 82,
      y: this.y + 14,
      alpha: 0,
      duration: dur,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.shadow.destroy();
        this.destroy();
      },
    });
  }
}
