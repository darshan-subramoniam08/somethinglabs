import {
  type ProjectileParams,
  type ProjectileState,
  PROJECTILE_DT,
  TRAJECTORY_MAX,
} from './ProjectileTypes'

interface Vec4 { x: number; y: number; vx: number; vy: number }

// Projectile motion engine. Without drag: ax=0, ay=−g.
// With drag: F_drag = ½·ρ·Cd·A·|v|² opposing velocity, decomposed into ax, ay.
// Integrated with RK4; landing detected by y crossing zero and interpolated.
export class ProjectileEngine {
  private params: ProjectileParams
  state: ProjectileState

  constructor(params: ProjectileParams) {
    this.params = { ...params }
    this.state = this.buildInitialState(params)
  }

  private buildInitialState(params: ProjectileParams): ProjectileState {
    const a = (params.launchAngle * Math.PI) / 180
    const vx = params.launchSpeed * Math.cos(a)
    const vy = params.launchSpeed * Math.sin(a)
    const a0 = this.accel(vx, vy, params)
    return {
      x: 0, y: 0, vx, vy,
      time: 0,
      trajectory: [{ x: 0, y: 0 }],
      hasLanded: false,
      maxHeight: 0,
      range: 0,
      flightTime: 0,
      ax: a0.ax,
      ay: a0.ay,
    }
  }

  private accel(vx: number, vy: number, params: ProjectileParams): { ax: number; ay: number } {
    let ax = 0
    let ay = -params.gravity
    if (params.airResistance) {
      const speed = Math.hypot(vx, vy)
      if (speed > 1e-6) {
        const dragMag = 0.5 * params.airDensity * params.dragCoefficient * params.crossSectionArea * speed * speed
        const aDrag = dragMag / params.mass
        ax += -aDrag * (vx / speed)
        ay += -aDrag * (vy / speed)
      }
    }
    return { ax, ay }
  }

  private deriv(s: Vec4): Vec4 {
    const a = this.accel(s.vx, s.vy, this.params)
    return { x: s.vx, y: s.vy, vx: a.ax, vy: a.ay }
  }

  private rk4(s: Vec4, dt: number): Vec4 {
    const add = (a: Vec4, b: Vec4, h: number): Vec4 => ({ x: a.x + b.x * h, y: a.y + b.y * h, vx: a.vx + b.vx * h, vy: a.vy + b.vy * h })
    const k1 = this.deriv(s)
    const k2 = this.deriv(add(s, k1, dt / 2))
    const k3 = this.deriv(add(s, k2, dt / 2))
    const k4 = this.deriv(add(s, k3, dt))
    return {
      x:  s.x  + (dt / 6) * (k1.x  + 2 * k2.x  + 2 * k3.x  + k4.x),
      y:  s.y  + (dt / 6) * (k1.y  + 2 * k2.y  + 2 * k3.y  + k4.y),
      vx: s.vx + (dt / 6) * (k1.vx + 2 * k2.vx + 2 * k3.vx + k4.vx),
      vy: s.vy + (dt / 6) * (k1.vy + 2 * k2.vy + 2 * k3.vy + k4.vy),
    }
  }

  step(): void {
    if (this.state.hasLanded) return
    const dt = PROJECTILE_DT
    const prev: Vec4 = { x: this.state.x, y: this.state.y, vx: this.state.vx, vy: this.state.vy }
    const next = this.rk4(prev, dt)

    // Landing: y crosses zero while descending
    if (next.y <= 0 && this.state.time > 0) {
      const frac = prev.y / (prev.y - next.y || 1)   // linear interpolation to y=0
      const landX = prev.x + (next.x - prev.x) * frac
      this.state.x = landX
      this.state.y = 0
      this.state.vx = next.vx
      this.state.vy = next.vy
      this.state.time += dt * frac
      this.state.hasLanded = true
      this.state.range = landX
      this.state.flightTime = this.state.time
      this.pushPoint(landX, 0)
      const a = this.accel(next.vx, next.vy, this.params)
      this.state.ax = a.ax; this.state.ay = a.ay
      return
    }

    this.state.x = next.x
    this.state.y = next.y
    this.state.vx = next.vx
    this.state.vy = next.vy
    this.state.time += dt
    if (next.y > this.state.maxHeight) this.state.maxHeight = next.y
    const a = this.accel(next.vx, next.vy, this.params)
    this.state.ax = a.ax; this.state.ay = a.ay
    this.pushPoint(next.x, next.y)
  }

  private pushPoint(x: number, y: number): void {
    const traj = this.state.trajectory
    const last = traj[traj.length - 1]
    if (!last || Math.hypot(x - last.x, y - last.y) > 0.05) {
      traj.push({ x, y })
      if (traj.length > TRAJECTORY_MAX) traj.shift()
    }
  }

  updateParams(params: ProjectileParams): void {
    // Re-arm the launch when params change before/while not yet moved far.
    this.params = { ...params }
    if (this.state.time === 0 || this.state.hasLanded) {
      this.state = this.buildInitialState(params)
    }
  }

  reset(params: ProjectileParams): void {
    this.params = { ...params }
    this.state = this.buildInitialState(params)
  }
}
