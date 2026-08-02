import Phaser from 'phaser'
import BootScene from './scenes/BootScene.js'
import WorldScene from './scenes/WorldScene.js'

// Fixed low internal design resolution so hand-authored pixel art stays
// crisp when scaled up to fill any viewport (see render.pixelArt below).
export const DESIGN_WIDTH = 480
export const DESIGN_HEIGHT = 320

export function createGameConfig(parent) {
  return {
    type: Phaser.AUTO,
    parent,
    width: DESIGN_WIDTH,
    height: DESIGN_HEIGHT,
    backgroundColor: '#0a0e27',
    pixelArt: true,
    antialias: false,
    render: {
      preserveDrawingBuffer: true,
    },
    scale: {
      mode: Phaser.Scale.FILL,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // Chrome throttles/suspends requestAnimationFrame in unfocused or
    // backgrounded tabs; forcing setTimeout-based timing keeps the loop
    // ticking regardless of tab focus (mainly matters for automated
    // preview/testing tabs that never receive real OS focus).
    fps: {
      forceSetTimeOut: true,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 0 },
        debug: false,
      },
    },
    scene: [BootScene, WorldScene],
  }
}
