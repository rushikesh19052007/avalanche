import { Scene } from 'phaser';

export interface CombatConfig {
  player: {
    lightAttack: { damage: number; range: number };
    heavyAttack: { damage: number; range: number };
  };
  enemy: {
    damage: number;
  };
}

export class CombatSystem {
  private lastDamageTime: number = 0;

  constructor(private scene: Scene) {}

  public update(time: number, delta: number) {
    // Combat updates happen in the main scene
  }

  public checkCollision(attacker: Phaser.Types.Physics.Arcade.PhysicsImage, 
                         target: Phaser.Types.Physics.Arcade.PhysicsImage,
                         onHit: (damage: number) => void) {
    const attackerBody = attacker.body as Phaser.Physics.Arcade.Body;
    const targetBody = target.body as Phaser.Physics.Arcade.Body;

    if (!attackerBody || !targetBody) return;

    const attackerBounds = attackerBody.getBounds();
    const targetBounds = targetBody.getBounds();

    if (Phaser.Geom.Intersects.RectangleToRectangle(attackerBounds, targetBounds)) {
      return true;
    }
    return false;
  }

  public performMeleeAttack(
    attacker: Phaser.Types.Physics.Arcade.PhysicsImage,
    targets: Phaser.Types.Physics.Arcade.PhysicsImage[],
    attackType: 'light' | 'heavy',
    config: CombatConfig
  ) {
    if (!attacker.body) return;

    const attackerBody = attacker.body as Phaser.Physics.Arcade.Body;
    const direction = attackerBody.velocity.x > 0 ? 1 : -1;
    const attackConfig = attackType === 'light' ? config.player.lightAttack : config.player.heavyAttack;
    
    const hitbox = new Phaser.Geom.Rectangle(
      attacker.x + (direction * attackConfig.range),
      attacker.y - 16,
      attackConfig.range,
      32
    );

    for (const target of targets) {
      if (!target.body) continue;
      
      const targetBody = target.body as Phaser.Physics.Arcade.Body;
      const targetBounds = targetBody.getBounds();
      
      if (Phaser.Geom.Intersects.RectangleToRectangle(hitbox, targetBounds)) {
        if ('takeDamage' in target) {
          (target as unknown as { takeDamage: (amount: number) => void }).takeDamage(attackConfig.damage, direction);
        }
        return true;
      }
    }
    return false;
  }

  public createHitEffect(position: { x: number; y: number }, color: number = 0xffffff) {
    const graphics = this.scene.add.graphics();
    graphics.fillStyle(color, 0.7);
    graphics.fillCircle(position.x, position.y, 20);
    
    this.scene.tweens.add({
      targets: graphics,
      alpha: { from: 0.7, to: 0 },
      scale: { from: 1, to: 2 },
      duration: 200,
      ease: 'Power2',
      onComplete: () => graphics.destroy()
    });
  }

  public createScreenShake(duration: number = 100, intensity: number = 0.01) {
    this.scene.cameras.main.shake(duration, intensity);
  }
}