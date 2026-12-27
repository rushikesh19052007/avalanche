import { Game, Types } from 'phaser';
import { BootScene } from './scenes/Boot';
import { AreaScene } from './scenes/Area';
import { UIScene } from './scenes/UI';
import { loadTuning, loadStory } from './data/loader';

const tuning = loadTuning();
const story = loadStory();

const config: Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 1200,
  height: 600,
  parent: 'game-container',
  pixelArt: true,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1200 },
      debug: false
    }
  },
  scene: [BootScene, AreaScene, UIScene]
};

window.addEventListener('load', () => {
  const game = new Game(config);
});