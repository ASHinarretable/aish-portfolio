// Tiny synthesized sound effects via the raw Web Audio API — no audio
// asset files needed, consistent with the rest of the game's
// code-authored-only approach. Muted state is checked by the caller
// (WorldScene / store) before invoking these.
let ctx = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function beep({ freq, duration, type = 'sine', volume = 0.15, delay = 0 }) {
  const audioCtx = getCtx()
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.type = type
  osc.frequency.value = freq
  const startTime = audioCtx.currentTime + delay
  gain.gain.setValueAtTime(volume, startTime)
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration)
  osc.connect(gain)
  gain.connect(audioCtx.destination)
  osc.start(startTime)
  osc.stop(startTime + duration)
}

export function playFootstep() {
  beep({ freq: 180, duration: 0.06, type: 'square', volume: 0.05 })
}

export function playZoneEnter() {
  beep({ freq: 440, duration: 0.08, volume: 0.12 })
  beep({ freq: 660, duration: 0.12, volume: 0.12, delay: 0.06 })
}

export function playAchievement() {
  ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    beep({ freq, duration: 0.15, volume: 0.14, delay: i * 0.08 })
  })
}
