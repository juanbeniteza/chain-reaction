import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  blocksSwitch,
  decode,
  encode,
  kinds,
  piece,
  demo,
  loadPuzzle,
  puzzle,
  startBall,
  target,
} from '../src/layout.ts'
import { simulate } from '../src/simulation.ts'

function advance(sim, ticks) {
  for (let i = 0; i < ticks; i++) sim.step()
}

test('demo knocks down the dominoes and drops the block before launching the toast', () => {
  const original = structuredClone(demo)
  for (let attempt = 0; attempt < 20; attempt++) {
    const sounds = []
    const sim = simulate(demo, (cue) => sounds.push(cue))
    const block = sim.bodies.find((b) => b.label === 'block')
    const bread = sim.bodies.find((b) => b.label === 'toast')
    advance(sim, 260)
    assert.ok(sim.bodies.filter((b) => b.label === 'domino').every((b) => Math.abs(b.angle) > 0.2))
    assert.ok(block.position.y > 400)
    assert.ok(bread.isStatic)
    assert.equal(sim.won, false)
    advance(sim, 40)
    assert.ok(bread.velocity.y < 0)
    assert.equal(sim.won, true)
    assert.deepEqual(
      sounds.filter((s) => s !== 'clack'),
      ['pop', 'ding'],
    )
    assert.deepEqual(demo, original)
  }
})

test('removing either the ball or the toast breaks the chain', () => {
  for (const missing of ['ball', 'toast']) {
    const sim = simulate(demo.filter((p) => p.kind !== missing))
    advance(sim, 600)
    assert.equal(sim.won, false)
  }
})

test('a falling ball can tilt a seesaw or rebound off a spring', () => {
  const ball = piece('ball', 170, 180)
  const seesaw = simulate([piece('seesaw', 250, 400), ball])
  const spring = simulate([piece('spring', 170, 400), ball])
  advance(seesaw, 80)
  advance(spring, 80)
  assert.ok(seesaw.bodies[0].angle < -0.3)
  assert.ok(spring.bodies[1].velocity.y < -5)
})

test('initial puzzle misses, but a well-placed ramp completes the chain', () => {
  const miss = simulate(puzzle)
  const solved = simulate([...puzzle, piece('ramp', 460, 355)])
  advance(miss, 800)
  advance(solved, 600)
  assert.equal(miss.won, false)
  assert.ok(solved.won)
})

test('a separate block triggering the lever cannot take credit for the red ball', () => {
  const drop = piece('block', 685, 398)
  assert.equal(blocksSwitch(drop), false)
  const sim = simulate([...puzzle, drop])
  advance(sim, 600)
  assert.equal(sim.unrelatedHit, true)
  assert.equal(sim.won, false)
})

test('switch clearance considers rotation, the full lever, and pieces above the switch', () => {
  assert.ok(blocksSwitch(piece('ball', target.x, 45)))
  assert.ok(blocksSwitch(piece('spring', 915, target.y)))
  assert.ok(blocksSwitch(piece('ramp', 580, 300)))
  assert.equal(blocksSwitch(piece('ramp', 580, 300, 90)), false)
  assert.ok(blocksSwitch(piece('toaster', 600, 200, 180)))
  assert.ok(demo.every((p) => !blocksSwitch(p)))
})

test('shared puzzles also enforce start and placement constraints', () => {
  assert.deepEqual(loadPuzzle(encode(puzzle)), puzzle)
  assert.deepEqual(loadPuzzle(encode([piece('block', target.x, 70)])), [startBall])
  assert.deepEqual(loadPuzzle(encode([])), [startBall])
  assert.deepEqual(loadPuzzle('#bad'), puzzle)
})

test('share round trip preserves every piece and rejects malformed links', () => {
  const custom = kinds.map((kind, i) => piece(kind, 70.12345 * i + 100, 400.07, i * 15, i % 5))
  for (const layout of [[], demo, custom]) assert.deepEqual(decode(encode(layout)), layout)
  for (const hash of [
    '#broken',
    '#v1=oops',
    encode([piece('bad', 42, 42)]),
    encode([piece('ball', -4, 10)]),
  ]) {
    assert.equal(decode(hash), undefined)
  }
})
