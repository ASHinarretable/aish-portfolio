import Phaser from 'phaser'
import { registerFrameTexture } from '../pixelart/frameToTexture.js'
import { PLAYER_LEGEND, buildPlayerFrames } from '../pixelart/playerFrames.js'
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

const PLAYER_SCALE = 2.5

const KIOSK_SIGNS = ['A', 'T', 'G', 'A', 'T', 'G']
const KIOSK_IDS = [
  'kiosk-visual-alchemy',
  'kiosk-water-reminder',
  'kiosk-image-extractor',
  'kiosk-resume-analyzer',
  'kiosk-multi-bank',
  'kiosk-denigen',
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

  create() {
    this.registerPlayerTextures()
    this.registerBuildingTextures()
    this.registerTileTextures()
    this.scene.start('World')
  }

  registerPlayerTextures() {
    const frames = buildPlayerFrames()
    Object.entries(frames).forEach(([name, rows]) => {
      registerFrameTexture(this, `player-${name}`, rows, PLAYER_LEGEND, PLAYER_SCALE)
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
