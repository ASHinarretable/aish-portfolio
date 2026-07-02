import { projects } from '../../data/content.js'

export default function ProjectsContent() {
  return (
    <div className="projects-grid">
      {projects.map((p) => (
        <div className="project-card" key={p.id}>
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
      ))}
    </div>
  )
}
