import '@fontsource/fredoka/latin-600.css'
import '@fontsource/fredoka/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/patrick-hand/latin-400.css'
import './style.css'
import {
  createElement,
  Play,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
  Redo2,
  Share2,
  Volume2,
  VolumeX,
  Layers,
  CircleHelp,
  X,
  Box,
  CirclePlay,
  ArrowLeft,
  type IconNode,
} from 'lucide'
import {
  blocksSwitch,
  demo,
  extent,
  loadPuzzle,
  localPosition,
  encode,
  floor,
  height,
  kinds,
  piece,
  rad,
  sizes,
  startBall,
  puzzle,
  width,
  type Piece,
  type Point,
} from './layout.ts'
import { simulate, stepMs } from './simulation.ts'
import { icon, stand, toy } from './art.ts'
import { room } from './room.ts'
import * as sound from './sound.ts'

const el = (id: string) => document.getElementById(id)!
const button = (id: string) => el(id) as HTMLButtonElement
const board = el('board')
const scene = el('room')
scene.innerHTML = room
const tools = el('tools')
const palette = el('palette')
const dialog = document.querySelector('dialog')!
const svgIcon = (node: IconNode) => createElement(node, { 'stroke-width': 2.6, 'aria-hidden': 'true' })
Object.entries({
  audio: Volume2,
  help: CircleHelp,
  share: Share2,
  run: Play,
  reset: RotateCcw,
  undo: Undo2,
  redo: Redo2,
  clear: Trash2,
  demo: CirclePlay,
  left: RotateCcw,
  right: RotateCw,
  delete: Trash2,
  close: X,
}).forEach(([id, node]) => el(id).prepend(svgIcon(node)))
document.querySelector('h2')!.prepend(svgIcon(Box))

const puzzleHash = encode(puzzle)
let layout = loadPuzzle(location.hash)
let watching = false
let selection = -1
const past: Piece[][] = []
const future: Piece[][] = []
let simulation: ReturnType<typeof simulate> | undefined
let noticeTimeout: number

function notify(message: string) {
  el('notice').textContent = message
  el('notice').hidden = false
  clearTimeout(noticeTimeout)
  noticeTimeout = window.setTimeout(() => (el('notice').hidden = true), 2600)
}

function setControls() {
  button('undo').disabled = !!simulation || !past.length
  button('redo').disabled = !!simulation || !future.length
  button('clear').disabled = !!simulation || layout.length === 1
  button('run').disabled = !!simulation && !(watching && simulation.won)
  button('demo').disabled = !!simulation && !watching
  button('share').disabled = watching
  button('reset').disabled = !simulation || watching
  for (const item of palette.querySelectorAll('button')) item.disabled = !!simulation
  const count = watching ? demo.length : layout.length
  el('count').replaceChildren(svgIcon(Layers), `${count} piece${count === 1 ? '' : 's'}`)
  board.classList.toggle('running', !!simulation)
  board.classList.toggle('watching', watching)
  board.classList.toggle(
    'original',
    !simulation && layout.length === puzzle.length && encode(layout) === puzzleHash,
  )
  board.classList.remove('placing', 'invalid')
  el('feedback').hidden = true
  board.classList.toggle('won', !!simulation?.won)
  el('success').querySelector('strong')!.textContent = watching ? 'Demo complete' : 'Lights out!'
  el('success').hidden = !simulation?.won
}

function commit(next: Piece[], index = -1) {
  if (simulation || drag) return
  if (index >= 0 && blocksSwitch(next[index])) {
    notify('Keep the switch area clear')
    render()
    return
  }
  if (past.length >= 100) past.shift()
  past.push(layout)
  future.length = 0
  layout = next
  selection = index
  render()
}

