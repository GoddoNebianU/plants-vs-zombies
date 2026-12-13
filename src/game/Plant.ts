import Phaser from 'phaser';
import { PLANT_DEFS, type PlantType } from '../core/config';

export interface PlantHost {
  hasZombieAhead(row: number, x: number): boolean;
  firePea(plant: Plant, snow: boolean): void;
  produceSun(plant: Plant): void;
  explodeCherry(plant: Plant): void;
  onPlantRemoved(plant: Plant, mode: 'dug' | 'eaten' | 'exploded'): void;
}

const SHOOT_INTERVAL = 1.4;

export class Plant extends Phaser.GameObjects.Image {
  readonly type: PlantType;
  readonly row: number;
  readonly col: number;
  readonly def: (typeof PLANT_DEFS)[PlantType];
  hp: number;
  dying = false;

  private host: PlantHost;
  private shadow: Phaser.GameObjects.Image;
  private fireTimer = 0.7;
  private sunTimer = 5;
  private fuse = 1.35;
  private lastRatio = 1;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    type: PlantType,
    row: number,
    col: number,
    host: PlantHost,
  ) {
    super(scene, x, y, type);
    this.type = type;
    this.row = row;
    this.col = col;
    this.def = PLANT_DEFS[type];
    this.hp = this.def.hp;
    this.host = host;
    scene.add.existing(this);
    this.setOrigin(0.5, 1);
    this.setDepth(y);
    this.shadow = scene.add
      .image(x, y - 3, 'shadow')
      .setScale(type === 'wallnut' ? 0.72 : 0.82, 0.6)
      .setAlpha(0.8)
      .setDepth(y - 4);

    const bob = type === 'cherrybomb' ? 0.04 : 0.025;
    scene.tweens.add({
      targets: this,
      scaleY: 1 + bob,
      duration: 1200 + Math.random() * 400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: Math.random() * 400,
    });
  }

  update(dt: number): void {
    if (this.dying) return;
    if (this.type === 'cherrybomb') {
      this.fuse -= dt;
      this.setScale(1 + (1.35 - this.fuse) * 0.06);
      if (this.fuse <= 0) {
        this.host.explodeCherry(this);
        this.remove('exploded');
      }
      return;
    }
    if (this.type === 'sunflower') {
      this.sunTimer -= dt;
      if (this.sunTimer <= 0) {
        this.sunTimer = 10;
        this.host.produceSun(this);
        this.scene.tweens.add({
          targets: this,
          scaleX: 1.12,
          scaleY: 1.16,
          duration: 120,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      }
      return;
    }
    if (this.type === 'wallnut') return;
    this.fireTimer -= dt;
    if (this.fireTimer <= 0 && this.host.hasZombieAhead(this.row, this.x)) {
      this.fireTimer = SHOOT_INTERVAL;
      const snow = this.type === 'snowpea';
      this.host.firePea(this, snow);
      this.scene.tweens.add({
        targets: this,
        scaleX: 1.08,
        duration: 70,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
      if (this.type === 'repeater') {
        this.scene.time.delayedCall(150, () => {
          if (this.active && !this.dying) this.host.firePea(this, false);
        });
      }
    }
  }

  takeDamage(amount: number): void {
    if (this.dying) return;
    this.hp -= amount;
    this.lastRatio = this.hp / this.def.hp;
    if (this.type === 'wallnut' && this.lastRatio < 0.62) {
      this.setTexture('wallnut-cracked');
    }
    this.setTintFill(0xffd0c0);
    this.scene.time.delayedCall(70, () => {
      if (this.active) this.clearTint();
    });
    this.scene.tweens.add({
      targets: this,
      angle: { from: -2.5, to: 2.5 },
      duration: 55,
      yoyo: true,
      repeat: 1,
      onComplete: () => {
        if (this.active) this.setAngle(0);
      },
    });
    if (this.hp <= 0) this.remove('eaten');
  }

  remove(mode: 'dug' | 'eaten' | 'exploded'): void {
    if (this.dying) return;
    this.dying = true;
    this.host.onPlantRemoved(this, mode);
    this.shadow.destroy();
    if (mode === 'dug') {
      this.scene.tweens.add({
        targets: this,
        y: this.y - 22,
        alpha: 0,
        duration: 220,
        ease: 'Quad.easeIn',
        onComplete: () => this.destroy(),
      });
    } else if (mode === 'exploded') {
      this.destroy();
    } else {
      this.scene.tweens.add({
        targets: this,
        alpha: 0,
        scaleY: 0.6,
        angle: 8,
        duration: 280,
        ease: 'Quad.easeIn',
        onComplete: () => this.destroy(),
      });
    }
  }
}
