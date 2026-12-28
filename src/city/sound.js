// Synthesised engine, cues, dhol and a small car-radio loop. No audio files.
const CUES = {
  got: [[660, 0, 0.09], [990, 0.07, 0.16]], step: [[440, 0, 0.08]], car: [[180, 0, 0.09], [120, 0.06, 0.1]], out: [[120, 0, 0.08]],
  call: [[880, 0, 0.07], [1100, 0.09, 0.07], [880, 0.18, 0.07], [1100, 0.27, 0.07]],
  passed: [[392, 0, 0.2], [523, 0.16, 0.2], [659, 0.32, 0.2], [784, 0.48, 0.7]],
}
const BASS = [45, 45, 41, 41, 48, 48, 43, 43]
const TUNE = [69, 72, 76, 72, 69, 72, 77, 76]
const hz = (n) => 440 * 2 ** ((n - 69) / 12)

export function createSound() {
  let ac; let out; let engine; let engineGain; let radio; let noise
  let beat = 0
  let nextBeat = 0
  const wake = () => {
    if (ac) return
    ac = new AudioContext()
    out = ac.createGain()
    out.connect(ac.destination)
    const low = ac.createBiquadFilter()
    low.type = 'lowpass'
    low.frequency.value = 420
    engine = ac.createOscillator()
    engine.type = 'sawtooth'
    engineGain = ac.createGain()
    engineGain.gain.value = 0
    engine.connect(low).connect(engineGain).connect(out)
    engine.start()
    radio = ac.createGain()
    radio.gain.value = 0
    radio.connect(out)
    const buf = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate)
    buf.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1 })
    noise = buf
  }
  const tone = (f, at, len, gain, type = 'triangle', to = out, slide) => {
    const o = ac.createOscillator()
    const g = ac.createGain()
    o.type = type
    o.frequency.setValueAtTime(f, at)
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + len)
    g.gain.setValueAtTime(gain, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    o.connect(g).connect(to)
    o.start(at)
    o.stop(at + len)
  }
  const hiss = (at, len, gain, freq) => {
    const s = ac.createBufferSource()
    const f = ac.createBiquadFilter()
    const g = ac.createGain()
    s.buffer = noise
    f.type = 'bandpass'
    f.frequency.value = freq
    g.gain.setValueAtTime(gain, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    s.connect(f).connect(g).connect(out)
    s.start(at)
    s.stop(at + len)
  }
  return {
    wake,
    cue(name, power = 1) {
      if (!ac) return
      if (name === 'crash') { hiss(ac.currentTime, 0.3, 0.22 * power, 500); tone(90, ac.currentTime, 0.2, 0.2 * power, 'square'); return }
      for (const [f, d, len] of CUES[name] ?? []) tone(f, ac.currentTime + d, len, 0.09)
    },
    frame({ muted, speed, driving, party, paused }) {
      if (!ac) return
      const now = ac.currentTime
      out.gain.setTargetAtTime(muted || paused ? 0 : 1, now, 0.05)
      engine.frequency.setTargetAtTime(48 + (Math.abs(speed) % 11) * 7 + Math.abs(speed) * 1.6, now, 0.08)
      engineGain.gain.setTargetAtTime(driving ? 0.035 + Math.abs(speed) * 0.0012 : 0, now, 0.1)
      radio.gain.setTargetAtTime(driving && !party ? 0.5 : 0, now, 0.3)
      if (nextBeat < now) nextBeat = now + 0.05
      while (nextBeat < now + 0.15) {
        if (party) {
          const k = beat % 8
          if ([0, 3, 4, 6].includes(k)) tone(110, nextBeat, 0.28, 0.42, 'sine', out, 52)
          if ([1, 2, 5, 7].includes(k)) hiss(nextBeat, 0.07, 0.2, 2600)
        } else if (driving) {
          const bar = Math.floor(beat / 8) % 8
          tone(hz(BASS[bar] - 12), nextBeat, 0.16, 0.12, 'sawtooth', radio)
          if (beat % 2 === 0) tone(hz(TUNE[(beat / 2 + bar) % 8]), nextBeat, 0.3, 0.05, 'triangle', radio)
          if (beat % 4 === 0) tone(120, nextBeat, 0.12, 0.2, 'sine', radio, 45)
        }
        beat++
        nextBeat += party ? 0.17 : 0.145
      }
    },
    close: () => ac?.close(),
  }
}
