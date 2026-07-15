import {
  type DynamicsParams,
  type DynamicsState,
  type ForceVector,
  type Vec2,
  DYNAMICS_DT,
  DYNAMICS_HISTORY_MAX,
  atwoodAcceleration,
  atwoodTension,
} from './DynamicsTypes'

const DEG = Math.PI / 180
const sign = (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0)
const mag = (v: Vec2) => Math.hypot(v.x, v.y)

// Newton's-laws engine. A block on a flat/inclined surface with an applied force
// at an arbitrary angle and separate static/kinetic friction; also an Atwood
// machine. All forces are summed as vectors, a = F_net/m, and the static→kinetic
// friction transition is modeled explicitly.
export class DynamicsEngine {
  private params: DynamicsParams
  state: DynamicsState
  private sampleAccum = 0

  constructor(params: DynamicsParams) {
    this.params = { ...params }
    this.state = this.buildInitialState()
    this.recompute()   // populate forces at t=0 so the FBD renders before play
  }

  private buildInitialState(): DynamicsState {
    return {
      time: 0,
      position: 0, velocity: 0, acceleration: 0,
      frictionMode: 'none',
      normalForce: 0, frictionForce: 0, maxStaticFriction: 0,
      forces: [], tension: 0, atwoodForces2: [],
      history: [{ t: 0, position: 0, velocity: 0, acceleration: 0 }],
    }
  }

  // Recomputes forces/acceleration for the current state without advancing time.
  private recompute(): void {
    if (this.params.scenario === 'atwood') this.computeAtwood(0)
    else this.computeBlock(0)
  }

  step(): void {
    const dt = DYNAMICS_DT
    if (this.params.scenario === 'atwood') this.computeAtwood(dt)
    else this.computeBlock(dt)

    this.state.time += dt
    this.sampleAccum += dt
    if (this.sampleAccum >= 0.05) {
      this.sampleAccum = 0
      this.state.history.push({
        t: parseFloat(this.state.time.toFixed(3)),
        position: parseFloat(this.state.position.toFixed(4)),
        velocity: parseFloat(this.state.velocity.toFixed(4)),
        acceleration: parseFloat(this.state.acceleration.toFixed(4)),
      })
      if (this.state.history.length > DYNAMICS_HISTORY_MAX) this.state.history.shift()
    }
  }

  private computeBlock(dt: number): void {
    const { mass: m, appliedForce: F, forceAngle, inclineAngle, muStatic, muKinetic, gravity: g } = this.params
    const th = inclineAngle * DEG
    const phi = forceAngle * DEG
    const tangent: Vec2 = { x: Math.cos(th), y: Math.sin(th) }        // up-slope
    const normalU: Vec2 = { x: -Math.sin(th), y: Math.cos(th) }        // away from surface
    const W = m * g

    // Along-incline (tangent) and perpendicular (normal) components
    const gravAlong = -W * Math.sin(th)                // down-slope
    const appAlong = F * Math.cos(phi - th)
    const appPerp = F * Math.sin(phi - th)
    let N = W * Math.cos(th) - appPerp                  // perpendicular balance
    if (N < 0) N = 0

    const fsMax = muStatic * N
    const drive = appAlong + gravAlong                 // net tangential drive (up-slope +)
    const moving = Math.abs(this.state.velocity) > 1e-3

    let a = 0
    let friction = 0
    let mode: DynamicsState['frictionMode'] = 'none'

    if (!moving) {
      if (Math.abs(drive) <= fsMax) {
        // Static friction holds the block in place
        friction = -drive
        a = 0
        this.state.velocity = 0
        mode = fsMax > 1e-9 ? 'static' : 'none'
      } else {
        // Applied drive exceeds max static friction → break free into kinetic
        const fk = muKinetic * N
        friction = -sign(drive) * fk
        a = (drive + friction) / m
        mode = 'kinetic'
      }
    } else {
      const fk = muKinetic * N
      friction = -sign(this.state.velocity) * fk
      a = (drive + friction) / m
      mode = 'kinetic'
      // Stopping: if friction would reverse the velocity this step and static can hold, stop.
      const vNext = this.state.velocity + a * dt
      if (dt > 0 && sign(vNext) !== sign(this.state.velocity) && Math.abs(drive) <= fsMax) {
        this.state.velocity = 0
        a = 0
        friction = -drive
        mode = fsMax > 1e-9 ? 'static' : 'none'
      }
    }

    if (dt > 0) {
      this.state.velocity += a * dt
      this.state.position += this.state.velocity * dt
    }
    this.state.acceleration = a
    this.state.normalForce = N
    this.state.frictionForce = friction
    this.state.maxStaticFriction = fsMax
    this.state.frictionMode = mode

    // World-frame force vectors for the free-body diagram
    const weight: Vec2 = { x: 0, y: -W }
    const normal: Vec2 = { x: N * normalU.x, y: N * normalU.y }
    const applied: Vec2 = { x: F * Math.cos(phi), y: F * Math.sin(phi) }
    const frictionVec: Vec2 = { x: friction * tangent.x, y: friction * tangent.y }
    const net: Vec2 = {
      x: weight.x + normal.x + applied.x + frictionVec.x,
      y: weight.y + normal.y + applied.y + frictionVec.y,
    }
    this.state.forces = [
      fv('weight', 'Weight (mg)', weight),
      fv('normal', 'Normal (N)', normal),
      fv('applied', 'Applied (F)', applied),
      fv('friction', 'Friction (f)', frictionVec),
      fv('net', 'Net force', net),
    ]
    this.state.atwoodForces2 = []
  }

  private computeAtwood(dt: number): void {
    const { mass: m1, mass2: m2, gravity: g } = this.params
    const a = atwoodAcceleration(m1, m2, g)   // + means m1 accelerates up
    const T = atwoodTension(m1, m2, g)

    if (dt > 0) {
      this.state.velocity += a * dt
      this.state.position += this.state.velocity * dt
      // Clamp travel so the blocks don't fly off-screen; stop at the limit.
      const LIMIT = 2.0
      if (Math.abs(this.state.position) > LIMIT) {
        this.state.position = sign(this.state.position) * LIMIT
        this.state.velocity = 0
      }
    }
    this.state.acceleration = a
    this.state.tension = T
    this.state.normalForce = 0
    this.state.frictionForce = 0
    this.state.frictionMode = 'none'

    // FBD for m1: weight down (m1 g), tension up (T)
    this.state.forces = [
      fv('weight', 'Weight m₁g', { x: 0, y: -m1 * g }),
      fv('applied', 'Tension T', { x: 0, y: T }),
      fv('net', 'Net force', { x: 0, y: T - m1 * g }),
    ]
    // FBD for m2: weight down (m2 g), tension up (T)
    this.state.atwoodForces2 = [
      fv('weight', 'Weight m₂g', { x: 0, y: -m2 * g }),
      fv('applied', 'Tension T', { x: 0, y: T }),
      fv('net', 'Net force', { x: 0, y: T - m2 * g }),
    ]
  }

  updateParams(params: DynamicsParams): void {
    const scenarioChanged = params.scenario !== this.params.scenario
    this.params = { ...params }
    if (scenarioChanged) {
      this.state = this.buildInitialState()
    }
    this.recompute()
  }

  reset(params: DynamicsParams): void {
    this.params = { ...params }
    this.state = this.buildInitialState()
    this.sampleAccum = 0
    this.recompute()
  }
}

function fv(key: ForceVector['key'], label: string, vec: Vec2): ForceVector {
  return { key, label, vec, magnitude: mag(vec) }
}
