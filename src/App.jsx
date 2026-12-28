import { lazy, Suspense, useCallback, useState } from 'react'
import { ReactLenis } from 'lenis/react'
import { useGameStore } from './state/useGameStore.js'
import ClassicMode from './ui/ClassicMode.jsx'
import './styles/classic.css'
import './styles/paper.css'
import './styles/game-ui.css'

// The game is large, so it only loads for visitors who press Play.
const StoryIntro = lazy(() => import('./ui/StoryIntro.jsx'))
const City = lazy(() => import('./city/City.jsx'))

export default function App() {
  const mode = useGameStore((s) => s.mode)
  const setMode = useGameStore((s) => s.setMode)
  const hasChosenMode = useGameStore((s) => s.hasChosenMode)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  // Play runs the story intro, then the city.
  const [introDone, setIntroDone] = useState(false)
  const endIntro = useCallback(() => setIntroDone(true), [])
  const leaveGame = useCallback(() => { setIntroDone(false); setMode('classic') }, [setMode])

  if (mode === 'game') {
    return (
      <Suspense fallback={<div style={{ height: '100vh', background: '#2a1a4a' }} />}>
        {introDone ? <City onExit={leaveGame} /> : <StoryIntro onDone={endIntro} />}
      </Suspense>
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
