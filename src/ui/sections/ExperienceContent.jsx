import { experience } from '../../data/content.js'

export default function ExperienceContent() {
  return (
    <div>
      {experience.map((job) => (
        <div className="exp-item" key={job.id}>
          <div className="exp-left">
            <div className="exp-company">{job.company}</div>
            <div className="exp-date">{job.date}</div>
          </div>
          <div>
            <div className="exp-role">{job.role}</div>
            <div className="exp-sub">{job.sub}</div>
            <ul className="exp-bullets">
              {job.bullets.map((b, i) => (
                <li key={i} dangerouslySetInnerHTML={{ __html: b }} />
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  )
}
