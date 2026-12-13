import Phaser from 'phaser';
import gsap from 'gsap';
import { audio } from '../core/audio';
import {
  H,
  PLANT_DEFS,
  PLANT_ORDER,
  W,
  type PlantType,
  type Tool,
} from '../core/config';
import {
  onLangChange,
  plantBlurb,
  plantName,
  renderMessage,
  t,
  type Message,
} from '../core/i18n';
import type { GameState } from '../core/state';
import type { GameScene } from '../game/GameScene';
import { UIButton, UI_FONT } from '../ui/Button';
import { LanguageSwitch } from '../ui/LanguageSwitch';
import { drawStarRating } from '../ui/stars';

interface PacketView {
  type: PlantType;
  container: Phaser.GameObjects.Container;
  baseY: number;
  width: number;
  height: number;
  icon: Phaser.GameObjects.Image;
  border: Phaser.GameObjects.Graphics;
  cool: Phaser.GameObjects.Graphics;
  veil: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  costText: Phaser.GameObjects.Text;
  coolText: Phaser.GameObjects.Text;
  baseScale: number;
  hovered: boolean;
}

export class UIScene extends Phaser.Scene {
  private state!: GameState;
  private gameScene!: GameScene;

  private sunText!: Phaser.GameObjects.Text;
  private sunIcon!: Phaser.GameObjects.Image;
  private sunLabel!: Phaser.GameObjects.Text;
  private packets: PacketView[] = [];
  private shovelView!: {
    container: Phaser.GameObjects.Container;
    baseY: number;
    border: Phaser.GameObjects.Graphics;
    icon: Phaser.GameObjects.Image;
    hovered: boolean;
  };
  private waveText!: Phaser.GameObjects.Text;
  private leftText!: Phaser.GameObjects.Text;
  private cycleText!: Phaser.GameObjects.Text;
  private barGfx!: Phaser.GameObjects.Graphics;
  private prepButton!: UIButton;
  private infoText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private shovelName!: Phaser.GameObjects.Text;
  private shovelNote!: Phaser.GameObjects.Text;
  private pauseButton!: UIButton;
  private muteButton!: UIButton;
  private pauseTitle!: Phaser.GameObjects.Text;
  private pauseSubtitle!: Phaser.GameObjects.Text;
  private pauseControls!: Phaser.GameObjects.Text;
  private pauseResumeButton!: UIButton;
  private pauseRestartButton!: UIButton;
  private pauseMenuButton!: UIButton;
  private overPlayButton!: UIButton;
  private overMenuButton!: UIButton;
  private overTip!: Phaser.GameObjects.Text;

  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerGfx!: Phaser.GameObjects.Graphics;
  private bannerTween: gsap.core.Timeline | null = null;

  private toastContainer!: Phaser.GameObjects.Container;
  private toastText!: Phaser.GameObjects.Text;
  private toastGfx!: Phaser.GameObjects.Graphics;
  private toastTween: gsap.core.Timeline | null = null;

  private pauseOverlay!: Phaser.GameObjects.Container;
  private overOverlay!: Phaser.GameObjects.Container;
  private overTitle!: Phaser.GameObjects.Text;
  private overSub!: Phaser.GameObjects.Text;
  private overStars!: Phaser.GameObjects.Graphics;
  private overStats!: Phaser.GameObjects.Text;
  private overBest!: Phaser.GameObjects.Text;
  private overRecord!: Phaser.GameObjects.Text;
  private overUnlock!: Phaser.GameObjects.Text;

  private lastSun = -1;
  private lastWave = -1;
  private lastCycle = 1;
  private lastPrepSeconds = -1;
  private lastDefeated = -1;
  private lastInfo = '';
  private lastMuted: boolean | null = null;
  private lastBanner: Message | null = null;
  private lastToast: Message | null = null;
  private offLang: (() => void) | null = null;

  constructor() {
    super('UIScene');
  }

  init(data: { state: GameState }): void {
    this.state = data.state;
  }

