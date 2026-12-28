import { useEffect, useState } from 'react'

// Reuses the exact slider pattern from the About section's photo
// carousel (.slider-wrap / .slider-track / .slider-dots / .slider-arrows)
// so project screenshots feel consistent with the rest of the site.
export default function Slider({ images, altPrefix, autoPlay = false }) {
  const [slide, setSlide] = useState(0)

  function go(n) {
    setSlide(((n % images.length) + images.length) % images.length)
  }

  useEffect(() => {
    if (!autoPlay || images.length <= 1) return
    const id = setInterval(() => setSlide((s) => (s + 1) % images.length), 4000)
    return () => clearInterval(id)
  }, [autoPlay, images.length])

  if (images.length === 0) return null

  return (
    <div className="slider-wrap">
      <div className="slider-track" style={{ transform: `translateX(-${slide * 100}%)` }}>
        {images.map((src, i) => (
          <div className="slide" key={src}>
            <img src={src} alt={`${altPrefix} screenshot ${i + 1}`} />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <div className="slider-dots" role="tablist" aria-label="Screenshot selector">
            {images.map((src, i) => (
              <button
                key={src}
                className={`slider-dot${i === slide ? ' active' : ''}`}
                onClick={() => go(i)}
                aria-label={`Show screenshot ${i + 1}`}
                aria-selected={i === slide}
                role="tab"
              />
            ))}
          </div>
          <div className="slider-arrows">
            <button className="slider-arrow" onClick={() => go(slide - 1)} aria-label="Previous screenshot">←</button>
            <button className="slider-arrow" onClick={() => go(slide + 1)} aria-label="Next screenshot">→</button>
          </div>
        </>
      )}
    </div>
  )
}
