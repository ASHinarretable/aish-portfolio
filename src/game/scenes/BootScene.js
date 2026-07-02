import Phaser from 'phaser'

// Registers all pixel-art textures once at boot. For now (base-world
// milestone) this is just a placeholder square for the player — real
// hand-authored pixel sprites replace this in the pixel-art pass.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  create() {
    const g = this.add.graphics()
    g.fillStyle(0xb8ff57, 1)
    g.fillRect(0, 0, 16, 16)
    g.generateTexture('player-placeholder', 16, 16)
    g.destroy()

    this.scene.start('World')
  }
}
