import Phaser from 'phaser';
import { PEA_DAMAGE } from '../core/config';

export class Pea extends Phaser.Physics.Arcade.Image {
  readonly damage = PEA_DAMAGE;
  readonly snow: boolean;

  constructor(scene: Phaser.Scene, x: number, y: number, snow: boolean) {
    super(scene, x, y, snow ? 'snowpea-shot' : 'pea');
    this.snow = snow;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(900);
    this.setScale(snow ? 0.95 : 1);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setCircle(11, 3, 3);
  }
}
