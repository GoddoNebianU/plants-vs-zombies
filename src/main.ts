import Phaser from 'phaser';
import { H, W } from './core/config';
import { audio } from './core/audio';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './game/GameScene';
import { UIScene } from './ui/UIScene';

declare global {
  interface Window {
    __PVZ_GAME__?: Phaser.Game;
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',
  width: W,
  height: H,
  backgroundColor: '#101a0a',
  render: {
    antialias: true,
    roundPixels: false,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, GameScene, UIScene],
});

// Dev-only handle for console tinkering and automated QA; never shipped in builds.
if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV) {
  window.__PVZ_GAME__ = game;
}

const unlock = (): void => {
  audio.unlock();
};
window.addEventListener('pointerdown', unlock, { once: true, capture: true });
window.addEventListener('keydown', unlock, { once: true, capture: true });
