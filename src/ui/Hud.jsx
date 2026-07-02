import { useState } from 'react'
import { useGameStore } from '../state/useGameStore.js'
import { LEVELS, levelForXp } from '../data/achievements.js'
import AchievementsPanel from './AchievementsPanel.jsx'

export default function Hud() {
  const xp = useGameStore((s) => s.xp)
  const isMuted = useGameStore((s) => s.isMuted)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const [panelOpen, setPanelOpen] = useState(false)

  const level = levelForXp(xp)
  const next = LEVELS.find((l) => l.level === level.level + 1)
  const progress = next ? Math.min(1, (xp - level.minXp) / (next.minXp - level.minXp)) : 1

  return (
    <>
      <div className="hud">
        <div className="hud-level">
          <span className="hud-level-num">Lv.{level.level}</span>
          <span className="hud-level-title">{level.title}</span>
        </div>
        <div className="hud-xp-bar-wrap" aria-label={`${xp} XP`}>
          <div className="hud-xp-bar" style={{ width: `${progress * 100}%` }} />
        </div>
        <button className="hud-btn" onClick={() => setPanelOpen(true)} aria-label="View achievements">🏆</button>
        <button className="hud-btn" onClick={toggleMute} aria-label={isMuted ? 'Unmute' : 'Mute'}>
          {isMuted ? '🔇' : '🔊'}
        </button>
      </div>
      {panelOpen && <AchievementsPanel onClose={() => setPanelOpen(false)} />}
    </>
  )
}
