import { useGameStore } from '../state/useGameStore.js'

export default function InteractPrompt() {
  const nearbyLabel = useGameStore((s) => s.nearbyLabel)
  const activeZoneId = useGameStore((s) => s.activeZoneId)

  if (!nearbyLabel || activeZoneId) return null

  return (
    <div className="interact-prompt">
      <kbd>E</kbd>
      View {nearbyLabel}
    </div>
  )
}
