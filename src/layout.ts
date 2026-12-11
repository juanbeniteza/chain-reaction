export const width = 1000
export const height = 620
export const floor = 556
export const target = { x: 816, y: 219, w: 72, h: 100 }
export const sizes = {
  ball: [56, 56],
  ramp: [284, 24],
  domino: [18, 80],
  seesaw: [240, 22],
  spring: [88, 66],
  block: [66, 66],
  toaster: [160, 100],
  toast: [74, 74],
} as const
export type Kind = keyof typeof sizes
export const kinds = Object.keys(sizes) as Kind[]
export type Point = { x: number; y: number }
export type Piece = Point & { kind: Kind; angle: number; color: number }
export const rad = Math.PI / 180

export function piece(kind: Kind, x: number, y: number, degrees = 0, color = 0): Piece {
  return { kind, x, y, angle: degrees * rad, color }
}

export const startBall = piece('ball', 88, 131)
const firstRamp = piece('ramp', 181, 245, 20)
const loadedToaster = [piece('toast', 810, 447), piece('toaster', 810, 506)]
export const puzzle = [startBall, firstRamp, ...loadedToaster]
export const demo = [
  startBall,
  firstRamp,
  piece('ramp', 465, 350),
  ...[361, 407, 453, 499, 545].map((x, i) => piece('domino', x, 298, 0, i)),
  piece('block', 604, 305),
  ...loadedToaster,
]

export function encode(layout: Piece[]) {
  return (
    '#v1=' + btoa(JSON.stringify(layout.map((p) => [kinds.indexOf(p.kind), p.x, p.y, p.angle, p.color])))
  )
}

export function decode(hash: string): Piece[] | undefined {
  if (!hash.startsWith('#v1=')) return
  try {
    const rows = JSON.parse(atob(hash.slice(4)))
    if (!Array.isArray(rows)) return
    return rows.map((row) => {
      if (!Array.isArray(row) || row.length !== 5 || !row.every(Number.isFinite)) throw Error()
      const [k, x, y, angle, color] = row
      if (
        !kinds[k] ||
        x < 0 ||
        x > width ||
        y < 0 ||
        y > floor ||
        Math.abs(angle) > Math.PI * 2 ||
        !Number.isInteger(color) ||
        color < 0 ||
        color > 4
      )
        throw Error()
      return { kind: kinds[k], x, y, angle, color }
    })
  } catch {
    return
  }
}

// The upper-right corner is off limits while building. Moving toys pass through freely.
export const keepClear = { left: target.x - 116, bottom: target.y + 131 }
export const lever = { x: -117, y: -21, w: 76, h: 18 }

export function localPosition(p: Piece, dx: number, dy: number) {
  const c = Math.cos(p.angle),
    s = Math.sin(p.angle)
  return { x: p.x + dx * c - dy * s, y: p.y + dx * s + dy * c }
}

export function extent(p: Piece) {
  const [w, h] = sizes[p.kind]
  const c = Math.abs(Math.cos(p.angle)),
    s = Math.abs(Math.sin(p.angle))
  return p.kind === 'ball' ? { x: w / 2, y: h / 2 } : { x: (w * c + h * s) / 2, y: (h * c + w * s) / 2 }
}

export function blocksSwitch(p: Piece) {
  const { left, bottom } = keepClear
  if (p.kind === 'ball')
    return Math.hypot(Math.max(0, left - p.x), Math.max(0, p.y - bottom)) < sizes.ball[0] / 2

  // Check both rectangles' axes so a sloped ramp can pass the corner.
  function overlaps(center: Point, w: number, h: number, angle: number) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const rx = (width - left) / 2,
      ry = bottom / 2
    const dx = center.x - left - rx,
      dy = center.y - ry
    return (
      Math.abs(dx) < rx + (w * Math.abs(c) + h * Math.abs(s)) / 2 &&
      Math.abs(dy) < ry + (w * Math.abs(s) + h * Math.abs(c)) / 2 &&
      Math.abs(dx * c + dy * s) < w / 2 + rx * Math.abs(c) + ry * Math.abs(s) &&
      Math.abs(dy * c - dx * s) < h / 2 + rx * Math.abs(s) + ry * Math.abs(c)
    )
  }
  const [w, h] = sizes[p.kind]
  if (overlaps(p, w, h, p.angle)) return true
  if (p.kind === 'toaster')
    return overlaps(localPosition(p, lever.x, lever.y), lever.w, lever.h, p.angle)
  return p.kind === 'seesaw' && overlaps({ x: p.x, y: p.y + 33.5 }, 100, 67, 0)
}

export function loadPuzzle(hash: string) {
  const parts = decode(hash)
  if (!parts) return puzzle
  // Older links may have moved or removed the original ball.
  const first = parts[0]
  const hasStart = first?.kind === 'ball' && first.x === startBall.x && first.y === startBall.y
  return [startBall, ...parts.slice(hasStart ? 1 : 0).filter((p) => !blocksSwitch(p))]
}
