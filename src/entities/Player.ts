import { Entity, Events, EventDispatcher } from 'phaser';
import { loadTuning } from '../data/loader';

export interface PlayerConfig {
  speed: number;
  jumpVelocity: number;
  dodgeSpeed: number;
  dodgeDuration: number;
  dodgeInvulnDuration: number;
  lightAttack: {
    damage: number;
    range: number;
    cooldown: number;
  };
  heavyAttack: {
    damage: number;
    range: number;
    cooldown: number;
    windup: number;
    interruptedByDodge: boolean;
  };
  maxHealth: number;
  healthRegen: number;
}

export interface PlayerEvents {
  damage: (amount: number) => void;
  death: () => void;
  heal: (amount: number) => void;
  attack: (type: 'light' | 'heavy', position: { x: number; y: number }) => void;
  unlock: (unlockId: string) => void;
  respawn: () => void;
}

export class Player extends Entity {
  public health: number;
  public maxHealth: number;
  public unlockedAbilities: Set<string> = new Set();
  private config: PlayerConfig;
  private lastDamage: number = 0;
  private damageCooldown: number = 0;
  private isDodging: boolean = false;
  private dodgeTimer: number = 0;
  private isInvulnerable: boolean = false;
  private invulnTimer: number = 0;
  private attackCooldown: number = 0;
  private heavyAttackWindupTimer: number = 0;
  private canDoubleJump: boolean = false;
  private jumpsRemaining: number = 2;

