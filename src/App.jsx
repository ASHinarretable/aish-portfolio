import { useState } from 'react'
import ClassicMode from './ui/ClassicMode.jsx'
import './styles/classic.css'

export default function App() {
  const [showBanner, setShowBanner] = useState(true)

  return (
    <ClassicMode
      showBanner={showBanner}
      onDismissBanner={() => setShowBanner(false)}
      onPlayGame={() => alert('Game Mode lands in a later milestone!')}
    />
  )
}
