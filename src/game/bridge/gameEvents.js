// One-shot commands from React into Phaser (touch input, "resume movement
// after modal close"). State that both sides need to read/react to lives
// in useGameStore instead — this is deliberately just a command channel.
export const gameEvents = new EventTarget()

export function emitGameEvent(type, detail) {
  gameEvents.dispatchEvent(new CustomEvent(type, { detail }))
}

export function onGameEvent(type, handler) {
  const listener = (e) => handler(e.detail)
  gameEvents.addEventListener(type, listener)
  return () => gameEvents.removeEventListener(type, listener)
}
