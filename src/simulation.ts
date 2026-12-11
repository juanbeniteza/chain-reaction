import Matter from 'matter-js'
import { floor, width, target, sizes, lever, localPosition, type Piece } from './layout.ts'
const { Engine, Composite, Bodies, Body, Constraint, Events, Vector } = Matter
export const stepMs = 1000 / 120
type Body = Matter.Body
export type Cue = 'bounce' | 'pop' | 'clack' | 'ding'
function fixture(p: Piece, dx: number, dy: number, w: number, h: number) {
  const { x, y } = localPosition(p, dx, dy)
  return Bodies.rectangle(x, y, w, h, { isStatic: true, angle: p.angle })
}

export function simulate(layout: Piece[], sound: (cue: Cue) => void = () => {}) {
  const engine = Engine.create({ positionIterations: 10, velocityIterations: 8 })
  engine.gravity.scale = 0.0014
  const world = engine.world
  const contact = new Map<Body, (other: Body) => void>()
  const locked = { isStatic: true }
  const sensor = Bodies.rectangle(target.x, target.y, target.w, target.h, { ...locked, isSensor: true })
  Composite.add(world, [
    Bodies.rectangle(500, floor + 50, 1200, 100, locked),
    Bodies.rectangle(500, -50, 1200, 100, locked),
    Bodies.rectangle(-50, 300, 100, 800, locked),
    Bodies.rectangle(width + 50, 300, 100, 800, locked),
    sensor,
  ])
  let won = false
  let unrelatedHit = false
  const chain = new Set<Body>()
  let tick = 0
  const active = new Map<number, number>()
  const hinges: { body: Body; angle: number }[] = []
  const slots = new Map<number, number>()
  const bodies = layout.map((p, i) => {
    const { kind, x, y, angle } = p
    const [w, h] = sizes[kind]
    const options = { angle, label: kind, friction: 0.5, frictionAir: 0.002 }
    let body: Body
    switch (kind) {
      case 'ball':
        body = Bodies.circle(
          x,
          y,
          w / 2,
          { ...options, density: 0.012, friction: 0.001, restitution: 0.12 },
          48,
        )
        break
      case 'ramp':
        body = fixture(p, 0, 0, w, h)
        break
      case 'seesaw':
        body = Bodies.rectangle(x, y, w, h, { ...options, density: 0.0005, frictionAir: 0.025 })
        Composite.add(
          world,
          Constraint.create({ bodyA: body, pointB: { x, y }, length: 0, stiffness: 1 }),
        )
        hinges.push({ body, angle })
        break
      case 'spring':
        body = fixture(p, 0, 0, w, h)
        contact.set(body, (other) => {
          if (tick < (active.get(i) ?? 0) || other.isStatic) return
          const up = Vector.rotate({ x: 0, y: -1 }, angle)
          if (Vector.dot(Vector.sub(other.position, p), up) < h / 2 - 3) return
          const v = other.velocity
          Body.setVelocity(other, Vector.add(v, Vector.mult(up, 18 - Vector.dot(v, up))))
          active.set(i, tick + 20)
          sound('bounce')
        })
        break
      case 'toaster': {
        body = fixture(p, 0, 0, w, h)
        const button = fixture(p, lever.x, lever.y, lever.w, lever.h)
        Composite.add(world, button)
        contact.set(button, (other) => {
          if (other.isStatic || active.has(i)) return
          active.set(i, tick)
          const slice = slots.get(i)
          if (slice !== undefined && chain.has(other)) chain.add(bodies[slice])
          Body.translate(button, Vector.rotate({ x: 0, y: 22 }, angle))
        })
        break
      }
      default:
        body = Bodies.rectangle(x, y, w, h, {
          ...options,
          friction: kind === 'domino' ? 0.3 : 0.02,
          density: kind === 'block' ? 0.00045 : 0.001,
        })
    }
    Composite.add(world, body)
    return body
  })

  // A slice overlapping the top slot stays loaded until the lever is pressed.
  const loaded = new Set<number>()
  layout.forEach((p, i) => {
    if (p.kind !== 'toaster') return
    const index = layout.findIndex((b, j) => {
      if (b.kind !== 'toast' || loaded.has(j)) return false
      const d = Vector.rotate(Vector.sub(b, p), -p.angle)
      return Math.abs(d.x) <= 54 && d.y >= -95 && d.y <= -25
    })
    if (index < 0) return
    slots.set(i, index)
    loaded.add(index)
    Body.setStatic(bodies[index], true)
    bodies[index].isSensor = true
  })
  // The first body is the fixed starting ball. Transfer the chain through moving
  // contacts, including pieces already resting on a seesaw when it tips.
  if (layout[0]?.kind === 'ball') chain.add(bodies[0])
  function moving(b: Body) {
    return !b.isStatic && (b.speed > 0.25 || b.angularSpeed > 0.015)
  }
  function transfer(event: Matter.IEventCollision<Matter.Engine>) {
    for (const { bodyA: a, bodyB: b } of event.pairs) {
      if (a.isStatic || b.isStatic || a.isSensor || b.isSensor) continue
      if (chain.has(a) && moving(a)) chain.add(b)
      if (chain.has(b) && moving(b)) chain.add(a)
    }
  }
  Events.on(engine, 'collisionStart', transfer)
  Events.on(engine, 'collisionActive', transfer)
  Events.on(engine, 'collisionStart', (event) => {
    for (const { bodyA: a, bodyB: b } of event.pairs) {
      if (a.isSensor || b.isSensor) continue
      contact.get(a)?.(b)
      contact.get(b)?.(a)
      if (Vector.magnitude(Vector.sub(a.velocity, b.velocity)) > 1.4) sound('clack')
    }
  })
  function step() {
    tick++
    Engine.update(engine, stepMs)
    for (const [i, j] of slots) {
      if (active.get(i) !== tick - 26) continue
      const p = layout[i]
      const bread = bodies[j]
      Body.setStatic(bread, false)
      bread.isSensor = false
      Body.setPosition(bread, localPosition(p, 0, -89))
      Body.setVelocity(bread, Vector.rotate({ x: 0, y: -13 }, p.angle))
      Body.setAngularVelocity(bread, 0.035)
      sound('pop')
    }
    for (const { body, angle } of hinges) {
      const change = body.angle - angle
      if (Math.abs(change) > 0.42) {
        Body.setAngle(body, angle + Math.sign(change) * 0.42)
        Body.setAngularVelocity(body, 0)
      }
    }
    if (won) return
    for (const body of bodies) {
      if (!moving(body) || !Matter.Collision.collides(sensor, body)) continue
      if (!chain.has(body)) {
        unrelatedHit = true
        continue
      }
      won = true
      sound('ding')
      break
    }
  }
  return {
    bodies,
    active,
    step,
    get tick() {
      return tick
    },
    get unrelatedHit() {
      return unrelatedHit
    },
    get won() {
      return won
    },
  }
}
