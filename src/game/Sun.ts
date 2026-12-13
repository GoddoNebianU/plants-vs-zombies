import Phaser from 'phaser';
import { SUN_VALUE } from '../core/config';

export class SunDrop extends Phaser.GameObjects.Image {
  readonly value = SUN_VALUE;
  private targetY: number;
  private landed: boolean;
  private life = 12;
  private collected = false;
  private bobPhase: number;
  private onCollect: (sun: SunDrop) => void;

  constructor(
    scene: Phaser.Scene,
    x: number,
    startY: number,
    targetY: number,
    onCollect: (sun: SunDrop) => void,
  ) {
    super(scene, x, startY, 'sun');
    this.targetY = targetY;
    this.landed = startY >= targetY;
    this.bobPhase = Math.random() * Math.PI * 2;
    this.onCollect = onCollect;
    scene.add.existing(this);
    this.setScale(0.72);
    this.setDepth(800);
    if (!this.landed) this.setAlpha(0.95);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => this.collect());
    if (this.landed) this.grow();
  }

  private grow(): void {
    this.scene.tweens.add({
      targets: this,
      scale: 0.82,
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  update(dt: number): void {
    if (this.collected) return;
    const now = this.scene.time.now;
    if (!this.landed) {
      this.y = Math.min(this.targetY, this.y + 58 * dt);
      if (this.y >= this.targetY) {
        this.landed = true;
        this.grow();
      }
    } else {
      this.y = this.targetY + Math.sin(now * 0.002 + this.bobPhase) * 3;
      this.life -= dt;
      if (this.life < 2.6) {
        this.setAlpha(0.35 + 0.65 * Math.abs(Math.sin(now * 0.008)));
      }
      if (this.life <= 0) {
        this.scene.tweens.add({
          targets: this,
          alpha: 0,
          scale: 0.4,
          duration: 240,
          onComplete: () => this.destroy(),
        });
        this.collected = true;
      }
    }
    this.angle = Math.sin(now * 0.0012 + this.bobPhase) * 8;
  }

  collect(): void {
    if (this.collected) return;
    this.collected = true;
    this.disableInteractive();
    this.onCollect(this);
    this.scene.tweens.add({
      targets: this,
      scale: 1.5,
      alpha: 0,
      y: this.y - 40,
      duration: 280,
      ease: 'Quad.easeOut',
      onComplete: () => this.destroy(),
    });
  }
}