  public events: EventDispatcher<PlayerEvents> = new EventDispatcher<PlayerEvents>();

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, 'player', x, y);
    
    this.config = this.getDefaultConfig();
    this.maxHealth = this.config.maxHealth;
    this.health = this.maxHealth;
    
    this.setupPhysics();
  }

  private getDefaultConfig(): PlayerConfig {
    const tuning = loadTuning();
    return {
      speed: 200,
      jumpVelocity: 600,
      dodgeSpeed: 400,
      dodgeDuration: 0.3,
      dodgeInvulnDuration: 0.4,
      lightAttack: {
        damage: 10,
        range: 40,
        cooldown: 0.3
      },
      heavyAttack: {
        damage: 25,
        range: 80,
        cooldown: 1.0,
        windup: 0.5,
        interruptedByDodge: true
      },
      maxHealth: 100,
      healthRegen: 1
    };
  }

  private setupPhysics() {
    this.body.setCollidesWithWorldBounds(true);
    this.setOrigin(0.5, 1);
    this.setDepth(5);
  }

  public update(time: number, delta: number) {
    this.updateMovement(time, delta);
    this.updateAttack(time, delta);
    this.updateTimers(time, delta);
  }

  private updateMovement(time: number, delta: number) {
    const cursors = this.scene.input.keyboard.createCursorKeys() as unknown as { 
      left: { isDown: boolean }; 
      right: { isDown: boolean }; 
      up: { isDown: boolean }; 
      down: { isDown: boolean };
      shift?: { isDown: boolean };
      space?: { isDown: boolean };
    };
    
    const wasd = {
      left: this.scene.input.keyboard.keys['A']?.isDown ?? false,
      right: this.scene.input.keyboard.keys['D']?.isDown ?? false,
      up: this.scene.input.keyboard.keys['W']?.isDown ?? false,
      down: this.scene.input.keyboard.keys['S']?.isDown ?? false
    };
    
    const isLeft = (cursors.left as unknown as { isDown: boolean }).isDown || wasd.left;
    const isRight = (cursors.right as unknown as { isDown: boolean }).isDown || wasd.right;
    const isUp = (cursors.up as unknown as { isDown: boolean }).isDown || wasd.up;
    const isShift = (cursors.shift as unknown as { isDown: boolean })?.isDown ?? 
                    this.scene.input.keyboard.keys['ShiftLeft']?.isDown ?? 
                    this.scene.input.keyboard.keys['ShiftRight']?.isDown ?? false;
    const isSpace = (cursors.space as unknown as { isDown: boolean })?.isDown ?? 
                    this.scene.input.keyboard.keys['Space']?.isDown ?? false;

    if (!this.isDodging) {
      if (isLeft) {
        this.setVelocityX(-this.config.speed);
        this.setFlipX(true);
      } else if (isRight) {
        this.setVelocityX(this.config.speed);
        this.setFlipX(false);
      } else {
        this.setVelocityX(0);
      }

      if (isUp && this.body.onFloor()) {
        this.setVelocityY(-this.config.jumpVelocity);
        this.scene.cameras.main.shake(100, 0.01);
      }
      
      // Double jump
      if (this.canDoubleJump && isUp && !this.body.onFloor() && this.jumpsRemaining > 1) {
        this.setVelocityY(-this.config.jumpVelocity * 0.85);
        this.jumpsRemaining--;
      }
    } else {
      const dodgeDir = this.body.velocity.x > 0 ? 1 : -1;
      this.setVelocityX(dodgeDir * this.config.dodgeSpeed);
    }
  }

  private updateAttack(time: number, delta: number) {
    const input = this.scene.input.keyboard as unknown as {
      keys: { [key: string]: { isDown: boolean } };
    };
    
    const jKey = input.keys['J']?.isDown ?? false;
    const kKey = input.keys['K']?.isDown ?? false;
    const eKey = input.keys['E']?.isDown ?? false;

    // Light attack
    if (jKey && this.attackCooldown <= 0) {
      this.performAttack('light');
      this.attackCooldown = this.config.lightAttack.cooldown;
    }

    // Heavy attack
    if (kKey) {
      if (this.heavyAttackWindupTimer <= 0) {
        this.heavyAttackWindupTimer = this.config.heavyAttack.windup;
      }
    }
    
    if (kKey && this.heavyAttackWindupTimer > 0 && this.attackCooldown <= 0) {
      this.performAttack('heavy');
      this.attackCooldown = this.config.heavyAttack.cooldown;
      this.heavyAttackWindupTimer = 0;
    } else if (!kKey) {
      this.heavyAttackWindupTimer = 0;
    }
  }

  private performAttack(type: 'light' | 'heavy') {
    const attack = type === 'light' ? this.config.lightAttack : this.config.heavyAttack;
    const direction = this.body.velocity.x > 0 ? 1 : -1;
    const hitbox = {
      x: this.x + (direction * attack.range),
      y: this.y,
      width: attack.range * 2,
      height: 32
    };
    
    this.events.emit('attack', type, hitbox);
    this.scene.cameras.main.shake(100, 0.01 * (type === 'heavy' ? 2 : 1));
    
    // Flash effect
    this.setTint(0xffffff);
    this.scene.time.delayedCall(50, () => this.clearTint());
  }

  private updateTimers(time: number, delta: number) {
    const deltaSeconds = delta / 1000;
    
    if (this.attackCooldown > 0) {
      this.attackCooldown -= deltaSeconds;
    }

    if (this.isDodging) {
      this.dodgeTimer -= deltaSeconds;
      if (this.dodgeTimer <= 0) {
        this.isDodging = false;
        this.dodgeTimer = 0;
      }
    }

    if (this.isInvulnerable) {
      this.invulnTimer -= deltaSeconds;
      if (this.invulnTimer <= 0) {
        this.isInvulnerable = false;
      }
    }

    if (this.damageCooldown > 0) {
      this.damageCooldown -= deltaSeconds;
    }
  }

  public takeDamage(amount: number, knockbackDirection: number = 0) {
    if (this.isInvulnerable || this.damageCooldown > 0) return;

    this.health -= amount;
    this.damageCooldown = 0.5;
    
    if (knockbackDirection !== 0) {
      this.setVelocityX(knockbackDirection * 200);
    }

    this.events.emit('damage', amount);
    
    this.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => this.clearTint());
    this.scene.cameras.main.shake(200, 0.03);

    if (this.health <= 0) {
      this.events.emit('death');
    }
  }

  public heal(amount: number) {
    this.health = Math.min(this.maxHealth, this.health + amount);
    this.events.emit('heal', amount);
  }

  public dodge() {
    if (this.isDodging || this.isInvulnerable) return;
    
    this.isDodging = true;
    this.dodgeTimer = this.config.dodgeDuration;
    this.isInvulnerable = true;
    this.invulnTimer = this.config.dodgeInvulnDuration - this.config.dodgeDuration;
    
    this.scene.cameras.main.shake(50, 0.02);
  }

  public unlock(ability: string) {
    if (ability === 'double_jump') {
      this.canDoubleJump = true;
      this.jumpsRemaining = 2;
    }
    this.unlockedAbilities.add(ability);
    this.events.emit('unlock', ability);
  }

  public setCheckpoint(x: number, y: number) {
    this.spawnPoint = { x, y };
    this.events.emit('respawn');
  }

  private spawnPoint: { x: number; y: number } = { x: 400, y: 450 };

  public respawn() {
    this.setPosition(this.spawnPoint.x, this.spawnPoint.y);
    this.setVelocity(0, 0);
    this.health = this.maxHealth;
    this.jumpsRemaining = this.canDoubleJump ? 2 : 1;
    this.isDodging = false;
    this.isInvulnerable = false;
  }

  public setJumpCount(count: number) {
    this.jumpsRemaining = count;
  }

  public getJumpCount(): number {
    return this.jumpsRemaining;
  }
}