function historyMove(from: Piece[][], to: Piece[][]) {
  if (!from.length || simulation || drag) return
  to.push(layout)
  layout = from.pop()!
  selection = -1
  render()
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}
function fit(p: Piece) {
  const half = extent(p)
  const lever = localPosition(p, -146, -21)
  const dx = p.kind === 'toaster' ? lever.x - p.x : 0
  const dy = p.kind === 'toaster' ? lever.y - p.y : 0
  return {
    ...p,
    x: clamp(p.x, Math.max(half.x, 9 - dx), width - Math.max(half.x, 9 + dx)),
    y: clamp(
      p.y,
      Math.max(half.y, 9 - dy),
      floor - Math.max(half.y, 9 + dy, p.kind === 'seesaw' ? 67 : 0),
    ),
  }
}

function snap(p: Piece, index: number) {
  if (p.kind === 'toast') {
    for (const other of layout) {
      if (other.kind !== 'toaster') continue
      const slot = localPosition(other, 0, -59)
      if (Math.hypot(slot.x - p.x, slot.y - p.y) < 48 || Math.hypot(other.x - p.x, other.y - p.y) < 60)
        return fit({ ...p, ...slot, angle: other.angle })
    }
  }
  const half = extent(p)
  for (const [j, other] of layout.entries()) {
    if (index === j || other.kind !== 'ramp' || other.angle !== 0 || Math.abs(p.x - other.x) > 142)
      continue
    const y = other.y - 12 - half.y
    if (Math.abs(y - p.y) < 10) return fit({ ...p, y })
  }
  return fit(p)
}

function select(index: number) {
  selection = index
  const p = layout[index]
  const box = el('selection')
  box.replaceChildren()
  tools.hidden = !p || !!drag
  if (!p) return
  const [w, h] = sizes[p.kind]
  box.innerHTML = `<rect transform="translate(${p.x} ${p.y}) rotate(${p.angle / rad})" x="${-w / 2 - 8}" y="${-h / 2 - 8}"
    width="${w + 16}" height="${h + 16}" rx="10" stroke-dasharray="7 6"/>`
  const scale = board.clientWidth / width
  const gap = extent(p).y + 16
  const above = (p.y - gap) * scale - tools.offsetHeight
  tools.style.left =
    clamp(p.x * scale, tools.offsetWidth / 2 + 4, board.clientWidth - tools.offsetWidth / 2 - 4) + 'px'
  tools.style.top = (above >= 4 ? above : (p.y + gap) * scale) + 'px'
}

function transform(p: Point, angle: number) {
  return `translate(${p.x} ${p.y}) rotate(${angle / rad})`
}
function drawing(p: Piece, i: number) {
  return `<g data-piece="${i}" class="piece${i === 0 ? ' start-ball' : ''}">
    ${p.kind === 'seesaw' ? `<g transform="translate(${p.x} ${p.y})">${stand}</g>` : ''}
    <g class="body" transform="${transform(p, p.angle)}">${toy(p.kind, p.kind === 'ball' && i !== 0 ? 1 : p.color)}</g>
  </g>`
}
function render() {
  const parts = watching ? demo : layout
  const objects = el('objects')
  objects.innerHTML = parts.map(drawing).join('')
  // Render the toaster's lip over any toast seated in it.
  for (const [i, p] of parts.entries())
    if (p.kind === 'toaster') objects.append(objects.querySelector(`[data-piece="${i}"]`)!)
  select(selection)
  setControls()
}

