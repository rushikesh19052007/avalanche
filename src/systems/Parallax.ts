import { Scene } from 'phaser';

export class ParallaxSystem {
  private layers: Array<{ 
    container: Phaser.GameObjects.Container; 
    scrollSpeed: number; 
    background: Phaser.GameObjects.TilePyramid; 
  }> = [];
  private fog: Phaser.GameObjects.Image;
  private fogAlpha: number = 0;

  constructor(private scene: Scene) {}

  public create(layers: { background: { scrollSpeed: number; colors: string[] };
                    midground: { scrollSpeed: number; colors: string[] };
                    foreground: { scrollSpeed: number; colors: string[] }; }) {
    const width = scene.scale.width;
    const height = scene.scale.height;

    // Create background layer
    const bgContainer = scene.add.container(0, 0);
    const bgGraphics = scene.add.graphics();
    bgGraphics.fillStyle(layers.background.colors[0], 1);
    bgGraphics.fillRect(0, 0, width * 4, height);
    bgGraphics.generateTexture('generated_bg', width * 4, height);
    bgGraphics.destroy();
    
    const bgTiles = scene.add.tile Pyramid('generated_bg', 0, 0);
    bgContainer.add(bgTiles);
    this.layers.push({ container: bgContainer, scrollSpeed: layers.background.scrollSpeed, background: bgTiles });

    // Create midground layer
    const mgContainer = scene.add.container(0, 0);
    const mgGraphics = scene.add.graphics();
    mgGraphics.fillStyle(layers.midground.colors[0], 1);
    mgGraphics.fillRect(0, 0, width * 4, height);
    mgGraphics.generateTexture('generated_mg', width * 4, height);
    mgGraphics.destroy();
    
    const mgTiles = scene.add.tilePyramid('generated_mg', 0, 0);
    mgContainer.add(mgTiles);
    this.layers.push({ container: mgContainer, scrollSpeed: layers.midground.scrollSpeed, background: mgTiles });

    // Create foreground layer (for obstacles, walls)
    const fgContainer = scene.add.container(0, 0);
    this.layers.push({ container: fgContainer, scrollSpeed: layers.foreground.scrollSpeed, background: null as unknown as Phaser.GameObjects.TilePyramid });

    // Create fog overlay
    this.fog = scene.add.image(0, 0, 'fog_overlay');
    this.fog.setDepth(100);
    this.fog.setBlendMode(Phaser.BlendModes.MULTIPLY);

    // Set initial depths
    bgContainer.setDepth(1);
    mgContainer.setDepth(2);
    fgContainer.setDepth(4);
  }

  public update(camX: number, camY: number, delta: number) {
    for (const layer of this.layers) {
      if (layer.background) {
        layer.background.setScrollX(camX * layer.scrollSpeed);
      }
      layer.container.x = camX * layer.scrollSpeed - camX;
    }

    // Fog effect
    this.fogAlpha = 0.3 + 0.2 * Math.sin(Date.now() / 1000);
    this.fog.setAlpha(this.fogAlpha);
  }

  public getContainer(layerIndex: number): Phaser.GameObjects.Container {
    return this.layers[layerIndex].container;
  }

  public getLayerCount(): number {
    return this.layers.length;
  }
}