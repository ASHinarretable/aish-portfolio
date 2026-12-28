import { experience } from '../../data/content.js'

function JobDetails({ job }) {
  return (
    <div className="exp-item">
      <div className="exp-left">
        <div className="exp-company">{job.company}</div>
        <div className="exp-date">{job.date}</div>
      </div>
      <div>
        <div className="exp-role">{job.role}</div>
        <div className="exp-sub">{job.sub}</div>
        {job.description && <p className="exp-description">{job.description}</p>}
        {job.projects ? (
          job.projects.map((proj, i) => (
            <div className="exp-subproject" key={i}>
              <div className="exp-subproject-name">{proj.name}</div>
              <ul className="exp-bullets">
                {proj.bullets.map((b, j) => (
                  <li key={j} dangerouslySetInnerHTML={{ __html: b }} />
                ))}
              </ul>
              {proj.tech && (
                <div className="exp-tech-tags">
                  {proj.tech.map((t) => (
                    <span className="exp-tech-tag" key={t}>{t}</span>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <ul className="exp-bullets">
            {job.bullets.map((b, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: b }} />
            ))}
          </ul>
        )}
        {job.functionalExpertise && (
          <div className="exp-functional">
            <span className="exp-functional-label">Functional Expertise</span>
            <div className="exp-tech-tags">
              {job.functionalExpertise.map((t) => (
                <span className="exp-tech-tag" key={t}>{t}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ExperienceContent() {
  return (
    <div>
      {experience.map((job) => <JobDetails key={job.id} job={job} />)}
    </div>
  )
}
