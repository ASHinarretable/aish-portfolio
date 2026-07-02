import { skills } from '../../data/content.js'
import { useGameStore } from '../../state/useGameStore.js'

export default function SkillsContent() {
  const viewCert = useGameStore((s) => s.viewCert)

  return (
    <div className="skills-layout">
      <div>
        {skills.groups.map((group) => (
          <div className="skills-group" key={group.title}>
            <div className="skills-group-title">{group.title}</div>
            <div className="skill-tags">
              {group.tags.map((t) => (
                <span className="skill-tag" key={t}>{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div>
        <div className="skills-group-title" style={{ marginBottom: '1.25rem' }}>
          Certifications
        </div>
        <div className="certs-grid">
          {skills.certs.map((cert) => (
            <div
              className={`cert-card${cert.featured ? ' featured' : ''}${cert.wide ? ' wide' : ''}`}
              key={cert.id}
            >
              <div className="cert-name">{cert.name}</div>
              <div className="cert-org">{cert.org}</div>
              <a
                href={cert.url}
                target="_blank"
                rel="noreferrer"
                className="cert-badge"
                onClick={() => viewCert(cert.id)}
              >
                View Badge ↗
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
