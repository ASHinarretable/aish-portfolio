import { useEffect, useRef, useState } from 'react'
import { projectGroups, projects, sectionMeta } from '../data/content.js'
import { assetUrl } from '../utils/assetUrl.js'
import ProjectsContent, { ProjectModal } from './sections/ProjectsContent.jsx'

const TECH = ['LLMs', 'RAG', 'MCP', 'LangGraph', 'Python', 'FastAPI', 'Kafka', 'React', 'PostgreSQL', 'Docker', 'OpenCV', 'Airflow']
const { min, max } = Math
const RATIO = 900 / 640
const byGroup = projectGroups.map((g) => ({ ...g, items: projects.filter((p) => p.group === g.id) })).filter((g) => g.items.length)

// Final resting place of every card, in px inside the pinned stage. The 3D
// cards fly to these rectangles and the real buttons sit exactly on top.
function computeLayout(w, h) {
  const rects = {}
  const labels = {}
  const place = (p, x, y, cw) => { rects[p.id] = { x, y, w: cw, h: cw / RATIO } }
  const [current, open, previous] = byGroup

  if (w >= 900) {
    const gutter = min(64, w * 0.05)
    const gap = 20
    const between = 44
    const top = max(278, h * 0.33)
    const free = w - gutter * 2 - between * 2 - gap
    const u = min(free / 4.5, ((h - top - 40 - gap) / 2) * RATIO)
    const x0 = (w - (u * 4.5 + between * 2 + gap)) / 2
    const x1 = x0 + u * 1.5 + between
    const x2 = x1 + u + between
    labels[current.id] = { x: x0, y: top - 34 }
    labels[open.id] = { x: x1, y: top - 34 }
    labels[previous.id] = { x: x2, y: top - 34 }
    place(current.items[0], x0, top, u * 1.5)
    open.items.forEach((p, i) => place(p, x1, top + i * (u / RATIO + gap), u))
    previous.items.forEach((p, i) => place(p, x2 + (i % 2) * (u + gap), top + Math.floor(i / 2) * (u / RATIO + gap), u))
    return { rects, labels, corner: { x: w - gutter - 80, y: top - 50, w: 104 }, blurb: { x: x0, y: top + (u * 1.5) / RATIO + 14, w: u * 1.5 } }
  }

  const gap = 12
  const labelH = 26
  const top = 172
  const u = min((w - 40 - gap) / 2, ((h - top - 72 - labelH * 3 - gap * 4) / 4.3) * RATIO)
  const x0 = (w - u * 2 - gap) / 2
  let y = top
  labels[current.id] = { x: x0, y }
  place(current.items[0], x0, y + labelH, u * 1.3)
  y += labelH + (u * 1.3) / RATIO + gap
  for (const g of [open, previous]) {
    labels[g.id] = { x: x0, y }
    y += labelH
    g.items.forEach((p, i) => place(p, x0 + (i % 2) * (u + gap), y + Math.floor(i / 2) * (u / RATIO + gap), u))
    y += Math.ceil(g.items.length / 2) * (u / RATIO + gap)
  }
  return { rects, labels, corner: { x: w - 58, y: top + labelH + 92, w: 74 }, blurb: null }
}

export default function ProjectsStage() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [flat, setFlat] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [layout, setLayout] = useState(null)
  const [settled, setSettled] = useState(false)
  const [openId, setOpenId] = useState(null)

  useEffect(() => {
    if (flat) return
    const canvas = canvasRef.current
    let raf = 0
    let dead = false
    let visible = false
    let scene

    // Measured live every frame: the sections above change height as their
    // images arrive, which would leave precomputed scroll positions stale.
    function readProgress() {
      const r = sectionRef.current.getBoundingClientRect()
      return min(1, max(0, -r.top / (r.height - canvas.clientHeight)))
    }

    function fit() {
      const { clientWidth: w, clientHeight: h } = canvas
      if (!w || !h) return
      const next = computeLayout(w, h)
      setLayout(next)
      scene?.resize(w, h, next)
    }
    function loop(now) {
      const p = readProgress()
      scene.setProgress(p)
      setSettled(p > 0.86) // React skips the update when the value is unchanged
      scene.render(now)
      raf = requestAnimationFrame(loop)
    }
    const ro = new ResizeObserver(fit)
    ro.observe(canvas)

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      if (visible && scene) raf = requestAnimationFrame(loop)
    })
    io.observe(sectionRef.current)

    // three.js is only fetched once the page itself is up.
    const cards = projects.map((p) => ({ id: p.id, name: p.name, status: p.status, image: p.screenshots?.[0] && assetUrl(p.screenshots[0]) }))
    import('../three/projectScene.js')
      .then(({ createProjectScene }) => createProjectScene(canvas, { projects: cards, tech: TECH }))
      .then((s) => {
        if (dead) return s.dispose()
        scene = s
        sceneRef.current = s
        fit()
        if (visible) raf = requestAnimationFrame(loop)
      })
      .catch(() => !dead && setFlat(true)) // no WebGL: fall back to the plain list

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      scene?.dispose()
      sceneRef.current = null
    }
  }, [flat])

  const title = <>{sectionMeta.projects.title[0]}<br />{sectionMeta.projects.title[1]}</>
  const active = projects.find((p) => p.id === openId)

  if (flat) {
    return (
      <section id="projects" className="classic-section sheet sheet-projects">
        <div className="sheet-head">
          <div className="sheet-heading">
            <div className="section-eyebrow">{sectionMeta.projects.eyebrow}</div>
            <h2 className="section-title">{title}</h2>
          </div>
        </div>
        <div className="leaf"><ProjectsContent /></div>
      </section>
    )
  }

  const at = (r) => ({ left: r.x, top: r.y, width: r.w, height: r.h })
  return (
    <section id="projects" className="sheet sheet-projects stage" ref={sectionRef}>
      <div className={`stage-pin${settled ? ' settled' : ''}`}>
        <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />
        <div className="stage-head">
          <div className="section-eyebrow">{sectionMeta.projects.eyebrow}</div>
          <h2 className="section-title">{title}</h2>
        </div>
        {layout && byGroup.map((g) => (
          <div key={g.id}>
            <h3 className="stage-label" style={{ left: layout.labels[g.id].x, top: layout.labels[g.id].y }}>{g.title}</h3>
            {g.items.map((p) => (
              <button
                key={p.id}
                className="stage-card"
                style={at(layout.rects[p.id])}
                aria-label={`Open ${p.name}`}
                onClick={() => setOpenId(p.id)}
                onPointerEnter={() => sceneRef.current?.setHover(p.id)}
                onPointerLeave={() => sceneRef.current?.setHover(null)}
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  sceneRef.current?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
                }}
                onFocus={() => sceneRef.current?.setHover(p.id)}
                onBlur={() => sceneRef.current?.setHover(null)}
              />
            ))}
          </div>
        ))}
        {layout?.blurb && (
          <p className="stage-blurb" style={{ left: layout.blurb.x, top: layout.blurb.y, width: layout.blurb.w }}>{byGroup[0].items[0].desc}</p>
        )}
      </div>
      {active && <ProjectModal p={active} onClose={() => setOpenId(null)} />}
    </section>
  )
}
