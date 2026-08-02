import { lazy, Suspense, useState } from 'react'
import { ReactLenis } from 'lenis/react'
import { useGameStore } from './state/useGameStore.js'
import ClassicMode from './ui/ClassicMode.jsx'
import ZoneModal from './ui/ZoneModal.jsx'
import InteractPrompt from './ui/InteractPrompt.jsx'
import Hud from './ui/Hud.jsx'
import AchievementToast from './ui/AchievementToast.jsx'
import TouchControls from './game/input/TouchControls.jsx'
import './styles/classic.css'
import './styles/game-ui.css'

// Phaser is a large dependency (~390kB gzipped) — lazy-load it so
// Classic Mode (the default landing experience) stays fast, and Game
// Mode only costs anything for visitors who actually opt into it.
const PhaserGame = lazy(() => import('./game/PhaserGame.jsx'))

export default function App() {
  const mode = useGameStore((s) => s.mode)
  const setMode = useGameStore((s) => s.setMode)
  const hasChosenMode = useGameStore((s) => s.hasChosenMode)
  const [bannerDismissed, setBannerDismissed] = useState(false)

  if (mode === 'game') {
    return (
      <div style={{ position: 'relative' }}>
        <Suspense
          fallback={
            <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
              Loading the world…
            </div>
          }
        >
          <PhaserGame />
        </Suspense>
        <InteractPrompt />
        <ZoneModal />
        <Hud />
        <AchievementToast />
        <TouchControls />
        <div className="keyboard-hint">WASD / Arrows to move · E to interact</div>
        <button
          onClick={() => setMode('classic')}
          style={{
            position: 'fixed', top: '0.75rem', left: '0.75rem', zIndex: 210,
            background: 'var(--surface2)', color: 'var(--accent)',
            border: '1px solid var(--border)', borderRadius: '2px',
            padding: '0.4rem 0.8rem', fontFamily: 'var(--font-mono)',
            fontSize: '0.65rem', letterSpacing: '0.05em', textTransform: 'uppercase',
          }}
        >
          ← Classic Mode
        </button>
      </div>
    )
  }

  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.2, smoothWheel: true, anchors: true }}>
      <ClassicMode
        showBanner={!hasChosenMode && !bannerDismissed}
        onDismissBanner={() => setBannerDismissed(true)}
        onPlayGame={() => setMode('game')}
      />
    </ReactLenis>
  )
}
