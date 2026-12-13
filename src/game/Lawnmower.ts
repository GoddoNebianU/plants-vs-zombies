import Phaser from 'phaser';
import { audio } from '../core/audio';
import { MOWER_SPEED, MOWER_X, W, groundY } from '../core/config';

export class Lawnmower extends Phaser.GameObjects.Image {
  readonly row: number;
  mode: 'idle' | 'running' | 'gone' = 'idle';
  private shadow: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, row: number) {
    super(scene, MOWER_X, groundY(row) + 12, 'mower');
    this.row = row;
    scene.add.existing(this);
    this.setOrigin(0.5, 1);
    this.setDepth(this.y);
    this.shadow = scene.add
      .image(this.x, this.y - 3, 'shadow')
      .setScale(0.66, 0.45)
      .setAlpha(0.6)
      .setDepth(this.y - 2);
    scene.tweens.add({
      targets: this,
      y: this.y - 1.5,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  start(): boolean {
    if (this.mode !== 'idle') return false;
    this.mode = 'running';
    audio.play('mower', 0.8);
    this.scene.cameras.main.shake(120, 0.002);
    return true;
  }

  update(dt: number): void {
    if (this.mode !== 'running') return;
    this.x += MOWER_SPEED * dt;
    this.shadow.setPosition(this.x, this.y - 3);
    if (this.x > W + 90) {
      this.mode = 'gone';
      this.shadow.destroy();
      this.destroy();
    }
  }
}
