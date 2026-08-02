import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { createGameConfig } from './config.js'

export default function PhaserGame() {
  const containerRef = useRef(null)
  const gameRef = useRef(null)

  useEffect(() => {
    if (gameRef.current) return
    gameRef.current = new Phaser.Game(createGameConfig(containerRef.current))

    return () => {
      gameRef.current?.destroy(true)
      gameRef.current = null
    }
  }, [])

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        // The game world is always dark with neon accents, independent of
        // the site's light/dark theme — pin the letterbox color to match.
        background: '#000000',
      }}
    />
  )
}
