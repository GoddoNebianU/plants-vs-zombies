import Phaser from 'phaser';
import { lang, onLangChange, setLang, t } from '../core/i18n';
import { UI_FONT } from './Button';

export class LanguageSwitch extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Graphics;
  private enText: Phaser.GameObjects.Text;
  private zhText: Phaser.GameObjects.Text;
  private widthValue: number;
  private heightValue: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width = 132,
    height = 36,
    depth = 30,
  ) {
    super(scene, x, y);
    this.widthValue = width;
    this.heightValue = height;
    scene.add.existing(this);
    this.setDepth(depth);

    this.bg = scene.add.graphics();
    this.add(this.bg);

    const half = width / 2;
    this.enText = scene.add
      .text(-half / 2, 0, t('lang.en'), {
        fontFamily: UI_FONT,
        fontSize: '13px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.zhText = scene.add
      .text(half / 2, 0, t('lang.zh'), {
        fontFamily: UI_FONT,
        fontSize: '13px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add([this.enText, this.zhText]);

    const enZone = scene.add
      .zone(-half / 2, 0, half, height)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    const zhZone = scene.add
      .zone(half / 2, 0, half, height)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.add([enZone, zhZone]);
    enZone.on('pointerdown', () => setLang('en'));
    zhZone.on('pointerdown', () => setLang('zh'));

    const off = onLangChange(() => this.refresh());
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.refresh();
  }

  private refresh(): void {
    const half = this.widthValue / 2;
    const h = this.heightValue;
    const zh = lang() === 'zh';
    this.bg.clear();
    this.bg.fillStyle(0x1c1208, 0.35);
    this.bg.fillRoundedRect(-half + 2, -h / 2 + 3, this.widthValue, h, 9);
    this.bg.fillStyle(0x2c3a24, 0.96);
    this.bg.fillRoundedRect(-half, -h / 2, this.widthValue, h, 9);
    this.bg.fillStyle(0xf1dfb4, 1);
    this.bg.fillRoundedRect(zh ? 0 : -half, -h / 2 + 2, half - 2, h - 4, 7);
    this.bg.lineStyle(2, 0x141d0f, 1);
    this.bg.strokeRoundedRect(-half, -h / 2, this.widthValue, h, 9);
    this.bg.lineStyle(1, 0x6b4a26, 0.75);
    this.bg.beginPath();
    this.bg.moveTo(0, -h / 2 + 4);
    this.bg.lineTo(0, h / 2 - 4);
    this.bg.strokePath();

    this.enText.setText(t('lang.en')).setColor(zh ? '#f2e8cf' : '#3b2712');
    this.zhText.setText(t('lang.zh')).setColor(zh ? '#3b2712' : '#f2e8cf');
  }
}
