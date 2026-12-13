import Phaser from 'phaser';
import gsap from 'gsap';
import { audio } from '../core/audio';
import { PLANT_DEFS, PLANT_ORDER, W, ZOMBIE_DEFS, type ZombieType } from '../core/config';
import {
  onLangChange,
  plantBlurb,
  plantName,
  t,
  zombieBlurb,
  zombieName,
} from '../core/i18n';
import type { GameMode } from '../core/run';
import { getProgress, type Progress } from '../core/save';
import { UIButton, UI_FONT } from '../ui/Button';
import { LanguageSwitch } from '../ui/LanguageSwitch';
import { drawStarRating } from '../ui/stars';

export class MenuScene extends Phaser.Scene {
  private guide!: Phaser.GameObjects.Container;
  private muteButton!: UIButton;
  private guideOpen = false;
  private starting = false;
  private titleGroup: Phaser.GameObjects.GameObject[] = [];
  private updaters: Array<() => void> = [];
  private offLang: (() => void) | null = null;

  constructor() {
    super('MenuScene');
  }

  private localize<T extends Phaser.GameObjects.Text>(obj: T, render: () => string): T {
    this.updaters.push(() => obj.setText(render()));
    obj.setText(render());
    return obj;
  }

  private localizeButton(button: UIButton, render: () => string): UIButton {
    this.updaters.push(() => button.setLabel(render()));
    button.setLabel(render());
    return button;
  }

  private applyLanguage = (): void => {
    for (const update of this.updaters) update();
  };