  create(): void {
    this.gameScene = this.scene.get('GameScene') as GameScene;
    this.packets = [];
    this.lastSun = -1;
    this.lastWave = -1;
    this.lastDefeated = -1;
    this.lastInfo = '';
    this.lastMuted = null;
    this.lastBanner = null;
    this.lastToast = null;

    this.buildSunBank();
    PLANT_ORDER.forEach((type, index) => {
      this.packets.push(this.buildPacket(type, 160 + index * 92, 14, `${index + 1}`));
    });
    this.buildShovel(160 + PLANT_ORDER.length * 92, 14);
    this.buildWavePanel();
    this.buildButtons();
    this.buildHintBar();
    this.buildBanner();
    this.buildToast();
    this.buildPauseOverlay();
    this.buildOverOverlay();

    this.state.on('banner', this.onBanner);
    this.state.on('toast', this.onToast);
    this.state.on('sunCollected', this.onSunCollected);
    this.state.on('gameover', this.onGameOver);

    this.input.keyboard?.on('keydown', this.onKeyDown);
    this.offLang = onLangChange(this.applyLanguage);
    this.applyLanguage();
 
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onShutdown);
  }

  private makeText(
    x: number,
    y: number,
    text: string,
    size: number,
    color: string,
    bold = true,
  ): Phaser.GameObjects.Text {
    return this.add
      .text(x, y, text, {
        fontFamily: UI_FONT,
        fontSize: `${size}px`,
        fontStyle: bold ? 'bold' : 'normal',
        color,
      })
      .setOrigin(0, 0);
  }

  private buildSunBank(): void {
    const g = this.add.graphics();
    g.fillStyle(0x1c1208, 0.55);
    g.fillRoundedRect(16, 20, 138, 86, 12);
    g.fillStyle(0xf1e2bd, 1);
    g.fillRoundedRect(14, 16, 138, 84, 12);
    g.lineStyle(3, 0x6b4824, 1);
    g.strokeRoundedRect(14, 16, 138, 84, 12);
    g.lineStyle(1.5, 0xb99657, 0.8);
    g.strokeRoundedRect(21, 23, 124, 70, 8);

    this.sunIcon = this.add.image(48, 58, 'sun').setScale(0.42);
    this.sunText = this.add
      .text(70, 58, `${this.state.sun}`, {
        fontFamily: UI_FONT,
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#3a2610',
      })
      .setOrigin(0, 0.5);
    this.sunLabel = this.makeText(72, 27, '', 10, '#8a6a3a');
  }

  private buildPacket(type: PlantType, x: number, y: number, hotkey: string): PacketView {
    const def = PLANT_DEFS[type];
    const w = 86;
    const h = 90;
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x2a1a0b, 0.4);
    bg.fillRoundedRect(2, 3, w, h, 10);
    bg.fillStyle(0xf1dfb4, 1);
    bg.fillRoundedRect(0, 0, w, h, 10);
    bg.lineStyle(2.5, 0x6b4a26, 1);
    bg.strokeRoundedRect(0, 0, w, h, 10);
    bg.fillStyle(0xf8eccd, 1);
    bg.fillRoundedRect(4, 4, w - 8, 52, 7);
    container.add(bg);

    const icon = this.add.image(w / 2, 55, type).setOrigin(0.5, 1).setScale(0.4);
    container.add(icon);
    const name = this.add
      .text(w / 2, 59, '', {
        fontFamily: UI_FONT,
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#3b2712',
      })
      .setOrigin(0.5, 0);
    container.add(name);

    const costIcon = this.add.image(22, 79, 'sun').setScale(0.15);
    container.add(costIcon);
    const costText = this.add
      .text(31, 79, `${def.cost}`, {
        fontFamily: UI_FONT,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#3b2712',
      })
      .setOrigin(0, 0.5);
    container.add(costText);

    const hot = this.add
      .text(7, 5, hotkey, {
        fontFamily: UI_FONT,
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#6b4a26',
      })
      .setOrigin(0, 0);
    container.add(hot);

    const cool = this.add.graphics();
    container.add(cool);
    const veil = this.add.graphics();
    container.add(veil);
    const border = this.add.graphics();
    container.add(border);
    const coolText = this.add
      .text(w / 2, 40, '', {
        fontFamily: UI_FONT,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fff3d2',
      })
      .setOrigin(0.5)
      .setVisible(false);
    container.add(coolText);

    const zone = this.add
      .zone(w / 2, h / 2, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    container.add(zone);
    const view: PacketView = {
      type,
      container,
      baseY: y,
      width: w,
      height: h,
      icon,
      border,
      cool,
      veil,
      nameText: name,
      costText,
      coolText,
      baseScale: 0.4,
      hovered: false,
    };
    zone.on('pointerover', () => {
      view.hovered = true;
    });
    zone.on('pointerout', () => {
      view.hovered = false;
    });
    zone.on('pointerdown', () => {
      this.gameScene.selectTool(type);
    });
    return view;
  }

  private buildShovel(x: number, y: number): void {
    const w = 66;
    const h = 90;
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x2a1a0b, 0.4);
    bg.fillRoundedRect(2, 3, w, h, 10);
    bg.fillStyle(0xf1dfb4, 1);
    bg.fillRoundedRect(0, 0, w, h, 10);
    bg.lineStyle(2.5, 0x6b4a26, 1);
    bg.strokeRoundedRect(0, 0, w, h, 10);
    bg.fillStyle(0xf8eccd, 1);
    bg.fillRoundedRect(4, 4, w - 8, 52, 7);
    container.add(bg);

    const icon = this.add.image(w / 2, 37, 'shovel').setOrigin(0.5, 0.5).setScale(0.68);
    container.add(icon);
    this.shovelName = this.add
      .text(w / 2, 61, '', {
        fontFamily: UI_FONT,
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#3b2712',
      })
      .setOrigin(0.5, 0);
    container.add(this.shovelName);
    this.shovelNote = this.add
      .text(w / 2, 77, '', {
        fontFamily: UI_FONT,
        fontSize: '8px',
        fontStyle: 'normal',
        color: '#8a5a2c',
      })
      .setOrigin(0.5, 0);
    container.add(this.shovelNote);
    const hot = this.add
      .text(7, 5, '7', {
        fontFamily: UI_FONT,
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#6b4a26',
      })
      .setOrigin(0, 0);
    container.add(hot);

    const border = this.add.graphics();
    container.add(border);
    const zone = this.add
      .zone(w / 2, h / 2, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    container.add(zone);
    this.shovelView = { container, baseY: y, border, icon, hovered: false };
    zone.on('pointerover', () => {
      this.shovelView.hovered = true;
    });
    zone.on('pointerout', () => {
      this.shovelView.hovered = false;
    });
    zone.on('pointerdown', () => {
      this.gameScene.selectTool('shovel');
    });
  }

  private buildWavePanel(): void {
    const x = 800;
    const y = 14;
    const w = 352;
    const h = 88;
    const g = this.add.graphics();
    g.fillStyle(0x1c1208, 0.5);
    g.fillRoundedRect(x + 2, y + 3, w, h, 12);
    g.fillStyle(0x33200e, 0.92);
    g.fillRoundedRect(x, y, w, h, 12);
    g.lineStyle(2.5, 0x7a552b, 1);
    g.strokeRoundedRect(x, y, w, h, 12);
    this.waveText = this.add.text(x + 18, y + 14, t('hud.ready'), {
      fontFamily: UI_FONT,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#f6e6bd',
    });
    this.leftText = this.add
      .text(x + w - 18, y + 18, '', {
        fontFamily: UI_FONT,
        fontSize: '12px',
        fontStyle: 'normal',
        color: '#d9c28f',
      })
      .setOrigin(1, 0);
    this.cycleText = this.add.text(x + 18, y + 64, '', {
      fontFamily: UI_FONT,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffd24a',
    });
    this.cycleText.setVisible(false);
    this.barGfx = this.add.graphics();
    this.drawBar(0);
  }

  private drawBar(ratio: number): void {
    const x = 818;
    const y = 56;
    const w = 316;
    const h = 18;
    const g = this.barGfx;
    g.clear();
    g.fillStyle(0x0e170a, 1);
    g.fillRoundedRect(x, y, w, h, 7);
    if (ratio > 0) {
      g.fillStyle(0x6fc03f, 1);
      g.fillRoundedRect(x + 2, y + 2, Math.max(4, (w - 4) * Math.min(1, ratio)), h - 4, 5);
      g.fillStyle(0x9ddc65, 0.55);
      g.fillRoundedRect(x + 2, y + 2, Math.max(4, (w - 4) * Math.min(1, ratio)), 5, 3);
    }
    g.lineStyle(1.5, 0x9a7642, 0.85);
    g.strokeRoundedRect(x, y, w, h, 7);
    g.lineStyle(1, 0x1a2410, 0.35);
    for (let i = 1; i < 10; i += 1) {
      const tx = x + (w / 10) * i;
      g.beginPath();
      g.moveTo(tx, y + 1);
      g.lineTo(tx, y + h - 1);
      g.strokePath();
    }
  }

  private buildButtons(): void {
    this.pauseButton = new UIButton(this, 1212, 33, '', () => this.gameScene.togglePause(), 100, 38, 'wood', 15);
    this.muteButton = new UIButton(this, 1212, 77, '', () => this.toggleMute(), 100, 38, 'wood', 15);
    new LanguageSwitch(this, 1212, 121, 110, 30, 6000);
    this.prepButton = new UIButton(
      this,
      86,
      676,
      '',
      () => this.gameScene.startWaveNow(),
      138,
      46,
      'leaf',
      12,
    ).setVisible(false);
  }

  private buildHintBar(): void {
    const g = this.add.graphics();
    g.fillStyle(0x0c1508, 0.62);
    g.fillRoundedRect(170, 650, 940, 58, 14);
    g.lineStyle(1.5, 0x8a9b6a, 0.3);
    g.strokeRoundedRect(170, 650, 940, 58, 14);
    this.infoText = this.add
      .text(640, 668, t('hud.defaultInfo'), {
        fontFamily: UI_FONT,
        fontSize: '14px',
        fontStyle: 'normal',
        color: '#f2e8cf',
      })
      .setOrigin(0.5, 0);
    this.hintText = this.add
      .text(640, 690, '', {
        fontFamily: UI_FONT,
        fontSize: '11px',
        fontStyle: 'normal',
        color: '#c9ba96',
      })
      .setOrigin(0.5, 0);
  }

  private buildBanner(): void {
    this.bannerContainer = this.add.container(640, 616).setDepth(3000).setVisible(false);
    this.bannerGfx = this.add.graphics();
    this.bannerContainer.add(this.bannerGfx);
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: UI_FONT,
        fontSize: '23px',
        fontStyle: 'bold',
        color: '#f7e9c6',
        align: 'center',
        wordWrap: { width: 760 },
      })
      .setOrigin(0.5);
    this.bannerContainer.add(this.bannerText);
  }

  private buildToast(): void {
    this.toastContainer = this.add.container(640, 552).setDepth(3100).setVisible(false);
    this.toastGfx = this.add.graphics();
    this.toastContainer.add(this.toastGfx);
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: UI_FONT,
        fontSize: '14px',
        fontStyle: 'normal',
        color: '#f6ecd4',
        align: 'center',
        wordWrap: { width: 560 },
      })
      .setOrigin(0.5);
    this.toastContainer.add(this.toastText);
  }

  private buildPauseOverlay(): void {
    this.pauseOverlay = this.add.container(0, 0).setDepth(5000).setVisible(false);
    const dim = this.add.rectangle(0, 0, W, H, 0x061006, 0.72).setOrigin(0).setInteractive();
    this.pauseOverlay.add(dim);
    const g = this.add.graphics();
    g.fillStyle(0x0a1207, 0.55);
    g.fillRoundedRect(392, 144, 500, 430, 20);
    g.fillStyle(0xf1e2bd, 1);
    g.fillRoundedRect(380, 136, 500, 430, 20);
    g.lineStyle(4, 0x6b4824, 1);
    g.strokeRoundedRect(380, 136, 500, 430, 20);
    g.lineStyle(1.5, 0xb08b52, 0.8);
    g.strokeRoundedRect(393, 149, 474, 404, 12);
    this.pauseOverlay.add(g);
    this.pauseTitle = this.add
      .text(630, 186, '', {
        fontFamily: UI_FONT,
        fontSize: '38px',
        fontStyle: 'bold',
        color: '#3b2712',
      })
      .setOrigin(0.5);
    this.pauseOverlay.add(this.pauseTitle);
    this.pauseSubtitle = this.add
      .text(630, 232, '', {
        fontFamily: UI_FONT,
        fontSize: '15px',
        fontStyle: 'normal',
        color: '#6b4a26',
      })
      .setOrigin(0.5);
    this.pauseOverlay.add(this.pauseSubtitle);
    this.pauseResumeButton = new UIButton(
      this,
      630,
      300,
      '',
      () => this.gameScene.togglePause(),
      250,
      50,
      'leaf',
    );
    this.pauseRestartButton = new UIButton(
      this,
      630,
      362,
      '',
      () => this.gameScene.restartGame(),
      250,
      50,
      'wood',
    );
    this.pauseMenuButton = new UIButton(
      this,
      630,
      424,
      '',
      () => this.gameScene.goMenu(),
      250,
      50,
      'dark',
    );
    this.pauseOverlay.add([this.pauseResumeButton, this.pauseRestartButton, this.pauseMenuButton]);
    this.pauseControls = this.add
      .text(
        630,
        486,
        '',
        {
          fontFamily: UI_FONT,
          fontSize: '12px',
          fontStyle: 'normal',
          color: '#6b4a26',
          align: 'center',
          wordWrap: { width: 400 },
        },
      )
      .setOrigin(0.5, 0);
    this.pauseOverlay.add(this.pauseControls);
  }

  private buildOverOverlay(): void {
    this.overOverlay = this.add.container(0, 0).setDepth(5100).setVisible(false);
    const dim = this.add.rectangle(0, 0, W, H, 0x061006, 0.78).setOrigin(0).setInteractive();
    this.overOverlay.add(dim);
    const g = this.add.graphics();
    g.fillStyle(0x0a1207, 0.6);
    g.fillRoundedRect(352, 110, 576, 500, 22);
    g.fillStyle(0xf1e2bd, 1);
    g.fillRoundedRect(340, 100, 600, 500, 22);
    g.lineStyle(4, 0x6b4824, 1);
    g.strokeRoundedRect(340, 100, 600, 500, 22);
    g.lineStyle(1.5, 0xb08b52, 0.8);
    g.strokeRoundedRect(354, 114, 572, 472, 14);
    this.overOverlay.add(g);
    this.overTitle = this.add
      .text(640, 126, '', {
        fontFamily: UI_FONT,
        fontSize: '29px',
        fontStyle: 'bold',
        color: '#3b2712',
        align: 'center',
        wordWrap: { width: 520 },
      })
      .setOrigin(0.5, 0);
    this.overOverlay.add(this.overTitle);
    this.overSub = this.add
      .text(640, 174, '', {
        fontFamily: UI_FONT,
        fontSize: '14px',
        fontStyle: 'normal',
        color: '#5d4224',
        align: 'center',
        wordWrap: { width: 500 },
        lineSpacing: 2,
      })
      .setOrigin(0.5, 0);
    this.overOverlay.add(this.overSub);
    this.overStars = this.add.graphics();
    this.overOverlay.add(this.overStars);
    this.overStats = this.add
      .text(640, 284, '', {
        fontFamily: UI_FONT,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7a552b',
        align: 'center',
        wordWrap: { width: 520 },
      })
      .setOrigin(0.5, 0);
    this.overOverlay.add(this.overStats);
    this.overBest = this.add
      .text(640, 308, '', {
        fontFamily: UI_FONT,
        fontSize: '13px',
        fontStyle: 'normal',
        color: '#5d4224',
        align: 'center',
      })
      .setOrigin(0.5, 0);
    this.overOverlay.add(this.overBest);
    this.overRecord = this.add
      .text(640, 332, '', {
        fontFamily: UI_FONT,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#a3711a',
        align: 'center',
      })
      .setOrigin(0.5, 0);
    this.overOverlay.add(this.overRecord);
    this.overUnlock = this.add
      .text(640, 358, '', {
        fontFamily: UI_FONT,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#3f7a22',
        align: 'center',
      })
      .setOrigin(0.5, 0);
    this.overOverlay.add(this.overUnlock);
    this.overPlayButton = new UIButton(
      this,
      540,
      424,
      '',
      () => this.gameScene.restartGame(),
      190,
      52,
      'leaf',
    );
    this.overMenuButton = new UIButton(
      this,
      740,
      424,
      '',
      () => this.gameScene.goMenu(),
      190,
      52,
      'wood',
    );
    this.overOverlay.add([this.overPlayButton, this.overMenuButton]);
    this.overTip = this.add
      .text(640, 480, '', {
        fontFamily: UI_FONT,
        fontSize: '12px',
        fontStyle: 'normal',
        color: '#8a6a3a',
        align: 'center',
        wordWrap: { width: 500 },
      })
      .setOrigin(0.5, 0);
    this.overOverlay.add(this.overTip);
  }

  private readonly onBanner = (entry: Message): void => {
    this.lastBanner = entry;
    const huge = entry.key === 'banner.huge';
    this.bannerGfx.clear();
    this.bannerGfx.fillStyle(0x0d1607, 0.45);
    this.bannerGfx.fillRoundedRect(-410, -25, 820, 58, 14);
    this.bannerGfx.fillStyle(huge ? 0x5a1410 : 0x1e2d13, 0.94);
    this.bannerGfx.fillRoundedRect(-412, -29, 820, 54, 13);
    this.bannerGfx.lineStyle(2.5, huge ? 0xff8a5a : 0x9bb86b, 0.9);
    this.bannerGfx.strokeRoundedRect(-412, -29, 820, 54, 13);
    this.bannerText.setText(renderMessage(entry));
    this.bannerText.setColor(huge ? '#ffe0c4' : '#f7e9c6');
    this.bannerText.setY(0);
    this.bannerTween?.kill();
    this.bannerContainer.setVisible(true).setAlpha(0).setY(632);
    this.bannerTween = gsap
      .timeline()
      .to(this.bannerContainer, { alpha: 1, y: 616, duration: 0.28, ease: 'back.out(1.6)' })
      .to(this.bannerContainer, {
        alpha: 0,
        y: 630,
        duration: 0.35,
        delay: 2.6,
        ease: 'power1.in',
        onComplete: () => this.bannerContainer.setVisible(false),
      });
  };

  private fitToast(): void {
    const width = Math.min(720, Math.max(260, this.toastText.width + 52));
    this.toastGfx.clear();
    this.toastGfx.fillStyle(0x0b1408, 0.88);
    this.toastGfx.fillRoundedRect(-width / 2, -21, width, 42, 10);
    this.toastGfx.lineStyle(1.5, 0xc7b184, 0.45);
    this.toastGfx.strokeRoundedRect(-width / 2, -21, width, 42, 10);
  }

  private readonly onToast = (entry: Message): void => {
    this.lastToast = entry;
    this.toastText.setText(renderMessage(entry));
    this.fitToast();
    this.toastTween?.kill();
    this.toastContainer.setVisible(true).setAlpha(0).setY(564);
    this.toastTween = gsap
      .timeline()
      .to(this.toastContainer, { alpha: 1, y: 552, duration: 0.22, ease: 'power2.out' })
      .to(this.toastContainer, {
        alpha: 0,
        duration: 0.3,
        delay: 1.9,
        ease: 'power1.in',
        onComplete: () => this.toastContainer.setVisible(false),
      });
  };

  private readonly onSunCollected = (): void => {
    gsap.fromTo(this.sunText, { scale: 1.3 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
    gsap.fromTo(this.sunIcon, { scale: 0.52 }, { scale: 0.42, duration: 0.35, ease: 'back.out(2)' });
  };

  private renderOver(result: 'win' | 'lose'): void {
    this.waveText.setText(t(result === 'win' ? 'hud.secured' : 'hud.overrun'));
    if (result === 'win') {
      this.overTitle.setText(t('over.winTitle')).setColor('#3f7a22');
      this.overSub.setText(t('over.winSub'));
    } else {
      this.overTitle.setText(t('over.loseTitle')).setColor('#8e2b22');
      this.overSub.setText(t('over.loseSub', { wave: this.state.wave }));
    }
    this.overStars.clear();
    drawStarRating(this.overStars, 640, 252, 23, 68, result === 'win' ? this.state.stars : 0);
    this.overStats.setText(
      t('over.stats', {
        defeated: this.state.defeated,
        total: this.state.totalZombies,
        wave: this.state.wave,
        waves: this.state.totalWaves,
      }),
    );
    this.overBest.setText(
      this.state.mode === 'endless'
        ? t('over.bestEndless', { wave: this.state.bestWave, cycle: this.state.cycle })
        : t('over.best', { wave: this.state.bestWave }),
    );
    const marks: string[] = [];
    if (this.state.newBestWave) {
      marks.push(t('over.newRecord', { wave: this.state.bestWave }));
    }
    if (this.state.newBestStars) marks.push(t('over.newStars'));
    this.overRecord.setText(marks.join('   ·   '));
    this.overUnlock.setText(this.state.unlockedEndless ? t('over.endlessUnlocked') : '');
  }

  private readonly onGameOver = (result: 'win' | 'lose'): void => {
    this.pauseOverlay.setVisible(false);
    this.renderOver(result);
    this.overOverlay.setVisible(true).setAlpha(0);
    gsap.to(this.overOverlay, { alpha: 1, duration: 0.35, ease: 'power2.out' });
  };

  private readonly applyLanguage = (): void => {
    if (!this.state) return;
    this.sunLabel.setText(t('hud.sun'));
    for (const packet of this.packets) packet.nameText.setText(plantName(packet.type));
    this.shovelName.setText(t('hud.shovel'));
    this.shovelNote.setText(t('hud.noRefund'));
    this.hintText.setText(t('hud.hint'));
    this.pauseButton.setLabel(t('hud.pause'));
    this.muteButton.setLabel(this.state.muted ? t('hud.muted') : t('hud.sound'));
    this.pauseTitle.setText(t('pause.title'));
    this.pauseSubtitle.setText(t('pause.subtitle'));
    this.pauseResumeButton.setLabel(t('pause.resume'));
    this.pauseRestartButton.setLabel(t('pause.restart'));
    this.pauseMenuButton.setLabel(t('pause.menu'));
    this.pauseControls.setText(t('pause.controls'));
    this.overPlayButton.setLabel(t('over.playAgain'));
    this.overMenuButton.setLabel(t('over.menu'));
    this.overTip.setText(t('over.tip'));
    this.prepButton.setLabel(t('hud.startWave'));
    if (this.state.mode === 'endless') {
      this.cycleText.setText(t('hud.cycle', { cycle: this.state.cycle }));
    }
    this.lastPrepSeconds = -1;

    if (this.lastBanner && this.bannerContainer.visible) {
      this.bannerText.setText(renderMessage(this.lastBanner));
    }
    if (this.lastToast && this.toastContainer.visible) {
      this.toastText.setText(renderMessage(this.lastToast));
      this.fitToast();
    }

    this.lastSun = -1;
    this.lastWave = -1;
    this.lastDefeated = -1;
    this.lastInfo = '';
    this.lastMuted = null;
    if (this.state.over) this.renderOver(this.state.over);
    this.update();
  };

  private toggleMute(): void {
    this.state.muted = audio.toggle();
    this.lastMuted = null;
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'Escape' || key === 'p' || key === 'P' || key === ' ') {
      event.preventDefault();
      if (!this.state.over) this.gameScene.togglePause();
      return;
    }
    if (key === 'm' || key === 'M') {
      this.toggleMute();
      return;
    }
    if (key === 'r' || key === 'R') {
      this.gameScene.restartGame();
      return;
    }
    if (this.state.paused) return;
    if (key >= '1' && key <= '6') {
      const index = Number(key) - 1;
      this.gameScene.selectTool(PLANT_ORDER[index]);
      return;
    }
    if (key === '7') {
      this.gameScene.selectTool('shovel');
    }
  };

  update(): void {
    if (!this.state) return;
    const state = this.state;

    if (state.sun !== this.lastSun) {
      this.lastSun = state.sun;
      this.sunText.setText(`${state.sun}`);
    }

    for (const packet of this.packets) {
      const def = PLANT_DEFS[packet.type];
      const remain = state.cooldowns[packet.type];
      const cooling = remain > 0;
      const afford = state.sun >= def.cost;
      const selected = state.selected === packet.type;
      const ready = afford && !cooling;

      packet.icon
        .setTint(ready ? 0xffffff : 0x8f8f8f)
        .setAlpha(ready ? 1 : 0.72)
        .setScale(packet.baseScale * (packet.hovered ? 1.05 : 1) * (selected ? 1.05 : 1));
      packet.costText.setColor(afford ? '#3b2712' : '#a83a2c');
      packet.cool.clear();
      if (cooling) {
        const ratio = remain / def.cooldown;
        const h = (packet.height - 4) * ratio;
        packet.cool.fillStyle(0x1b1209, 0.64);
        packet.cool.fillRect(2, 2, packet.width - 4, h);
        packet.cool.lineStyle(1.5, 0xe6c98f, 0.55);
        packet.cool.beginPath();
        packet.cool.moveTo(2, 2 + h);
        packet.cool.lineTo(packet.width - 2, 2 + h);
        packet.cool.strokePath();
        packet.coolText
          .setText(t('hud.cooldown', { seconds: Math.ceil(remain) }))
          .setVisible(true);
      } else {
        packet.coolText.setVisible(false);
      }
      packet.veil.clear();
      if (!ready) {
        packet.veil.fillStyle(0x1a1209, 0.18);
        packet.veil.fillRoundedRect(2, 2, packet.width - 4, packet.height - 4, 9);
      }
      packet.border.clear();
      if (selected) {
        packet.border.lineStyle(3.5, 0xffd24a, 1);
        packet.border.strokeRoundedRect(1, 1, packet.width - 2, packet.height - 2, 10);
      }
      packet.container.setY(packet.baseY + (selected ? -4 : 0));
    }

    const shovelSelected = state.selected === 'shovel';
    this.shovelView.border.clear();
    if (shovelSelected) {
      this.shovelView.border.lineStyle(3.5, 0xffd24a, 1);
      this.shovelView.border.strokeRoundedRect(1, 1, 64, 88, 10);
    }
    this.shovelView.icon.setScale(0.68 * (this.shovelView.hovered ? 1.05 : 1));
    this.shovelView.container.setY(this.shovelView.baseY + (shovelSelected ? -4 : 0));

    if (state.wave !== this.lastWave) {
      this.lastWave = state.wave;
      this.waveText.setText(
        state.over
          ? t(state.over === 'win' ? 'hud.secured' : 'hud.overrun')
          : state.wave === 0
            ? t('hud.ready')
            : t('hud.wave', { wave: state.wave, total: state.totalWaves }),
      );
    }
    if (state.defeated !== this.lastDefeated) {
      this.lastDefeated = state.defeated;
      this.drawBar(state.defeated / state.totalZombies);
      this.leftText.setText(t('hud.zombiesLeft', { count: state.zombiesLeft }));
    }

    const tool: Tool = state.selected;
    let info: string;
    if (tool === 'shovel') {
      info = t('hud.shovelInfo');
    } else if (tool) {
      const def = PLANT_DEFS[tool];
      info = t('hud.plantInfo', {
        name: plantName(tool),
        cost: def.cost,
        blurb: plantBlurb(tool),
      });
    } else {
      info = t('hud.defaultInfo');
    }
    if (info !== this.lastInfo) {
      this.lastInfo = info;
      this.infoText.setText(info);
    }

    if (state.muted !== this.lastMuted) {
      this.lastMuted = state.muted;
      this.muteButton.setLabel(state.muted ? t('hud.muted') : t('hud.sound'));
    }

    if (state.mode === 'endless') {
      if (state.cycle !== this.lastCycle) {
        this.lastCycle = state.cycle;
        this.cycleText.setText(t('hud.cycle', { cycle: state.cycle }));
      }
      this.cycleText.setVisible(!state.over);
    } else {
      this.cycleText.setVisible(false);
    }

    const prepping = this.gameScene.isPrepping();
    this.prepButton.setVisible(prepping);
    if (prepping) {
      const seconds = Math.max(0, Math.ceil(this.gameScene.prepRemaining()));
      if (seconds !== this.lastPrepSeconds) {
        this.lastPrepSeconds = seconds;
        this.waveText.setText(t('hud.readyIn', { seconds }));
      }
    } else {
      this.lastPrepSeconds = -1;
    }

    this.pauseOverlay.setVisible(state.paused && !state.over);
    this.pauseButton.setVisible(!state.paused && !state.over);
    this.muteButton.setVisible(!state.paused && !state.over);
  }

  private onShutdown(): void {
    this.offLang?.();
    this.offLang = null;
    const input = this.input as Phaser.Input.InputPlugin | undefined;
    input?.keyboard?.off('keydown', this.onKeyDown);
    this.bannerTween?.kill();
    this.toastTween?.kill();
    if (this.bannerContainer) gsap.killTweensOf(this.bannerContainer);
    if (this.toastContainer) gsap.killTweensOf(this.toastContainer);
    if (this.overOverlay) gsap.killTweensOf(this.overOverlay);
    if (this.sunText) gsap.killTweensOf(this.sunText);
    if (this.sunIcon) gsap.killTweensOf(this.sunIcon);
    if (!this.state) return;
    this.state.off('banner', this.onBanner);
    this.state.off('toast', this.onToast);
    this.state.off('sunCollected', this.onSunCollected);
    this.state.off('gameover', this.onGameOver);
  }
}
