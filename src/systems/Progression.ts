import { Scene } from 'phaser';

export class ProgressionSystem {
  private unlockedAbilities: Set<string> = new Set();
  private onUnlockCallbacks: Map<string, () => void> = new Map();
  private gates: Map<string, { 
    position: { x: number; y: number }; 
    height: number; 
    requiredUnlock: string;
    blocked: boolean;
  }> = new Map();

  constructor(private scene: Scene) {}

  public create() {
    // Initialize with any gates from the game
  }

  public addGate(id: string, position: { x: number; y: number }, 
                   height: number, requiredUnlock: string) {
    this.gates.set(id, {
      position,
      height,
      requiredUnlock,
      blocked: !this.unlockedAbilities.has(requiredUnlock)
    });
  }

  public unlock(ability: string) {
    if (this.unlockedAbilities.has(ability)) return;
    
    this.unlockedAbilities.add(ability);
    console.log(`Unlocked: ${ability}`);
    
    // Trigger any callbacks for this unlock
    const callbacks = this.onUnlockCallbacks.get(ability);
    if (callbacks) {
      callbacks();
    }
    
    // Update gates
    this.updateGates(ability);
  }

  private updateGates(unlockedAbility: string) {
    for (const [id, gate] of this.gates) {
      if (gate.requiredUnlock === unlockedAbility) {
        gate.blocked = false;
        console.log(`Gate ${id} is now passable`);
      }
    }
  }

  public isAbilityUnlocked(ability: string): boolean {
    return this.unlockedAbilities.has(ability);
  }

  public getUnlockedAbilities(): Set<string> {
    return new Set(this.unlockedAbilities);
  }

  public isGateBlocked(gateId: string): boolean | null {
    const gate = this.gates.get(gateId);
    return gate ? gate.blocked : null;
  }

  public onUnlock(ability: string, callback: () => void) {
    this.onUnlockCallbacks.set(ability, callback);
  }

  public hasGates(): boolean {
    return this.gates.size > 0;
  }
}