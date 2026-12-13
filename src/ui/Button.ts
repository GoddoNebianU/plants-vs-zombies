import Phaser from 'phaser';
import { audio } from '../core/audio';

export type ButtonVariant = 'leaf' | 'wood' | 'dark' | 'danger';

const STYLES: Record<
  ButtonVariant,
  { fill: number; border: number; text: string; highlight: number }
> = {
  leaf: { fill: 0x4f8f2e, border: 0x2d5618, text: '#fff8e2', highlight: 0x9bd45f },
  wood: { fill: 0x744b27, border: 0x3d2611, text: '#fff1d0', highlight: 0xc99a5c },
  dark: { fill: 0x2c3a24, border: 0x141d0f, text: '#f2e8cf', highlight: 0x5c7447 },
  danger: { fill: 0xa23b2c, border: 0x5d1c13, text: '#fff0e4', highlight: 0xd8785f },
};

export const UI_FONT = '"Trebuchet MS", "Segoe UI", Tahoma, sans-serif';

export class UIButton extends Phaser.GameObjects.Container {
  private label: Phaser.GameObjects.Text;
  private bg: Phaser.GameObjects.Graphics;
  private widthValue: number;
  private heightValue: number;
  private variant: ButtonVariant;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    onClick: () => void,
    width = 220,
    height = 52,
    variant: ButtonVariant = 'leaf',
    fontSize = 19,
  ) {
    super(scene, x, y);
    this.widthValue = width;
    this.heightValue = height;
    this.variant = variant;
    scene.add.existing(this);

    this.bg = scene.add.graphics();
    this.add(this.bg);
    this.draw(false);

    this.label = scene.add
      .text(0, 0, text, {
        fontFamily: UI_FONT,
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color: STYLES[variant].text,
      })
      .setOrigin(0.5);
    this.label.setShadow(0, 2, 'rgba(20, 10, 2, 0.5)', 2, false, true);
    this.add(this.label);

    const zone = scene.add
      .zone(0, 0, width, height)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.add(zone);

    zone.on('pointerover', () => {
      scene.tweens.add({ targets: this, scale: 1.035, duration: 110, ease: 'Quad.easeOut' });
      this.draw(true);
    });
    zone.on('pointerout', () => {
      scene.tweens.add({ targets: this, scale: 1, duration: 110, ease: 'Quad.easeOut' });
      this.draw(false);
    });
    zone.on('pointerdown', () => {
      this.setScale(0.97);
    });
    zone.on('pointerup', () => {
      scene.tweens.add({ targets: this, scale: 1.02, duration: 90 });
      audio.play('click', 0.6);
      onClick();
    });
  }

  private draw(hover: boolean): void {
    const style = STYLES[this.variant];
    const w = this.widthValue;
    const h = this.heightValue;
    this.bg.clear();
    this.bg.fillStyle(0x1c1208, 0.35);
    this.bg.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 10);
    this.bg.fillStyle(hover ? style.highlight : style.fill, 1);
    this.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.bg.fillStyle(0xffffff, hover ? 0.22 : 0.13);
    this.bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h * 0.4, 7);
    this.bg.lineStyle(2.5, style.border, 1);
    this.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  }

  setLabel(text: string): void {
    this.label.setText(text);
  }

  setEnabled(enabled: boolean): void {
    this.setAlpha(enabled ? 1 : 0.45);
    const zone = this.list.find((child) => child instanceof Phaser.GameObjects.Zone) as
      | Phaser.GameObjects.Zone
      | undefined;
    if (zone && zone.input) zone.input.enabled = enabled;
  }
}
