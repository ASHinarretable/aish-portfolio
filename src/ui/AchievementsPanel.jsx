import { useGameStore } from '../state/useGameStore.js'
import { ACHIEVEMENTS } from '../data/achievements.js'

export default function AchievementsPanel({ onClose }) {
  const unlocked = useGameStore((s) => s.unlockedAchievements)

  return (
    <div className="zone-modal-backdrop" onClick={onClose}>
      <div className="zone-modal" role="dialog" aria-modal="true" aria-label="Achievements" onClick={(e) => e.stopPropagation()}>
        <button className="zone-modal-close" onClick={onClose} aria-label="Close">✕</button>
        <div className="zone-modal-title">Achievements ({unlocked.length}/{ACHIEVEMENTS.length})</div>
        <ul className="achievements-list">
          {ACHIEVEMENTS.map((a) => {
            const isUnlocked = unlocked.includes(a.id)
            return (
              <li key={a.id} className={`achievement-row${isUnlocked ? ' unlocked' : ''}`}>
                <span className="achievement-icon" aria-hidden="true">{isUnlocked ? '★' : '☆'}</span>
                <span>
                  <span className="achievement-name">{a.label}</span>
                  <span className="achievement-desc">{a.desc}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
