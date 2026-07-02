// Resolves a filename in public/assets/ to a URL that works in both
// dev and the built site (respects vite.config.js's `base`).
export function assetUrl(filename) {
  return `${import.meta.env.BASE_URL}assets/${filename}`
}
