import * as Phaser from 'phaser';

/** First scene. Nothing to download — it simply hands over to PreloadScene, which draws the art. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#2b3442');
    this.scene.start('PreloadScene');
  }
}
