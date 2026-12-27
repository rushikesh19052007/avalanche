import { Scene } from 'phaser';
import { loadTuning, loadStory } from '../data/loader';

export class BootScene extends Scene {
  private tuning: ReturnType<typeof loadTuning>;
  private story: ReturnType<typeof loadStory>;

  constructor() {
    super({ key: 'Boot' });
    this.tuning = loadTuning();
    this.story = loadStory();
  }

  preload() {
    // Generate placeholder textures
    this.generatePlaceholders();
    
    // Load story and tuning data as JSON
    this.load.json('tuning', 'data/tuning.json');
    this.load.json('story', 'data/story.json');
  }

  create() {
    this.scene.start('Area');
  }

  private generatePlaceholders() {
    const width = 1200;
    const height = 600;
    
    // Player texture
    const playerGraphics = this.add.graphics();
    playerGraphics.fillStyle(0x4a90d9, 1);
    playerGraphics.fillRect(0, 0, 32, 48);
    playerGraphics.generateTexture('player', 32, 48);
    playerGraphics.destroy();
    
    // Enemy texture
    const enemyGraphics = this.add.graphics();
    enemyGraphics.fillStyle(0xd94a4a, 1);
    enemyGraphics.fillRect(0, 0, 32, 48);
    enemyGraphics.generateTexture('enemy', 32, 48);
    enemyGraphics.destroy();
    
    // Ghost texture
    const ghostGraphics = this.add.graphics();
    ghostGraphics.fillStyle(0xa080c0, 1);
    ghostGraphics.fillRect(0, 0, 28, 48);
    ghostGraphics.generateTexture('ghost', 28, 48);
    ghostGraphics.destroy();
    
    // Ghost portrait
    const portraitGraphics = this.add.graphics();
    portraitGraphics.fillStyle(0x605080, 1);
    portraitGraphics.fillCircle(16, 16, 16);
    portraitGraphics.generateTexture('ghost_portrait', 32, 32);
    portraitGraphics.destroy();
    
    // Ground
    const groundGraphics = this.add.graphics();
    groundGraphics.fillStyle(0x5a5a5a, 1);
    groundGraphics.fillRect(0, 0, 64, 16);
    groundGraphics.generateTexture('ground', 64, 16);
    groundGraphics.destroy();
    
    // Platform
    const platformGraphics = this.add.graphics();
    platformGraphics.fillStyle(0x7a7a7a, 1);
    platformGraphics.fillRect(0, 0, 64, 8);
    platformGraphics.generateTexture('platform', 64, 8);
    platformGraphics.destroy();
    
    // Wall
    const wallGraphics = this.add.graphics();
    wallGraphics.fillStyle(0x3a3a3a, 1);
    wallGraphics.fillRect(0, 0, 16, 64);
    wallGraphics.generateTexture('wall', 16, 64);
    wallGraphics.destroy();
    
    // Health bar
    const healthBarGraphics = this.add.graphics();
    healthBarGraphics.fillStyle(0x333333, 1);
    healthBarGraphics.fillRect(0, 0, 150, 20);
    healthBarGraphics.fillStyle(0xcc0000, 1);
    healthBarGraphics.fillRect(0, 0, 150, 20);
    healthBarGraphics.generateTexture('health_bar', 150, 20);
    healthBarGraphics.destroy();
    
    // Dialogue box
    const dialogueBoxGraphics = this.add.graphics();
    dialogueBoxGraphics.fillStyle(0x000000aa, 1);
    dialogueBoxGraphics.fillRect(0, 0, 600, 120);
    dialogueBoxGraphics.fillStyle(0x333333, 1);
    dialogueBoxGraphics.fillRect(15, 15, 570, 90);
    dialogueBoxGraphics.generateTexture('dialogue_box', 600, 120);
    dialogueBoxGraphics.destroy();
    
    // Fog overlay
    const fogGraphics = this.add.graphics();
    fogGraphics.fillStyle(0x00000040, 1);
    fogGraphics.fillRect(0, 0, width, height);
    fogGraphics.generateTexture('fog_overlay', width, height);
    fogGraphics.destroy();
    
    // Hit flash effect
    const flashGraphics = this.add.graphics();
    flashGraphics.fillStyle(0xffffff, 0.5);
    flashGraphics.fillRect(0, 0, width, height);
    flashGraphics.generateTexture('hit_flash', width, height);
    flashGraphics.destroy();
    
    // Dust particle
    const dustGraphics = this.add.graphics();
    dustGraphics.fillStyle(0xcccccc, 0.8);
    dustGraphics.fillCircle(3, 3, 3);
    dustGraphics.generateTexture('dust_particle', 6, 6);
    dustGraphics.destroy();
  }
}