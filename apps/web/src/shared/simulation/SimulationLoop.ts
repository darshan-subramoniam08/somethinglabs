// Platform infrastructure — not used by rotational dynamics, reserved for future simulations.
// Rotational dynamics drives physics through SimulationStepper (useFrame) instead.
//
// Fixed-timestep game loop with rendering interpolation.
// Physics runs at PHYSICS_HZ (deterministic). RAF callback fires at display
// rate (60/120Hz). The accumulator drains in fixed steps to prevent the
// "spiral of death" and ensure physics reproducibility regardless of frame rate.

export interface LoopCallbacks {
  onPhysicsStep: (dt: number) => void
  onRenderFrame: (interpolation: number) => void
}

const PHYSICS_HZ = 120
const PHYSICS_DT = 1 / PHYSICS_HZ
const MAX_FRAME_TIME = 0.05  // cap at 50ms to prevent spiral-of-death

export class SimulationLoop {
  private rafId: number | null = null
  private lastTime: number | null = null
  private accumulator = 0
  private _running = false

  constructor(private callbacks: LoopCallbacks) {}

  start(): void {
    if (this._running) return
    this._running = true
    this.lastTime = null
    this.accumulator = 0
    this.rafId = requestAnimationFrame(this.tick)
  }

  stop(): void {
    this._running = false
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.lastTime = null
  }

  get running(): boolean {
    return this._running
  }

  private tick = (timestamp: number): void => {
    if (!this._running) return

    if (this.lastTime === null) {
      this.lastTime = timestamp
      this.rafId = requestAnimationFrame(this.tick)
      return
    }

    const frameTime = Math.min((timestamp - this.lastTime) / 1000, MAX_FRAME_TIME)
    this.lastTime = timestamp
    this.accumulator += frameTime

    while (this.accumulator >= PHYSICS_DT) {
      this.callbacks.onPhysicsStep(PHYSICS_DT)
      this.accumulator -= PHYSICS_DT
    }

    // Interpolation factor: how far between the last two physics steps
    const interpolation = this.accumulator / PHYSICS_DT
    this.callbacks.onRenderFrame(interpolation)

    this.rafId = requestAnimationFrame(this.tick)
  }
}
