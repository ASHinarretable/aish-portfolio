import { PLAYER_TEXTURE } from './BootScene.js'
import Phaser from 'phaser'
import { ZONES } from '../../data/zones.js'
import { useGameStore } from '../../state/useGameStore.js'
import { onGameEvent } from '../bridge/gameEvents.js'
import { playFootstep, playZoneEnter } from '../audio/sfx.js'
import { XP } from '../../data/achievements.js'

const WORLD_WIDTH = 960
const WORLD_HEIGHT = 720
const PLAYER_SPEED = 90
const INTERACT_RADIUS = 44
const FOOTSTEP_INTERVAL_MS = 260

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
    // Texture is 20x28 grid baked at 2.5x scale (50x70 px); collide with
    // the feet region only so the head can overlap building bottoms.
    this.player.setScale(PLAYER_TEXTURE.scale).setSize(78, 36).setOffset(36, 212)
    this.player.setDepth(this.player.y)
    this.facing = 'down'

    this.physics.add.collider(this.player, this.buildings)

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1)

    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys('W,A,S,D')
    this.interactKey = this.input.keyboard.addKey('E')

    this.nearbyZone = null
    this.lastFootstepAt = 0

    const offTouchMove = onGameEvent('touch-move', (dir) => { this.touchDirection = dir })
    const offTouchStop = onGameEvent('touch-stop', () => { this.touchDirection = null })
    const offTouchInteract = onGameEvent('touch-interact', () => this.tryInteract())
    this.events.once('shutdown', () => {
      offTouchMove()
      offTouchStop()
      offTouchInteract()
    })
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
    const store = useGameStore.getState()

    // A content modal is open — freeze the world so the character
    // doesn't wander off behind it.
    if (store.activeZoneId) {
      this.player.setVelocity(0, 0)
      return
    }

    const speed = PLAYER_SPEED
    let vx = 0
    let vy = 0

    if (this.cursors.left.isDown || this.wasd.A.isDown || this.touchDirection === 'left') vx = -speed
    else if (this.cursors.right.isDown || this.wasd.D.isDown || this.touchDirection === 'right') vx = speed

    if (this.cursors.up.isDown || this.wasd.W.isDown || this.touchDirection === 'up') vy = -speed
    else if (this.cursors.down.isDown || this.wasd.S.isDown || this.touchDirection === 'down') vy = speed

    if (vx !== 0 && vy !== 0) {
      const norm = Math.SQRT1_2
      vx *= norm
      vy *= norm
    }

    this.player.setVelocity(vx, vy)
    this.player.setDepth(this.player.y)
    this.updateFacingAndAnim(vx, vy)
    this.updateNearbyZone(store)

    if (vx !== 0 || vy !== 0) {
      if (!this.hasRegisteredMovement) {
        this.hasRegisteredMovement = true
        store.registerMovement()
      }
      const now = this.time.now
      if (!store.isMuted && now - this.lastFootstepAt > FOOTSTEP_INTERVAL_MS) {
        this.lastFootstepAt = now
        playFootstep()
      }
    }

    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.tryInteract()
    }
  }

  updateNearbyZone(store) {
    let closest = null
    let closestDist = INTERACT_RADIUS
    ZONES.forEach((zone) => {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, zone.x, zone.y)
      if (d < closestDist) {
        closestDist = d
        closest = zone
      }
    })
    this.nearbyZone = closest
    store.setNearby(closest?.zoneId ?? null, closest?.label ?? null)
  }

  tryInteract() {
    if (!this.nearbyZone) return
    const store = useGameStore.getState()

    if (this.nearbyZone.zoneId === 'easter-egg') {
      if (!store.isMuted) playZoneEnter()
      if (!store.unlockedAchievements.includes('easter_egg_found')) {
        store.gainXp(XP.EASTER_EGG)
        store.unlockAchievement('easter_egg_found')
      }
      return
    }

    if (!store.isMuted) playZoneEnter()
    store.enterZone(this.nearbyZone.zoneId, this.nearbyZone.itemId ?? null)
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
