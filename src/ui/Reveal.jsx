import { useEffect } from 'react'
import gsap from 'gsap'
import { useReveal } from '../hooks/useReveal.js'

// Phones and tablets show text as is (see .reveal in classic.css). Animating these
// very tall blocks would also turn each one into a huge graphics layer.
const PLAIN = window.matchMedia('(max-width: 900px), (pointer: coarse)')

export default function Reveal({ as: Tag = 'div', className = '', children, style }) {
  const [ref, visible] = useReveal()

  useEffect(() => {
    if (!visible || !ref.current || PLAIN.matches) return
    gsap.to(ref.current, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
  }, [visible])

  return (
    <Tag ref={ref} className={`reveal ${className}`.trim()} style={style}>
      {children}
    </Tag>
  )
}
