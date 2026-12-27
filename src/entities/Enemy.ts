import { Entity, Events, EventDispatcher } from 'phaser';

export interface EnemyConfig {
  health: number;
  damage: number;
  speed: number;
  attackRange: number;
  attackCooldown: number;
  windupTime: number;
  detectionRange: number;
}

export interface EnemyEvents {
  died: () => void;
  attacked: () => void;
  hit: (damage: number) => void;
}

export class Enemy extends Entity {
  public health: number;
  public maxHealth: number;
  public canBeDamaged: boolean = true;
  private config: EnemyConfig;
  private attackCooldown: number = 0;
  private state: 'idle' | 'chase' | 'windup' | 'attack' | 'hitstun' = 'idle';
  private target?: Phaser.Types.Physics.Arcade.PhysicsImage;
  private hitstunTimer: number = 0;
  private attackInProgress: boolean = false;

  public events: EventDispatcher<EnemyEvents> = new EventDispatcher<EnemyEvents>();

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, 'enemy', x, y);
    
    this.config = this.getDefaultConfig();
    this.maxHealth = this.config.health;
    this.health = this.maxHealth;
    
    this.setupPhysics();
  }

  private getDefaultConfig(): EnemyConfig {
    return {
      health: 50,
      damage: 30,
      speed: 80,
      attackRange: 35,
      attackCooldown: 1.5,
      windupTime: 0.8,
      detectionRange: 200
    };
  }

  private setupPhysics() {
    this.body.setCollidesWithWorldBounds(true);
    this.setOrigin(0.5, 1);
    this.setDepth(3);
  }

  public update(time: number, delta: number) {
    this.updateState();
    this.updateTimers(delta);
  }

  private updateState() {
    if (!this.target || this.hitstunTimer > 0) return;

    const distance = Phaser.Math.Distance.Between(
      this.x, this.y,
      this.target!.x, this.target!.y
    );

    if (distance < this.config.detectionRange) {
      if (distance < this.config.attackRange) {
        this.state = 'windup';
      } else {
        this.state = 'chase';
        this.scene.physics.arcade.velocityFromXY(
          this.target.x - this.x,
          this.target.y - this.y,
          this.config.speed,
          this.body.velocity
        );
        
        if (this.body.velocity.x > 0) {
          this.setFlipX(false);
        } else {
          this.setFlipX(true);
        }
      }
    } else {
      this.state = 'idle';
      this.setVelocityX(0);
    }
  }

  private updateTimers(delta: number) {
    const deltaSeconds = delta / 1000;

    if (this.hitstunTimer > 0) {
      this.hitstunTimer -= deltaSeconds;
      if (this.hitstunTimer <= 0) {
        this.canBeDamaged = true;
        this.state = 'idle';
      }
      return;
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown -= deltaSeconds;
    }

    if (this.state === 'windup') {
      // Flash during windup
      this.setTint(0xffff00);
      
      // Check if we should attack
      if (this.attackCooldown <= 0) {
        this.performAttack();
      }
    } else {
      this.clearTint();
    }
  }

  private performAttack() {
    this.state = 'attack';
    this.attackInProgress = true;
    this.attackCooldown = this.config.attackCooldown;
    
    this.events.emit('attacked');
    
    // Visual feedback for windup
    this.scene.tweens.add({
      targets: this,
      scale: { from: 1, to: 0.8 },
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        this.attackInProgress = false;
        this.state = 'idle';
      }
    });
  }

  public setTarget(target: Phaser.Types.Physics.Arcade.PhysicsImage) {
    this.target = target;
  }

  public takeDamage(amount: number, knockbackDirection: number = 0) {
    if (!this.canBeDamaged || this.hitstunTimer > 0) return;

    this.health -= amount;
    this.canBeDamaged = false;
    this.hitstunTimer = 0.5;
    
    if (knockbackDirection !== 0) {
      this.setVelocityX(knockbackDirection * 150);
    }

    this.events.emit('hit', amount);
    
    // Flash red
    this.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => {
      if (this.canBeDamaged) {
        this.clearTint();
      }
    });

    if (this.health <= 0) {
      this.die();
    }
  }

  private die() {
    // Play death animation
    this.scene.tweens.add({
      targets: this,
      alpha: { from: 1, to: 0 },
      y: { from: this.y, to: this.y - 50 },
      duration: 300,
      ease: 'Power2'
    });

    // Spawn particle effect
    const particles = this.scene.particles;
    if (particles) {
      const emitter = particles.createEmitter({
        x: this.x,
        y: this.y,
        speed: { min: 50, max: 150 },
        scale: { start: 0.3, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 500,
        quantity: 5,
        tint: [0xff0000, 0xff6600, 0xffff00],
        blendMode: 'ADD'
      });
      emitter.explode(10, this.x, this.y);
      emitter.destroy();
    }

    this.events.emit('died');
    
    // Remove after animation
    this.scene.time.delayedCall(400, () => {
      this.destroy();
    });
  }

  public getAttackHitbox(): { x: number; y: number; width: number; height: number } | null {
    if (this.state !== 'attack') return null;
    
    const direction = this.body.velocity.x > 0 ? 1 : -1;
    return {
      x: this.x - (direction * this.config.attackRange),
      y: this.y - 24,
      width: this.config.attackRange * 2,
      height: 48
    };
  }

  public getState(): string {
    return this.state;
  }

  public getConfig(): EnemyConfig {
    return this.config;
  }
}