function changePiece(angle?: number) {
  if (selection < 1 || simulation || drag) return
  const next = layout.slice()
  const p = layout[selection]
  if (angle === undefined) {
    next.splice(selection, 1)
    commit(next)
  } else {
    const degrees = (Math.round(p.angle / rad) + angle + 360) % 360
    next[selection] = fit({ ...p, angle: degrees * rad })
    commit(next, selection)
  }
}
el('left').onclick = () => changePiece(-15)
el('right').onclick = () => changePiece(15)
el('delete').onclick = () => changePiece()
el('undo').onclick = () => historyMove(past, future)
el('redo').onclick = () => historyMove(future, past)
el('clear').onclick = () => commit([startBall])
el('demo').onclick = () => {
  if (drag) return
  watching = !watching
  el('demo').replaceChildren(
    svgIcon(watching ? ArrowLeft : CirclePlay),
    watching ? 'Back to build' : 'Watch demo',
  )
  el('run').replaceChildren(svgIcon(Play), watching ? 'Replay' : 'Run')
  if (watching) run()
  else reset()
}
window.addEventListener('resize', () => select(selection))
window.addEventListener('keydown', (e) => {
  if (watching && !dialog.open && e.key === 'Escape') button('demo').click()
  if (dialog.open || simulation || drag) return
  if (e.key === 'Escape') select(-1)
  if (e.key === 'Backspace' || e.key === 'Delete') changePiece()
  if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey) changePiece(e.shiftKey ? -15 : 15)
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    button(e.shiftKey ? 'redo' : 'undo').click()
  }
})

type Drag = {
  id: number
  index: number
  initial: Piece
  offset: Point
  moved: boolean
  candidate?: Piece
  origin: Point
}
let drag: Drag | undefined
function pointAt(e: PointerEvent) {
  const r = scene.getBoundingClientRect()
  return { x: ((e.clientX - r.left) * width) / r.width, y: ((e.clientY - r.top) * height) / r.height }
}
function inside(p: Point) {
  return p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height
}
function begin(e: PointerEvent, index: number, p: Piece) {
  if (simulation || drag || e.button !== 0) return
  const at = pointAt(e)
  e.preventDefault()
  document.body.setPointerCapture(e.pointerId)
  drag = {
    id: e.pointerId,
    index,
    initial: p,
    origin: at,
    offset: index < 0 ? { x: 0, y: 0 } : { x: p.x - at.x, y: p.y - at.y },
    moved: false,
  }
  select(index)
}

scene.addEventListener('pointerdown', (e) => {
  if (simulation || drag) return
  const target = (e.target as Element).closest('[data-piece]')
  if (!target) return select(-1)
  const i = Number(target.getAttribute('data-piece'))
  if (i === 0) {
    select(-1)
    notify('The red ball starts here. Build its path!')
    return
  }
  begin(e, i, layout[i])
})

