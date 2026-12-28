import Phaser from 'phaser'
import { registerFrameTexture } from '../pixelart/frameToTexture.js'
import { drawAvatar, loadAvatar } from '../../avatar/rig.js'
import {
  BUILDING_LEGEND,
  buildHouseFrame,
  buildOfficeFrame,
  buildKioskFrame,
  buildTowerFrame,
  buildBeaconFrame,
  buildMonumentFrame,
  buildEasterEggFrame,
} from '../pixelart/buildingFrames.js'
import { TILE_LEGEND, buildPlainTileFrame, buildTraceTileFrame } from '../pixelart/tileFrames.js'

// The player is the shared avatar, drawn large and shown at about a quarter so
// she stays sharp when the camera scales up.
export const PLAYER_TEXTURE = { w: 150, h: 252, scale: 1 / 4.2 }
const PLAYER_POSES = {
  idleDown: {},
  walkDown0: { legL: 1, bob: -14, upL: 8, foL: 8, upR: 8, foR: 8 },
  walkDown1: { legR: 1, bob: -14, upL: -8, foL: -8, upR: -8, foR: -8 },
  idleUp: { back: true },
  walkUp0: { back: true, legL: 1, bob: -14, upL: 8, upR: 8 },
  walkUp1: { back: true, legR: 1, bob: -14, upL: -8, upR: -8 },
  idleSide: { lean: 1.5 },
  walkSide0: { lean: 4, legL: 1, bob: -14, upL: 24, foL: 10, upR: 20, foR: -14 },
  walkSide1: { lean: 4, legR: 1, bob: -14, upL: -18, foL: -14, upR: -24, foR: -14 },
}

const KIOSK_SIGNS = ['A', 'T', 'G', 'A', 'T', 'G', 'A']
const KIOSK_IDS = [
  'kiosk-vane',
  'kiosk-payguard',
  'kiosk-bappa-check',
  'kiosk-jobfit',
  'kiosk-vajra',
  'kiosk-visual-alchemy',
  'kiosk-water-reminder',
]
const MONUMENT_KINDS = {
  'monument-arvr': 'arvr',
  'monument-leaf': 'leaf',
  'monument-drum': 'drum',
  'monument-dance': 'dance',
  'monument-ball': 'ball',
  'monument-gradcap': 'gradcap',
}

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  async create() {
    await loadAvatar()
    if (!this.sys?.isActive()) return // left Game Mode while loading
    this.registerPlayerTextures()
    this.registerBuildingTextures()
    this.registerTileTextures()
    this.scene.start('World')
  }

  registerPlayerTextures() {
    const { w, h } = PLAYER_TEXTURE
    const k = (h - 6) / 1062
    Object.entries(PLAYER_POSES).forEach(([name, pose]) => {
      const texture = this.textures.createCanvas(`player-${name}`, w, h)
      const ctx = texture.getContext()
      ctx.imageSmoothingQuality = 'high'
      ctx.setTransform(k, 0, 0, k, w / 2 - 231 * k, 0)
      drawAvatar(ctx, pose)
      texture.refresh()
      texture.setFilter(Phaser.Textures.FilterMode.LINEAR)
    })

    const anims = [
      ['player-walk-down', ['player-walkDown0', 'player-idleDown', 'player-walkDown1', 'player-idleDown']],
      ['player-walk-up', ['player-walkUp0', 'player-idleUp', 'player-walkUp1', 'player-idleUp']],
      ['player-walk-side', ['player-walkSide0', 'player-idleSide', 'player-walkSide1', 'player-idleSide']],
    ]
    anims.forEach(([key, frameKeys]) => {
      this.anims.create({
        key,
        frames: frameKeys.map((f) => ({ key: f })),
        frameRate: 7,
        repeat: -1,
      })
    })
  }

  registerBuildingTextures() {
    registerFrameTexture(this, 'building-house', buildHouseFrame(), BUILDING_LEGEND)
    registerFrameTexture(this, 'office-synechron', buildOfficeFrame('A'), BUILDING_LEGEND)
    registerFrameTexture(this, 'office-schneider', buildOfficeFrame('T'), BUILDING_LEGEND)
    registerFrameTexture(this, 'office-ieee', buildOfficeFrame('G'), BUILDING_LEGEND)
    registerFrameTexture(this, 'skills-tower', buildTowerFrame(), BUILDING_LEGEND)
    registerFrameTexture(this, 'contact-beacon', buildBeaconFrame(), BUILDING_LEGEND)
    registerFrameTexture(this, 'easter-egg-prop', buildEasterEggFrame(), BUILDING_LEGEND)

    KIOSK_IDS.forEach((key, i) => {
      registerFrameTexture(this, key, buildKioskFrame(KIOSK_SIGNS[i]), BUILDING_LEGEND)
    })

    Object.entries(MONUMENT_KINDS).forEach(([key, kind]) => {
      registerFrameTexture(this, key, buildMonumentFrame(kind), BUILDING_LEGEND)
    })
  }

  registerTileTextures() {
    registerFrameTexture(this, 'tile-plain', buildPlainTileFrame(), TILE_LEGEND)
    registerFrameTexture(this, 'tile-trace', buildTraceTileFrame(), TILE_LEGEND)
  }
}
