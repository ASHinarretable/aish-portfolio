import { emitGameEvent } from '../bridge/gameEvents.js'

function useDirectionHandlers(direction) {
  return {
    onPointerDown: (e) => {
      e.preventDefault()
      emitGameEvent('touch-move', direction)
    },
    onPointerUp: () => emitGameEvent('touch-stop'),
    onPointerLeave: () => emitGameEvent('touch-stop'),
  }
}

// DOM overlay (not Phaser game objects) so it's simple to style/position
// and works identically regardless of canvas scale. Hidden above the
// 768px breakpoint via CSS — see .touch-controls in game-ui.css.
export default function TouchControls() {
  const up = useDirectionHandlers('up')
  const down = useDirectionHandlers('down')
  const left = useDirectionHandlers('left')
  const right = useDirectionHandlers('right')

  return (
    <div className="touch-controls">
      <div className="touch-dpad">
        <button className="touch-btn dpad-up" aria-label="Move up" {...up}>▲</button>
        <button className="touch-btn dpad-left" aria-label="Move left" {...left}>◀</button>
        <button className="touch-btn dpad-right" aria-label="Move right" {...right}>▶</button>
        <button className="touch-btn dpad-down" aria-label="Move down" {...down}>▼</button>
      </div>
      <button
        className="touch-btn touch-interact"
        aria-label="Interact"
        onClick={() => emitGameEvent('touch-interact')}
      >
        E
      </button>
    </div>
  )
}
