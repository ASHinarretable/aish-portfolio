import Phaser from 'phaser'
import { ZONES } from '../../data/zones.js'

const WORLD_WIDTH = 960
const WORLD_HEIGHT = 720
const PLAYER_SPEED = 90

export default class WorldScene extends Phaser.Scene {
  constructor() {
    super('World')
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

    this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 'tile-plain').setDepth(-10)
    this.scatterTraceAccents()

    this.buildings = this.physics.add.staticGroup()
    ZONES.forEach((zone) => {
      const building = this.buildings.create(zone.x, zone.y, zone.texture)
      building.setDepth(zone.y)
      building.zoneData = zone
    })

    this.player = this.physics.add.sprite(480, 440, 'player-idleDown')
    this.player.setCollideWorldBounds(true)
    this.player.setSize(12, 8).setOffset(2, 14)
    this.player.setDepth(this.player.y)
    this.facing = 'down'

    this.physics.add.collider(this.player, this.buildings)

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1)

    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys('W,A,S,D')
  }

  scatterTraceAccents() {
    const cols = Math.floor(WORLD_WIDTH / 16)
    const rows = Math.floor(WORLD_HEIGHT / 16)
    for (let i = 0; i < 40; i++) {
      const cx = Phaser.Math.Between(0, cols - 1) * 16 + 8
      const cy = Phaser.Math.Between(0, rows - 1) * 16 + 8
      this.add.image(cx, cy, 'tile-trace').setDepth(-9)
    }
  }

  update() {
    const speed = PLAYER_SPEED
    let vx = 0
    let vy = 0

    if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -speed
    else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = speed

    if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -speed
    else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = speed

    if (vx !== 0 && vy !== 0) {
      const norm = Math.SQRT1_2
      vx *= norm
      vy *= norm
    }

    this.player.setVelocity(vx, vy)
    this.player.setDepth(this.player.y)
    this.updateFacingAndAnim(vx, vy)
  }

  updateFacingAndAnim(vx, vy) {
    const moving = vx !== 0 || vy !== 0

    if (vx !== 0) {
      this.facing = vx < 0 ? 'left' : 'right'
    } else if (vy < 0) {
      this.facing = 'up'
    } else if (vy > 0) {
      this.facing = 'down'
    }

    if (!moving) {
      this.player.anims.stop()
      const idleFrame = { down: 'player-idleDown', up: 'player-idleUp', left: 'player-idleSide', right: 'player-idleSide' }[this.facing]
      this.player.setTexture(idleFrame)
      this.player.setFlipX(this.facing === 'left')
      return
    }

    this.player.setFlipX(this.facing === 'left')
    const animKey = { down: 'player-walk-down', up: 'player-walk-up', left: 'player-walk-side', right: 'player-walk-side' }[this.facing]
    if (this.player.anims.currentAnim?.key !== animKey) {
      this.player.play(animKey)
    }
  }
}