const ghost = document.createElement('div')
ghost.id = 'ghost'
document.body.append(ghost)
window.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return
  const { index, initial, offset } = drag
  const pos = pointAt(e)
  const x = pos.x + offset.x,
    y = pos.y + offset.y
  if (!drag.moved && Math.hypot(pos.x - drag.origin.x, pos.y - drag.origin.y) < 5) return
  drag.moved = true
  ghost.replaceChildren()
  const i = index < 0 ? layout.length : index
  const objects = el('objects')
  let preview = objects.querySelector(`[data-piece="${i}"]`)
  drag.candidate = undefined
  if (inside(pos)) {
    drag.candidate = snap({ ...initial, x, y }, index)
    if (!preview) {
      objects.insertAdjacentHTML('beforeend', drawing(drag.candidate, i))
      preview = objects.lastElementChild!
    }
  } else if (index < 0) {
    preview?.remove()
    ghost.innerHTML = icon(initial.kind)
    ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px)`
  }
  if (preview) {
    const p = drag.candidate ?? initial
    preview.querySelector('.body')!.setAttribute('transform', transform(p, p.angle))
    if (p.kind === 'seesaw') preview.firstElementChild!.setAttribute('transform', transform(p, 0))
  }
  el('selection').replaceChildren()
  board.classList.remove('original')
  board.classList.toggle('placing', !!drag.candidate)
  board.classList.toggle('invalid', !!drag.candidate && blocksSwitch(drag.candidate))
  preview?.classList.toggle('blocked', board.classList.contains('invalid'))
})

function endDrag(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId) return
  const { index, candidate, initial, moved } = drag
  ghost.replaceChildren()
  drag = undefined
  if (e.type === 'pointerup' && index < 0 && !moved) {
    commit([...layout, initial], layout.length)
  } else if (e.type === 'pointerup' && candidate && inside(pointAt(e))) {
    const next = layout.slice()
    const i = index < 0 ? next.length : index
    next[i] = candidate
    commit(next, i)
  } else render()
}
window.addEventListener('pointerup', endDrag)
window.addEventListener('pointercancel', endDrag)
document.body.addEventListener('lostpointercapture', endDrag)

for (const kind of kinds) {
  const item = document.createElement('button')
  item.className = kind
  item.innerHTML = icon(kind) + kind[0].toUpperCase() + kind.slice(1)
  const create = () =>
    piece(
      kind,
      360 + (layout.length % 6) * 45,
      136,
      kind === 'ramp' ? 15 : 0,
      layout.filter((p) => p.kind === kind).length % 5,
    )
  item.onpointerdown = (e) => begin(e, -1, create())
  item.onclick = (e) => {
    if (e.detail === 0) commit([...layout, create()], layout.length)
  }
  palette.append(item)
}

function run() {
  if ((simulation && !watching) || drag) return
  sound.unlock()
  select(-1)
  const parts = watching ? demo : layout
  const sim = (simulation = simulate(parts, sound.play))
  if (watching) render()
  else setControls()
  const nodes: Element[] = []
  for (const node of scene.querySelectorAll<SVGGElement>('[data-piece]')) {
    nodes[Number(node.dataset.piece)] = node.querySelector('.body')!
  }
  const active = new Set<number>()
  let last = performance.now()
  let remainder = 0
  let winTick = Infinity
  let stillTicks = 0
  const feedback = el('feedback')
  function frame(now: number) {
    if (simulation !== sim) return
    remainder += Math.min(100, now - last)
    last = now
    while (remainder >= stepMs) {
      sim.step()
      remainder -= stepMs
      if (!watching && !sim.won) {
        const still = sim.bodies.every((b) => b.isStatic || (b.speed < 0.16 && b.angularSpeed < 0.01))
        stillTicks = still ? stillTicks + 1 : 0
        if (feedback.hidden && (sim.unrelatedHit || stillTicks === 70)) {
          feedback.textContent = sim.unrelatedHit
            ? 'The red ball must start the chain.'
            : 'Try again! Reset to tweak your build.'
          feedback.hidden = false
        }
      }
      if (sim.won && winTick === Infinity) {
        winTick = sim.tick
        setControls()
        el('success').querySelector('span')!.textContent = watching
          ? 'Now try your own chain!'
          : el('count').textContent
      }
    }
    sim.bodies.forEach((b, i) => {
      if (!b.isStatic) nodes[i].setAttribute('transform', transform(b.position, b.angle))
      const p = parts[i]
      const activated = sim.active.get(i)
      const on = activated !== undefined && (p.kind === 'toaster' || sim.tick < activated)
      if (active.has(i) !== on) {
        nodes[i].innerHTML = toy(p.kind, p.color, on)
        if (on) active.add(i)
        else active.delete(i)
      }
    })
    if (sim.tick < winTick + 204) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
el('run').onclick = run
el('reset').onclick = reset
function reset() {
  simulation = undefined
  render()
}

el('audio').onclick = () => {
  sound.toggle()
  const audio = el('audio')
  audio.replaceChildren(svgIcon(sound.muted ? VolumeX : Volume2))
  audio.title = sound.muted ? 'Enable sound' : 'Mute sound'
  audio.setAttribute('aria-label', audio.title)
}
el('help').onclick = () => dialog.showModal()
el('close').onclick = el('gotIt').onclick = () => dialog.close()
el('share').onclick = async () => {
  const url = new URL(location.href)
  url.hash = encode(layout)
  try {
    await navigator.clipboard.writeText(url.href)
    notify('Link copied!')
  } catch {
    window.prompt('Copy this link to share your machine', url.href)
  }
}
render()
