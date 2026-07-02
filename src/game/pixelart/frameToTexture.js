// Rasterizes a hand-authored pixel grid onto an offscreen canvas and
// registers it as a Phaser texture — no external image files.
//
// `rows` is an array of equal-length strings, one char per pixel.
// `legend` maps each char to a color (from palette.js); '.' is always
// transparent. `scale` is the integer upscale factor baked into the
// texture itself (separate from Phaser's own camera/canvas scaling).
export function registerFrameTexture(scene, key, rows, legend, scale = 1) {
  const h = rows.length
  const w = rows[0].length
  const canvas = document.createElement('canvas')
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false

  for (let y = 0; y < h; y++) {
    const row = rows[y]
    for (let x = 0; x < w; x++) {
      const ch = row[x]
      if (ch === '.' || ch === undefined) continue
      const color = legend[ch]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(x * scale, y * scale, scale, scale)
    }
  }

  if (scene.textures.exists(key)) scene.textures.remove(key)
  scene.textures.addCanvas(key, canvas)
}

// Builder helpers for constructing pixel grids as rectangular regions
// instead of hand-typing every row of ASCII art — far less error-prone
// for humanoid/building shapes while still producing the same
// row-string format registerFrameTexture expects.
export function makeGrid(width, height, fill = '.') {
  return Array.from({ length: height }, () => new Array(width).fill(fill))
}

export function rect(grid, x, y, w, h, ch) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const gy = y + dy
      const gx = x + dx
      if (gy >= 0 && gy < grid.length && gx >= 0 && gx < grid[0].length) {
        grid[gy][gx] = ch
      }
    }
  }
}

export function px(grid, x, y, ch) {
  if (y >= 0 && y < grid.length && x >= 0 && x < grid[0].length) {
    grid[y][x] = ch
  }
}

export function toRows(grid) {
  return grid.map((row) => row.join(''))
}
