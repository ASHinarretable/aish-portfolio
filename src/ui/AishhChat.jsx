import { useEffect, useRef, useState } from 'react'
import { useLenis } from 'lenis/react'
import { askAishh, SUGGESTED_CHIPS } from '../data/chatbotEngine.js'

const GREETING = {
  role: 'bot',
  text: "Hey, I'm ai.shh. Ask me anything about Aishwarya's experience, projects, skills, or how to reach her — I answer straight from this site's own content, so I won't make things up.",
  chips: SUGGESTED_CHIPS,
}

export default function AishhChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([GREETING])
  const [input, setInput] = useState('')
  const listRef = useRef(null)
  const lenis = useLenis()

  useEffect(() => {
    if (!listRef.current) return
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, open])

  function handleAsk(text) {
    const trimmed = text.trim()
    if (!trimmed) return
    const reply = askAishh(trimmed)
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }, { role: 'bot', ...reply }])
    setInput('')

    if (reply.scrollTo) {
      const target = document.getElementById(reply.scrollTo)
      if (target) {
        if (lenis) lenis.scrollTo(target, { offset: -20 })
        else target.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    handleAsk(input)
  }

  return (
    <div className="aishh">
      {open && (
        <div className="aishh-panel" role="dialog" aria-label="ai.shh chat assistant">
          <div className="aishh-header">
            <span className="aishh-title">ai.shh</span>
            <button className="aishh-close" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </div>

          <div className="aishh-messages" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`aishh-msg aishh-msg-${m.role}`}>
                <p>{m.text}</p>
                {m.chips && (
                  <div className="aishh-chips">
                    {m.chips.map((c) => (
                      <button key={c} type="button" className="aishh-chip" onClick={() => handleAsk(c)}>
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form className="aishh-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask ai.shh…"
              aria-label="Ask ai.shh a question"
            />
            <button type="submit" aria-label="Send">→</button>
          </form>
        </div>
      )}

      <button
        className="aishh-launcher"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close ai.shh chat' : 'Open ai.shh chat'}
      >
        {open ? '×' : 'ai.shh'}
      </button>
    </div>
  )
}
