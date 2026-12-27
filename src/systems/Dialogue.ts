import { Scene } from 'phaser';

export class DialogueSystem {
  private dialogueBox: Phaser.GameObjects.Image;
  private nameLabel: Phaser.GameObjects.Text;
  private textLabel: Phaser.GameObjects.Text;
  private portrait: Phaser.GameObjects.Image;
  private isVisible: boolean = false;
  private onAdvanceCallback: (() => void) | null = null;

  constructor(private scene: Scene) {}

  public create() {
    // Create dialogue UI elements
    this.dialogueBox = scene.add.image(600, 550, 'dialogue_box');
    this.dialogueBox.setVisible(false);
    this.dialogueBox.setDepth(1000);

    this.nameLabel = scene.add.text(400, 470, '', {
      font: '16px Arial',
      fill: '#ffffff',
      backgroundColor: 'rgba(0,0,0,0.5)',
      padding: { left: 10, right: 10 }
    });
    this.nameLabel.setVisible(false);
    this.nameLabel.setDepth(1001);

    this.textLabel = scene.add.text(400, 520, '', {
      font: '14px Arial',
      fill: '#ffffff',
      wordWrap: { width: 560 },
      lineSpacing: 4
    });
    this.textLabel.setVisible(false);
    this.textLabel.setDepth(1001);

    this.portrait = scene.add.image(370, 490, 'ghost_portrait');
    this.portrait.setVisible(false);
    this.portrait.setDepth(1001);
  }

  public showDialogue(speaker: string, text: string, portraitKey?: string) {
    this.dialogueBox.setVisible(true);
    this.nameLabel.setText(speaker);
    this.nameLabel.setVisible(true);
    this.textLabel.setText(text);
    this.textLabel.setVisible(true);
    
    if (portraitKey) {
      this.portrait.setTexture(portraitKey);
      this.portrait.setVisible(true);
    } else {
      this.portrait.setVisible(false);
    }

    this.isVisible = true;
  }

  public hideDialogue() {
    this.dialogueBox.setVisible(false);
    this.nameLabel.setVisible(false);
    this.textLabel.setVisible(false);
    this.portrait.setVisible(false);
    this.isVisible = false;
  }

  public isDialogueVisible(): boolean {
    return this.isVisible;
  }

  public advance(onAdvance?: () => void) {
    if (!this.isVisible) return false;
    
    onAdvance?.();
    return true;
  }

  public updateText(text: string) {
    this.textLabel.setText(text);
  }

  public updateSpeaker(speaker: string) {
    this.nameLabel.setText(speaker);
  }
}