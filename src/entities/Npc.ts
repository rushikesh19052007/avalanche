import { Entity, Events, EventDispatcher } from 'phaser';

export interface NpcConfig {
  dialogue: Array<{ text: string; speaker: string; portrait?: string }>;
  triggerRange: number;
  interactKey: string;
}

export interface NpcEvents {
  interacted: () => void;
  dialogueAdvanced: () => void;
  questCompleted: () => void;
}

export class Npc extends Entity {
  public config: NpcConfig;
  public dialogueIndex: number = 0;
  private playerInRange: boolean = false;
  private hasInteracted: boolean = false;
  private requiredUnlock?: string;
  private isComplete: boolean = false;

  public events: EventDispatcher<NpcEvents> = new EventDispatcher<NpcEvents>();

  constructor(scene: Phaser.Scene, x: number, y: number, config: NpcConfig) {
    super(scene, 'ghost', x, y);
    
    this.config = config;
    
    this.setupPhysics();
  }

  private setupPhysics() {
    this.setOrigin(0.5, 1);
    this.setDepth(3);
    this.setAlpha(0.8);
    
    // Ghostly flicker effect
    this.scene.tweens.add({
      targets: this,
      alpha: { from: 0.8, to: 0.6 },
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }

  public update(time: number, delta: number) {
    // Ghost floats slightly
    this.y = this.y + Math.sin(time / 500) * 0.5;
  }

  public setPlayerInRange(range: boolean) {
    this.playerInRange = range;
  }

  public canInteract(): boolean {
    return this.playerInRange && !this.hasInteracted;
  }

  public interact() {
    if (!this.canInteract()) return;
    
    this.hasInteracted = true;
    this.dialogueIndex = 0;
    this.events.emit('interacted');
    this.showNextLine();
  }

  public advanceDialogue() {
    if (!this.hasInteracted) return;
    
    this.dialogueIndex++;
    
    if (this.dialogueIndex >= this.config.dialogue.length) {
      this.isComplete = true;
      this.events.emit('questCompleted');
    } else {
      this.showNextLine();
    }
  }

  private showNextLine() {
    const line = this.config.dialogue[this.dialogueIndex];
    this.events.emit('dialogueAdvanced');
  }

  public getDialogueLine(): { text: string; speaker: string; portrait?: string } | null {
    if (this.dialogueIndex >= this.config.dialogue.length) return null;
    return this.config.dialogue[this.dialogueIndex];
  }

  public isDialogueComplete(): boolean {
    return this.dialogueIndex >= this.config.dialogue.length;
  }

  public resetInteraction() {
    this.hasInteracted = false;
    this.isComplete = false;
  }

  public setRequiredUnlock(unlockId: string) {
    this.requiredUnlock = unlockId;
  }

  public canBeInteractedWith(unlocks: Set<string>): boolean {
    if (!this.requiredUnlock) return true;
    return unlocks.has(this.requiredUnlock);
  }
}