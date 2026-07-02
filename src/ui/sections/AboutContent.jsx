import { useEffect, useState } from 'react'
import { about } from '../../data/content.js'
import { assetUrl } from '../../utils/assetUrl.js'

export default function AboutContent() {
  const [slide, setSlide] = useState(0)

  function go(n) {
    setSlide(((n % about.photos.length) + about.photos.length) % about.photos.length)
  }

  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % about.photos.length), 4000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="about-grid">
      <div className="about-text">
        <div className="about-highlight">{about.highlight}</div>
        {about.paragraphs.map((p, i) => (
          <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
        ))}
        <div className="about-chips">
          {about.chips.map((c) => (
            <span className="chip" key={c}>{c}</span>
          ))}
        </div>
      </div>
      <div className="about-visual">
        <div className="slider-wrap">
          <div
            className="slider-track"
            style={{ transform: `translateX(-${slide * 100}%)` }}
          >
            {about.photos.map((photo) => (
              <div className="slide" key={photo.src}>
                <img src={assetUrl(photo.src)} alt={photo.alt} />
              </div>
            ))}
          </div>
          <div className="grad-badge">
            <div className="grad-badge-name">{about.badge.name}</div>
            <div className="grad-badge-detail">{about.badge.detail}</div>
          </div>
          <div className="slider-dots" role="tablist" aria-label="Photo selector">
            {about.photos.map((photo, i) => (
              <button
                key={photo.src}
                className={`slider-dot${i === slide ? ' active' : ''}`}
                onClick={() => go(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-selected={i === slide}
                role="tab"
              />
            ))}
          </div>
          <div className="slider-arrows">
            <button className="slider-arrow" onClick={() => go(slide - 1)} aria-label="Previous photo">←</button>
            <button className="slider-arrow" onClick={() => go(slide + 1)} aria-label="Next photo">→</button>
          </div>
        </div>
      </div>
    </div>
  )
}
