import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { projectGroups, projects } from '../../data/content.js'
import { assetUrl } from '../../utils/assetUrl.js'
import { useValidImages } from '../../hooks/useValidImages.js'
import Slider from '../Slider.jsx'

function ShotPlaceholder({ candidates }) {
  return (
    <div className="project-shot-placeholder">
      <span aria-hidden="true">🖼️</span>
      <span>Add {candidates.join(', ')} to public/assets/</span>
    </div>
  )
}

function ProjectLinks({ p }) {
  const links = [...(p.link ? [{ url: p.link, label: p.linkLabel ?? 'GitHub' }] : []), ...(p.demo ? [p.demo] : [])]
  if (!links.length) return null
  return (
    <div className="project-links">
      {links.map((l) => (
        <a
          key={l.url}
          href={l.url}
          target="_blank"
          rel="noreferrer"
          className="project-link"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {l.label} →
        </a>
      ))}
    </div>
  )
}

function ProjectStatus({ status }) {
  return status ? <span className="project-status">{status}</span> : null
}

// Embeds YouTube once an ID is set in content.js; plays the local clip until then.
function ProjectVideo({ p }) {
  const { youtubeId, file, note } = p.video ?? {}
  if (!youtubeId && !file) return null
  return (
    <>
      <div className="project-modal-shot">
        {youtubeId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
            title={`${p.name} demo video`}
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <video
            src={assetUrl(file)}
            poster={p.screenshots?.[0] && assetUrl(p.screenshots[0])}
            controls
            playsInline
            preload="none"
            aria-label={`${p.name} demo video`}
          />
        )}
      </div>
      {note && <p className="project-video-note">{note}</p>}
    </>
  )
}

function ProjectCard({ p, onOpen }) {
  const candidates = (p.screenshots ?? []).map(assetUrl)
  const valid = useValidImages(candidates)
  const first = valid?.[0]

  return (
    <div className="project-card" onClick={() => onOpen(p.id)} role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpen(p.id) }}
    >
      <div className="project-shot">
        {first ? (
          <img src={first} alt={`${p.name} screenshot`} />
        ) : (
          valid && <ShotPlaceholder candidates={p.screenshots ?? []} />
        )}
      </div>
      <div className="project-num">{p.num}</div>
      <div className="project-metric" aria-hidden="true">{p.metric}</div>
      <div className="project-name">{p.name}</div>
      <p className="project-desc">{p.desc}</p>
      <div className="project-tags">
        {p.tags.map((t) => (
          <span className="project-tag" key={t}>{t}</span>
        ))}
      </div>
      <ProjectLinks p={p} />
    </div>
  )
}

export function ProjectModal({ p, onClose }) {
  const [maximized, setMaximized] = useState(false)
  const candidates = (p.screenshots ?? []).map(assetUrl)
  const valid = useValidImages(candidates)

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // Portalled out of the section: its GSAP reveal leaves a transform behind,
  // which would make position: fixed resolve against the section, not the screen.
  return createPortal(
    <div className="project-modal-backdrop" onClick={onClose} data-lenis-prevent>
      <div
        className={`project-modal${maximized ? ' maximized' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={p.name}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="project-modal-bar">
          <span className="project-modal-title">{p.name}</span>
          <div className="project-modal-actions">
            <button onClick={() => setMaximized((m) => !m)} aria-label={maximized ? 'Restore' : 'Maximize'}>
              {maximized ? '⧉' : '⛶'}
            </button>
            <button onClick={onClose} aria-label="Close">✕</button>
          </div>
        </div>
        <div className="project-modal-body">
          <ProjectVideo p={p} />
          <div className="project-modal-shot">
            {valid?.length > 0 ? (
              <Slider images={valid} altPrefix={p.name} />
            ) : (
              valid && <ShotPlaceholder candidates={p.screenshots ?? []} />
            )}
          </div>
          <div className="project-num">{p.num}</div>
          <ProjectStatus status={p.status} />
          <p className="project-desc">{p.desc}</p>
          <div className="project-tags">
            {p.tags.map((t) => (
              <span className="project-tag" key={t}>{t}</span>
            ))}
          </div>
          <ProjectLinks p={p} />
        </div>
      </div>
    </div>,
    document.querySelector('.classic') ?? document.body
  )
}

export default function ProjectsContent() {
  const [openId, setOpenId] = useState(null)
  const active = projects.find((p) => p.id === openId)

  return (
    <>
      {projectGroups.map((g) => {
        const items = projects.filter((p) => p.group === g.id)
        if (!items.length) return null
        return (
          <div className="project-group" key={g.id}>
            <h3 className="project-group-title">{g.title}</h3>
            <div className={`projects-grid${items.length === 1 ? ' single' : ''}`}>
              {items.map((p) => (
                <ProjectCard key={p.id} p={p} onOpen={setOpenId} />
              ))}
            </div>
          </div>
        )
      })}
      {active && <ProjectModal p={active} onClose={() => setOpenId(null)} />}
    </>
  )
}
