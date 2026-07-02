import { useEffect, useRef } from 'react'
import { useGameStore } from '../state/useGameStore.js'
import { sectionMeta } from '../data/content.js'
import AboutContent from './sections/AboutContent.jsx'
import ExperienceContent from './sections/ExperienceContent.jsx'
import ProjectsContent from './sections/ProjectsContent.jsx'
import SkillsContent from './sections/SkillsContent.jsx'
import BeyondContent from './sections/BeyondContent.jsx'
import ContactContent from './sections/ContactContent.jsx'
import ProjectDetail from './ProjectDetail.jsx'
import BeyondDetail from './BeyondDetail.jsx'

function ZoneBody({ zoneId, itemId }) {
  switch (zoneId) {
    case 'about':
      return <AboutContent />
    case 'experience':
      return <ExperienceContent />
    case 'projects':
      return itemId ? <ProjectDetail itemId={itemId} /> : <ProjectsContent />
    case 'skills':
      return <SkillsContent />
    case 'beyond':
      return itemId ? <BeyondDetail itemId={itemId} /> : <BeyondContent />
    case 'contact':
      return <ContactContent />
    default:
      return null
  }
}

export default function ZoneModal() {
  const activeZoneId = useGameStore((s) => s.activeZoneId)
  const activeItemId = useGameStore((s) => s.activeItemId)
  const exitZone = useGameStore((s) => s.exitZone)
  const closeBtnRef = useRef(null)

  useEffect(() => {
    if (!activeZoneId) return
    closeBtnRef.current?.focus()
    function onKeyDown(e) {
      if (e.key === 'Escape') exitZone()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeZoneId, exitZone])

  if (!activeZoneId) return null

  const title = sectionMeta[activeZoneId]?.eyebrow ?? activeZoneId

  return (
    <div className="zone-modal-backdrop" onClick={exitZone}>
      <div
        className="zone-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeBtnRef} className="zone-modal-close" onClick={exitZone} aria-label="Close">
          ✕
        </button>
        <div className="zone-modal-title">{title}</div>
        <ZoneBody zoneId={activeZoneId} itemId={activeItemId} />
      </div>
    </div>
  )
}
