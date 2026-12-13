import Phaser from 'phaser';
import { createAnimations, generateTextures } from '../core/textures';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.input.mouse?.disableContextMenu();
    generateTextures(this);
    createAnimations(this);
    this.scene.start('MenuScene');
  }
}