  create(): void {
    this.guideOpen = false;
    this.starting = false;
    this.updaters = [];
    this.add.image(0, 0, 'menu-bg').setOrigin(0).setDepth(-20);
    this.cameras.main.fadeIn(450, 0, 0, 0);

    const FONT = UI_FONT;
    const title = this.localize(
      this.add
        .text(112, 142, '', {
          fontFamily: FONT,
          fontSize: '96px',
          fontStyle: 'bold',
          color: '#94d84f',
          stroke: '#1b2d10',
          strokeThickness: 14,
        })
        .setDepth(10),
      () => t('menu.plants'),
    );
    title.setShadow(0, 8, 'rgba(0, 0, 0, 0.5)', 10, false, true);
    const versus = this.localize(
      this.add
        .text(118, 268, '', {
          fontFamily: FONT,
          fontSize: '44px',
          fontStyle: 'italic',
          color: '#f4e7c8',
          stroke: '#1b2d10',
          strokeThickness: 8,
        })
        .setDepth(10),
      () => t('menu.vs'),
    );
    const zombies = this.localize(
      this.add
        .text(226, 246, '', {
          fontFamily: FONT,
          fontSize: '92px',
          fontStyle: 'bold',
          color: '#c9b6dd',
          stroke: '#291f38',
          strokeThickness: 14,
        })
        .setDepth(10),
      () => t('menu.zombies'),
    );
    zombies.setShadow(0, 8, 'rgba(0, 0, 0, 0.5)', 10, false, true);
    this.titleGroup = [title, versus, zombies];

    const tagline = this.localize(
      this.add
        .text(120, 372, '', {
          fontFamily: FONT,
          fontSize: '20px',
          fontStyle: 'normal',
          color: '#f0e2c4',
        })
        .setDepth(10),
      () => t('menu.tagline'),
    );
    tagline.setShadow(0, 3, 'rgba(0, 0, 0, 0.55)', 4, false, true);

    const startButton = this.localizeButton(
      new UIButton(this, 278, 458, '', () => this.startGame(), 318, 62, 'leaf', 21).setDepth(20),
      () => t('menu.start'),
    );
    const guideButton = this.localizeButton(
      new UIButton(this, 278, 532, '', () => this.openGuide(), 318, 50, 'wood', 17).setDepth(20),
      () => t('menu.how'),
    );
    this.muteButton = new UIButton(
      this,
      1164,
      96,
      audio.isMuted() ? t('menu.soundOff') : t('menu.soundOn'),
      () => {
        audio.toggle();
        this.applyLanguage();
      },
      154,
      40,
      'dark',
      15,
    ).setDepth(20);
    this.localizeButton(this.muteButton, () =>
      audio.isMuted() ? t('menu.soundOff') : t('menu.soundOn'),
    );
    new LanguageSwitch(this, 1164, 44, 132, 36, 2500);

    const madeHere = this.localize(
      this.add
        .text(120, 612, '', {
          fontFamily: FONT,
          fontSize: '13px',
          fontStyle: 'normal',
          color: '#cfc5ae',
        })
        .setDepth(10),
      () => t('menu.madeHere'),
    );
    madeHere.setShadow(0, 2, 'rgba(0, 0, 0, 0.6)', 3, false, true);
    const keys = this.localize(
      this.add
        .text(120, 638, '', {
          fontFamily: FONT,
          fontSize: '12px',
          fontStyle: 'normal',
          color: '#b8ad94',
        })
        .setDepth(10),
      () => t('menu.keys'),
    );
    keys.setDepth(10);

    this.buildDecorations();
    this.buildGuide();
    this.buildProgress(getProgress());

    this.localize(
      this.add
        .text(120, 682, '', {
          fontFamily: FONT,
          fontSize: '12px',
          fontStyle: 'normal',
          color: '#a89d87',
        })
        .setDepth(10),
      () => t('menu.click'),
    );

    this.offLang = onLangChange(this.applyLanguage);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.offLang?.();
      this.offLang = null;
      gsap.killTweensOf(this.titleGroup);
      gsap.killTweensOf(this.guide);
    });

    gsap.from(this.titleGroup, {
      y: '+=24',
      alpha: 0,
      duration: 0.65,
      stagger: 0.1,
      ease: 'power3.out',
    });
    gsap.from([tagline, startButton, guideButton, madeHere, keys], {
      alpha: 0,
      y: '+=12',
      duration: 0.5,
      delay: 0.4,
      stagger: 0.07,
      ease: 'power2.out',
    });

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (this.guideOpen) {
        if (event.key === 'Escape') this.closeGuide();
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        this.startGame();
      }
      if (event.key === 'm' || event.key === 'M') {
        audio.toggle();
        this.applyLanguage();
      }
    });
  }

  private buildDecorations(): void {
    const items = [
      { key: 'sunflower', x: 690, y: 650, scale: 1.25 },
      { key: 'peashooter', x: 790, y: 664, scale: 1.35 },
      { key: 'wallnut', x: 878, y: 658, scale: 1.15 },
    ];
    for (const item of items) {
      this.add
        .image(item.x, item.y - 2, 'shadow')
        .setScale(1.1 * item.scale, 0.5)
        .setAlpha(0.6)
        .setDepth(4);
      const plant = this.add
        .image(item.x, item.y, item.key)
        .setOrigin(0.5, 1)
        .setScale(item.scale)
        .setDepth(5);
      this.tweens.add({
        targets: plant,
        scaleY: item.scale * 1.03,
        duration: 1500 + Math.random() * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    for (let i = 0; i < 10; i += 1) {
      const leaf = this.add
        .image(80 + Math.random() * 700, 430 + Math.random() * 230, 'leaf-bit')
        .setTint([0x8fbf4a, 0xc7a94b, 0x6d9638][i % 3])
        .setAlpha(0.5 + Math.random() * 0.3)
        .setScale(0.6 + Math.random() * 0.7)
        .setDepth(6);
      this.tweens.add({
        targets: leaf,
        x: leaf.x + (Math.random() > 0.5 ? 60 : -60),
        y: leaf.y - 40 - Math.random() * 60,
        angle: 360,
        duration: 4500 + Math.random() * 3500,
        delay: Math.random() * 2000,
        repeat: -1,
        yoyo: true,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private buildGuide(): void {
    const FONT = UI_FONT;
    this.guide = this.add.container(0, 0).setDepth(2000).setVisible(false);
    const dim = this.add.rectangle(0, 0, W, 720, 0x061006, 0.8).setOrigin(0).setInteractive();
    this.guide.add(dim);
    const g = this.add.graphics();
    g.fillStyle(0x0a1207, 0.55);
    g.fillRoundedRect(132, 77, 1040, 588, 22);
    g.fillStyle(0xf1e2bd, 1);
    g.fillRoundedRect(120, 65, 1040, 588, 22);
    g.lineStyle(4, 0x6b4824, 1);
    g.strokeRoundedRect(120, 65, 1040, 588, 22);
    g.lineStyle(1.5, 0xb08b52, 0.75);
    g.strokeRoundedRect(134, 79, 1012, 560, 14);
    g.lineStyle(1.5, 0xc3a36a, 0.55);
    g.beginPath();
    g.moveTo(660, 160);
    g.lineTo(660, 520);
    g.strokePath();
    this.guide.add(g);

    const title = this.localize(
      this.add
        .text(170, 92, '', {
          fontFamily: FONT,
          fontSize: '32px',
          fontStyle: 'bold',
          color: '#3b2712',
        })
        .setOrigin(0, 0),
      () => t('guide.title'),
    );
    this.guide.add(title);
    this.guide.add(
      this.localize(
        this.add
          .text(170, 132, '', {
            fontFamily: FONT,
            fontSize: '14px',
            fontStyle: 'normal',
            color: '#7a552b',
          })
          .setOrigin(0, 0),
        () => t('guide.subtitle'),
      ),
    );
    this.guide.add(
      this.localizeButton(
        new UIButton(this, 1060, 110, '', () => this.closeGuide(), 100, 40, 'wood', 14),
        () => t('guide.close'),
      ),
    );

    this.guide.add(
      this.localize(
        this.add.text(175, 170, '', {
          fontFamily: FONT,
          fontSize: '19px',
          fontStyle: 'bold',
          color: '#3f7a22',
        }),
        () => t('guide.plants'),
      ),
    );
    this.guide.add(
      this.localize(
        this.add.text(680, 170, '', {
          fontFamily: FONT,
          fontSize: '19px',
          fontStyle: 'bold',
          color: '#6b3f7d',
        }),
        () => t('guide.zombies'),
      ),
    );

    PLANT_ORDER.forEach((type, index) => {
      const def = PLANT_DEFS[type];
      const y = 208 + index * 57;
      this.guide.add(this.add.image(215, y + 44, type).setOrigin(0.5, 1).setScale(0.38));
      this.guide.add(
        this.localize(
          this.add.text(245, y + 2, '', {
            fontFamily: FONT,
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#3b2712',
          }),
          () => plantName(type),
        ),
      );
      this.guide.add(
        this.localize(
          this.add.text(245, y + 21, '', {
            fontFamily: FONT,
            fontSize: '11px',
            fontStyle: 'normal',
            color: '#8a5a2c',
          }),
          () => t('unit.sun', { value: def.cost }),
        ),
      );
      this.guide.add(
        this.localize(
          this.add.text(405, y + 8, '', {
            fontFamily: FONT,
            fontSize: '11px',
            fontStyle: 'normal',
            color: '#4a3518',
            wordWrap: { width: 225 },
          }),
          () => plantBlurb(type),
        ),
      );
      if (index < PLANT_ORDER.length - 1) {
        const line = this.add.graphics();
        line.lineStyle(1, 0xd6bd8c, 0.55);
        line.beginPath();
        line.moveTo(175, y + 49);
        line.lineTo(640, y + 49);
        line.strokePath();
        this.guide.add(line);
      }
    });

    (Object.keys(ZOMBIE_DEFS) as ZombieType[]).forEach((type, index) => {
      const def = ZOMBIE_DEFS[type];
      const y = 208 + index * 70;
      const texture = `zombie-${type === 'normal' ? 'normal' : type}-0`;
      this.guide.add(this.add.image(720, y + 50, texture).setOrigin(0.5, 1).setScale(0.34));
      this.guide.add(
        this.localize(
          this.add.text(755, y + 2, '', {
            fontFamily: FONT,
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#3b2712',
          }),
          () => zombieName(type),
        ),
      );
      this.guide.add(
        this.localize(
          this.add.text(755, y + 21, '', {
            fontFamily: FONT,
            fontSize: '11px',
            fontStyle: 'normal',
            color: '#8a5a2c',
          }),
          () => t('unit.totalHp', { value: def.hp + def.armor }),
        ),
      );
      this.guide.add(
        this.localize(
          this.add.text(845, y + 8, '', {
            fontFamily: FONT,
            fontSize: '11px',
            fontStyle: 'normal',
            color: '#4a3518',
            wordWrap: { width: 240 },
          }),
          () => zombieBlurb(type),
        ),
      );
    });

    this.guide.add(
      this.localize(
        this.add.text(175, 542, '', {
          fontFamily: FONT,
          fontSize: '12px',
          fontStyle: 'normal',
          color: '#4a3518',
          wordWrap: { width: 920 },
          lineSpacing: 4,
        }),
        () => t('guide.instructions'),
      ),
    );

    this.guide.add(
      this.localizeButton(
        new UIButton(this, 520, 624, '', () => this.startGame(), 230, 44, 'leaf', 16),
        () => t('guide.start'),
      ),
    );
    this.guide.add(
      this.localizeButton(
        new UIButton(this, 760, 624, '', () => this.closeGuide(), 230, 44, 'wood', 16),
        () => t('guide.back'),
      ),
    );
  }

  private openGuide(): void {
    this.guideOpen = true;
    this.muteButton.setVisible(false);
    this.guide.setVisible(true).setAlpha(0);
    gsap.to(this.guide, { alpha: 1, duration: 0.22, ease: 'power2.out' });
  }

  private closeGuide(): void {
    if (!this.guideOpen) return;
    this.guideOpen = false;
    gsap.to(this.guide, {
      alpha: 0,
      duration: 0.18,
      ease: 'power1.in',
      onComplete: () => {
        this.guide.setVisible(false);
        this.muteButton.setVisible(true);
      },
    });
  }

  private buildProgress(progress: Progress): void {
    const FONT = UI_FONT;
    const x = 930;
    const y = 150;
    const w = 300;
    const h = 195;
    const g = this.add.graphics().setDepth(15);
    g.fillStyle(0x0a1207, 0.4);
    g.fillRoundedRect(x + 3, y + 4, w, h, 16);
    g.fillStyle(0x18240f, 0.86);
    g.fillRoundedRect(x, y, w, h, 16);
    g.lineStyle(2, 0x8a9b6a, 0.5);
    g.strokeRoundedRect(x, y, w, h, 16);

    this.localize(
      this.add
        .text(x + 22, y + 14, '', {
          fontFamily: FONT,
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#c9d6a4',
        })
        .setDepth(16),
      () => t('menu.record'),
    );
    this.localize(
      this.add
        .text(x + 22, y + 34, '', {
          fontFamily: FONT,
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#f4e7c8',
        })
        .setDepth(16),
      () => t('menu.wins', { count: progress.wins }),
    );
    this.localize(
      this.add
        .text(x + 22, y + 74, '', {
          fontFamily: FONT,
          fontSize: '11px',
          fontStyle: 'normal',
          color: '#cfc5ae',
        })
        .setDepth(16),
      () => t('menu.bestStars'),
    );
    drawStarRating(this.add.graphics().setDepth(16), x + 88, y + 114, 17, 42, progress.stars);
    this.localize(
      this.add
        .text(x + 22, y + 142, '', {
          fontFamily: FONT,
          fontSize: '14px',
          fontStyle: 'normal',
          color: '#e6d9b8',
        })
        .setDepth(16),
      () => t('menu.bestWave', { wave: progress.bestWave }),
    );

    const unlocked = progress.endlessUnlocked;
    const endlessButton = this.localizeButton(
      new UIButton(
        this,
        1080,
        400,
        '',
        () => this.startGame('endless'),
        300,
        54,
        unlocked ? 'leaf' : 'dark',
        18,
      ).setDepth(20),
      () => t(unlocked ? 'menu.endless' : 'menu.endlessLocked'),
    );
    if (!unlocked) endlessButton.setEnabled(false);
    const hint = this.localize(
      this.add
        .text(1080, 442, '', {
          fontFamily: FONT,
          fontSize: '12px',
          fontStyle: 'normal',
          color: '#ded1b2',
          align: 'center',
          wordWrap: { width: 292 },
          lineSpacing: 3,
        })
        .setOrigin(0.5, 0)
        .setDepth(16),
      () => t(unlocked ? 'menu.endlessHint' : 'menu.endlessLockedHint'),
    );
    hint.setShadow(0, 2, 'rgba(0, 0, 0, 0.7)', 3, false, true);
  }

  private startGame(mode: GameMode = 'classic'): void {
    if (this.starting) return;
    this.starting = true;
    audio.play('click', 0.6);
    this.cameras.main.fadeOut(260, 8, 14, 4);
    this.time.delayedCall(280, () => {
      this.scene.start('GameScene', { mode });
    });
  }
}
