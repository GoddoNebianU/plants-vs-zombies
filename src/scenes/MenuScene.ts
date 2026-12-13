import Phaser from 'phaser';
import gsap from 'gsap';
import { audio } from '../core/audio';
import { PLANT_DEFS, PLANT_ORDER, W, ZOMBIE_DEFS, type ZombieType } from '../core/config';
import { UIButton, UI_FONT } from '../ui/Button';

const ZOMBIE_BLURB: Record<ZombieType, string> = {
  normal: 'Shambles in and eats whatever stands in front of it.',
  cone: 'A traffic cone soaks up 340 damage before the head is exposed.',
  bucket: 'A metal bucket absorbs 760 damage. Heavy, slow, stubborn.',
  flag: 'Leads the big waves. Moves faster than the rest of the horde.',
};

export class MenuScene extends Phaser.Scene {
  private guide!: Phaser.GameObjects.Container;
  private muteButton!: UIButton;
  private guideOpen = false;
  private starting = false;
  private titleGroup: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('MenuScene');
  }

  create(): void {
    this.guideOpen = false;
    this.starting = false;
    this.add.image(0, 0, 'menu-bg').setOrigin(0).setDepth(-20);
    this.cameras.main.fadeIn(450, 0, 0, 0);

    const FONT = UI_FONT;
    const title = this.add
      .text(112, 142, 'PLANTS', {
        fontFamily: FONT,
        fontSize: '96px',
        fontStyle: 'bold',
        color: '#94d84f',
        stroke: '#1b2d10',
        strokeThickness: 14,
      })
      .setDepth(10);
    title.setShadow(0, 8, 'rgba(0, 0, 0, 0.5)', 10, false, true);
    const versus = this.add
      .text(118, 268, 'vs.', {
        fontFamily: FONT,
        fontSize: '44px',
        fontStyle: 'italic',
        color: '#f4e7c8',
        stroke: '#1b2d10',
        strokeThickness: 8,
      })
      .setDepth(10);
    const zombies = this.add
      .text(226, 246, 'ZOMBIES', {
        fontFamily: FONT,
        fontSize: '92px',
        fontStyle: 'bold',
        color: '#c9b6dd',
        stroke: '#291f38',
        strokeThickness: 14,
      })
      .setDepth(10);
    zombies.setShadow(0, 8, 'rgba(0, 0, 0, 0.5)', 10, false, true);
    this.titleGroup = [title, versus, zombies];

    const tagline = this.add
      .text(120, 372, 'Ten waves. Five lanes. One very nervous house.', {
        fontFamily: FONT,
        fontSize: '20px',
        fontStyle: 'normal',
        color: '#f0e2c4',
      })
      .setDepth(10);
    tagline.setShadow(0, 3, 'rgba(0, 0, 0, 0.55)', 4, false, true);

    const startButton = new UIButton(
      this,
      278,
      458,
      'Start the defense',
      () => this.startGame(),
      318,
      62,
      'leaf',
      21,
    ).setDepth(20);
    const guideButton = new UIButton(
      this,
      278,
      532,
      'How to play',
      () => this.openGuide(),
      318,
      50,
      'wood',
      17,
    ).setDepth(20);
    this.muteButton = new UIButton(
      this,
      1164,
      48,
      audio.isMuted() ? 'Sound off' : 'Sound on',
      () => {
        audio.toggle();
        this.muteButton.setLabel(audio.isMuted() ? 'Sound off' : 'Sound on');
      },
      154,
      44,
      'dark',
      15,
    ).setDepth(20);

    const madeHere = this.add
      .text(120, 612, 'Every plant, zombie, and sound is drawn and synthesized in the browser.', {
        fontFamily: FONT,
        fontSize: '13px',
        fontStyle: 'normal',
        color: '#cfc5ae',
      })
      .setDepth(10);
    madeHere.setShadow(0, 2, 'rgba(0, 0, 0, 0.6)', 3, false, true);
    const keys = this.add
      .text(120, 638, '1-6 packets  ·  7 shovel  ·  Space pause  ·  M mute  ·  R restart', {
        fontFamily: FONT,
        fontSize: '12px',
        fontStyle: 'normal',
        color: '#b8ad94',
      })
      .setDepth(10);

    this.buildDecorations();
    this.buildGuide();

    this.add
      .text(120, 682, 'Click to begin. Sound starts on your first click.', {
        fontFamily: FONT,
        fontSize: '12px',
        fontStyle: 'normal',
        color: '#a89d87',
      })
      .setDepth(10);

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
        this.muteButton.setLabel(audio.isMuted() ? 'Sound off' : 'Sound on');
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      gsap.killTweensOf(this.titleGroup);
      gsap.killTweensOf(this.guide);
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

    const title = this.add
      .text(170, 92, 'Field guide', {
        fontFamily: FONT,
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#3b2712',
      })
      .setOrigin(0, 0);
    this.guide.add(title);
    this.guide.add(
      this.add
        .text(170, 132, 'What eats what, and what stops it.', {
          fontFamily: FONT,
          fontSize: '14px',
          fontStyle: 'normal',
          color: '#7a552b',
        })
        .setOrigin(0, 0),
    );
    this.guide.add(new UIButton(this, 1060, 110, 'Close', () => this.closeGuide(), 100, 40, 'wood', 14));

    this.guide.add(
      this.add.text(175, 170, 'Plants', {
        fontFamily: FONT,
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#3f7a22',
      }),
    );
    this.guide.add(
      this.add.text(680, 170, 'Zombies', {
        fontFamily: FONT,
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#6b3f7d',
      }),
    );

    PLANT_ORDER.forEach((type, index) => {
      const def = PLANT_DEFS[type];
      const y = 208 + index * 57;
      this.guide.add(this.add.image(215, y + 44, type).setOrigin(0.5, 1).setScale(0.38));
      this.guide.add(
        this.add.text(245, y + 2, def.name, {
          fontFamily: FONT,
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#3b2712',
        }),
      );
      this.guide.add(
        this.add.text(245, y + 21, `${def.cost} sun`, {
          fontFamily: FONT,
          fontSize: '11px',
          fontStyle: 'normal',
          color: '#8a5a2c',
        }),
      );
      this.guide.add(
        this.add.text(405, y + 8, def.blurb, {
          fontFamily: FONT,
          fontSize: '11px',
          fontStyle: 'normal',
          color: '#4a3518',
          wordWrap: { width: 225 },
        }),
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
        this.add.text(755, y + 2, def.name, {
          fontFamily: FONT,
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#3b2712',
        }),
      );
      this.guide.add(
        this.add.text(755, y + 21, `${def.hp + def.armor} total HP`, {
          fontFamily: FONT,
          fontSize: '11px',
          fontStyle: 'normal',
          color: '#8a5a2c',
        }),
      );
      this.guide.add(
        this.add.text(845, y + 8, ZOMBIE_BLURB[type], {
          fontFamily: FONT,
          fontSize: '11px',
          fontStyle: 'normal',
          color: '#4a3518',
          wordWrap: { width: 240 },
        }),
      );
    });

    this.guide.add(
      this.add.text(
        175,
        548,
        'Sun falls from the sky and sunflowers make more. Packets cost sun and recharge. Click a packet, then a lawn tile. Every row has one lawnmower; after it runs, a zombie that reaches the house ends the run. The shovel removes a plant and pays nothing back.',
        {
          fontFamily: FONT,
          fontSize: '12px',
          fontStyle: 'normal',
          color: '#4a3518',
          wordWrap: { width: 920 },
          lineSpacing: 4,
        },
      ),
    );

    this.guide.add(
      new UIButton(this, 520, 618, 'Start the defense', () => this.startGame(), 230, 44, 'leaf', 16),
    );
    this.guide.add(
      new UIButton(this, 760, 618, 'Back to the menu', () => this.closeGuide(), 230, 44, 'wood', 16),
    );
  }

  private openGuide(): void {
    this.guideOpen = true;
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
      onComplete: () => this.guide.setVisible(false),
    });
  }

  private startGame(): void {
    if (this.starting) return;
    this.starting = true;
    audio.play('click', 0.6);
    this.cameras.main.fadeOut(260, 8, 14, 4);
    this.time.delayedCall(280, () => {
      this.scene.start('GameScene');
    });
  }
}
