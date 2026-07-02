import { projects } from '../data/content.js'

export default function ProjectDetail({ itemId }) {
  const p = projects.find((proj) => proj.id === itemId)
  if (!p) return null

  return (
    <div className="project-card" style={{ position: 'static' }}>
      <div className="project-num">{p.num}</div>
      <div className="project-metric" aria-hidden="true">{p.metric}</div>
      <div className="project-name">{p.name}</div>
      <p className="project-desc">{p.desc}</p>
      <div className="project-tags">
        {p.tags.map((t) => (
          <span className="project-tag" key={t}>{t}</span>
        ))}
      </div>
      <a href={p.link} target="_blank" rel="noreferrer" className="project-link">
        GitHub →
      </a>
    </div>
  )
}
