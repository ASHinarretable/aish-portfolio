import { useEffect } from 'react'
import { useGameStore } from '../state/useGameStore.js'
import { ACHIEVEMENT_MAP } from '../data/achievements.js'
import { playAchievement } from '../game/audio/sfx.js'

export default function AchievementToast() {
  const toastId = useGameStore((s) => s.toastQueue[0])
  const isMuted = useGameStore((s) => s.isMuted)
  const dismissToast = useGameStore((s) => s.dismissToast)

  useEffect(() => {
    if (!toastId) return
    if (!isMuted) playAchievement()
    const t = setTimeout(dismissToast, 3000)
    return () => clearTimeout(t)
  }, [toastId, dismissToast])

  if (!toastId) return null
  const achievement = ACHIEVEMENT_MAP[toastId]
  if (!achievement) return null

  return (
    <div className="achievement-toast" role="status">
      <div className="achievement-toast-label">Achievement Unlocked</div>
      <div className="achievement-toast-title">{achievement.label}</div>
    </div>
  )
}
