import type { AIService, AIStreamChunk } from './AIService'
import type {
  SimulationContext,
  ExpertiseLevel,
  Explanation,
  Misconception,
  ExperimentSuggestion,
  SimulationSnapshot,
} from '@/types/ai'

// Internal type for rotational dynamics param access
interface RotationalParams {
  mass: number
  radius: number
  appliedForce: number
  forceRadius: number
  frictionCoefficient: number
  geometry: string
}

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const f2 = (n: number | undefined | null) => (n ?? 0).toFixed(2)
const f3 = (n: number | undefined | null) => (n ?? 0).toFixed(3)

// Detect which physics concept the question is primarily about
function detectConcept(question: string): string {
  const q = question.toLowerCase()
  if (q.match(/torque|τ|tau|turning force|rotational force/)) return 'torque'
  if (q.match(/moment of inertia|inertia|resistance to rotation|i =/)) return 'inertia'
  if (q.match(/angular velocity|omega|ω|spinning faster|slow|speed up|spin/)) return 'omega'
  if (q.match(/angular acceleration|alpha|α|accelerat/)) return 'alpha'
  if (q.match(/kinetic energy|energy|ke|joule|power|work/)) return 'energy'
  if (q.match(/angular momentum|momentum|l =| l\b/)) return 'momentum'
  if (q.match(/friction|damp|decay|dissipat|slow down/)) return 'friction'
  if (q.match(/radius|distance|lever arm|further|closer|arm/)) return 'radius'
  if (q.match(/ring|disk|rod|geometry|shape|cylinder/)) return 'geometry'
  if (q.match(/graph|curve|nonlinear|linear|slope|plot/)) return 'graph'
  if (q.match(/rk4|euler|integrat|numerical|solver|timestep/)) return 'integrator'
  if (q.match(/conserv|total energy|energy loss/)) return 'conservation'
  if (q.match(/glow|visual|light|intensi/)) return 'visual'
  if (q.match(/suggest|experiment|try|explore|next/)) return 'experiment'
  if (q.match(/misconception|mistake|misunderstand|wrong/)) return 'misconception'
  if (q.match(/newton|law|principle|second law/)) return 'newton'
  return 'general'
}

// ---------- per-concept response builders ----------

function torqueExplanation(
  s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const torqueVal = s ? f2(s.torque) : '—'
  const forceVal  = f2(p.appliedForce)
  const radiusVal = f2(p.forceRadius)

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: `Torque is the rotational version of a push — it's what makes things spin rather than slide. Think of a door: if you push far from the hinge, it swings open easily; push right next to the hinge and it's much harder. Right now you're applying ${forceVal} N at ${radiusVal} m from the center, creating a torque of ${torqueVal} N·m. That's the rotational push the disk is feeling.`,
    ap: `Torque is defined as τ = r × F (the cross product of position and force vectors). For tangential force application, |τ| = r·F·sin(90°) = r·F. With your current settings: τ = ${radiusVal} × ${forceVal} = ${torqueVal} N·m. This net torque drives angular acceleration via τ_net = Iα.`,
    engineering: `Torque is the generalized force conjugate to angular displacement. In this fixed-axis case, τ_net = Iα where I is the moment of inertia about the rotation axis. Your applied torque is τ_applied = r·F = ${radiusVal}·${forceVal} = ${torqueVal} N·m. For non-zero friction, τ_net = τ_applied − μmgR·sign(ω), which the RK4 integrator evaluates at each substep.`,
    research: `Torque is the generalized force conjugate to the angular coordinate in the Lagrangian formulation: τ = ∂L/∂θ − d(∂L/∂θ̇)/dt. For a constrained rotation about a fixed axis, τ_net = dL/dt = I·(dω/dt). In this ideal model, τ_applied = ${torqueVal} N·m with no coupling to translational dynamics.`,
  }

  return {
    headline: 'What is torque?',
    body: (bodies[level] ?? bodies.beginner) + ' [highlight:tau,tau_applied]',
    equations: ['τ = r × F', `τ = ${torqueVal} N·m`],
    deepDive: level === 'beginner'
      ? 'Mathematically, torque = force × lever arm. The lever arm is the perpendicular distance from the rotation axis to the line of action of the force. Torque has units of Newton-meters (N·m).'
      : 'The torque cross product τ = r × F gives both magnitude and direction. For rotation about a fixed axis, only the component along that axis matters: τ_z = x·F_y − y·F_x.',
    relatedConcepts: ['angular-acceleration', 'moment-of-inertia', 'newton-second-law'],
    level,
  }
}

function omegaExplanation(
  s: SimulationSnapshot | null,
  _p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const omegaVal = s ? f2(s.omega) : '—'
  const alphaVal = s ? f2(s.alpha) : '—'
  const torqueVal = s ? f2(s.torque) : '—'
  const inertiaVal = s ? f2(s.momentOfInertia) : '—'
  const isAccelerating = s ? s.alpha > 0.01 : true

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: isAccelerating
      ? `The disk keeps spinning faster because there's a continuous torque (${torqueVal} N·m) acting on it — like someone who never stops pushing a merry-go-round. As long as the net torque is positive, angular velocity (ω) grows. Right now ω = ${omegaVal} rad/s and climbing!`
      : `Angular velocity (ω) measures how fast something rotates — like RPM but in radians per second. Your disk is currently at ω = ${omegaVal} rad/s. Since there's little net torque, it's spinning at nearly constant speed (Newton's first law for rotation!).`,
    ap: `Angular velocity ω grows whenever there is a non-zero angular acceleration: α = τ_net / I. With τ = ${torqueVal} N·m and I = ${inertiaVal} kg·m², α = ${alphaVal} rad/s². This means ω increases by ${alphaVal} rad/s every second. Currently ω = ${omegaVal} rad/s.`,
    engineering: `ω is the first integral of α. The RK4 integrator evaluates dω/dt = τ_net/I = ${torqueVal}/${inertiaVal} = ${alphaVal} rad/s² at each 120 Hz step. Over time this accumulates to ω = ${omegaVal} rad/s. At high ω, friction torque τ_f = −μmgR·sign(ω) becomes significant and limits acceleration.`,
    research: `ω = ∫α dt, where α = τ_net/I is the inverse-inertia-weighted net torque. In Hamiltonian mechanics, ω is the canonical velocity p/I where p = Iω is the angular momentum. The current state: ω = ${omegaVal} rad/s, α = ${alphaVal} rad/s².`,
  }

  return {
    headline: isAccelerating ? 'Why is angular velocity increasing?' : 'What is angular velocity?',
    body: (bodies[level] ?? bodies.beginner) + ' [highlight:omega,alpha]',
    equations: ['ω = ∫α dt', `ω = ${omegaVal} rad/s`, `α = τ/I = ${alphaVal} rad/s²`],
    deepDive: 'Angular velocity ω is measured in radians per second (rad/s). One full revolution is 2π ≈ 6.28 rad, so ω = 1 rad/s means roughly 9.5 RPM. The disk completes one full rotation every 2π/ω seconds.',
    relatedConcepts: ['torque', 'angular-acceleration', 'moment-of-inertia'],
    level,
  }
}

function alphaExplanation(
  s: SimulationSnapshot | null,
  _p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const alphaVal  = s ? f2(s.alpha) : '—'
  const torqueVal = s ? f2(s.torque) : '—'
  const inertiaVal = s ? f2(s.momentOfInertia) : '—'

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: `Angular acceleration (α) is how quickly the spinning speed changes — like a car's acceleration tells you how fast speed is growing. With a torque of ${torqueVal} N·m and a moment of inertia of ${inertiaVal} kg·m², your disk is accelerating at ${alphaVal} rad/s² — that means it gains ${alphaVal} rad/s of spin every second!`,
    ap: `Angular acceleration α = τ_net / I. This is Newton's second law for rotation: Στ = Iα, exactly analogous to ΣF = ma. With τ = ${torqueVal} N·m and I = ${inertiaVal} kg·m², α = ${alphaVal} rad/s². A larger I means the same torque produces less acceleration — inertia "resists" the change.`,
    engineering: `α = d²θ/dt² = dω/dt = τ_net/I. The numerical integrator treats this as the state derivative. At ${torqueVal} N·m net torque and I = ${inertiaVal} kg·m², the instantaneous α = ${alphaVal} rad/s². For variable-mass or variable-geometry systems, the full form is τ_net = d(Iω)/dt = I·dω/dt + ω·dI/dt.`,
    research: `In Lagrangian mechanics, α follows from Euler-Lagrange: d/dt(∂T/∂ω) − ∂T/∂θ = τ, which for fixed I reduces to Iα = τ_net. The current α = ${alphaVal} rad/s² encodes the instantaneous curvature of the θ(t) trajectory.`,
  }

  return {
    headline: 'What is angular acceleration?',
    body: (bodies[level] ?? bodies.beginner) + ' [highlight:alpha,tau]',
    equations: ['α = τ_net / I', `α = ${torqueVal} / ${inertiaVal} = ${alphaVal} rad/s²`],
    deepDive: 'Angular acceleration is the rotational analogue of linear acceleration. Just as F = ma, we have τ = Iα. The moment of inertia I plays the role of mass — larger I means harder to accelerate rotationally.',
    relatedConcepts: ['torque', 'moment-of-inertia', 'newton-second-law'],
    level,
  }
}

function inertiaExplanation(
  s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const inertiaVal = s ? f2(s.momentOfInertia) : '—'
  const mass       = f2(p.mass)
  const radius     = f2(p.radius)
  const formula    = p.geometry === 'disk' ? '½MR²' : p.geometry === 'ring' ? 'MR²' : '¹⁄₁₂ML²'

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: `Moment of inertia (I) measures how hard it is to spin an object up — like the rotational version of mass. A heavy, wide object is hard to get spinning. For your ${p.geometry} (${mass} kg, ${radius} m radius), I = ${formula} = ${inertiaVal} kg·m². The further mass is from the center, the larger I becomes!`,
    ap: `I = ${formula} for a ${p.geometry}. With M = ${mass} kg and R = ${radius} m: I = ${inertiaVal} kg·m². This determines angular acceleration: α = τ/I. A solid disk has I = ½MR² while a ring (same M, R) has I = MR² — the ring's mass is all at the rim, so it resists rotation twice as much.`,
    engineering: `I is the second moment of area for the mass distribution: I = ∫r² dm. For a solid disk: I = ½MR² = ${inertiaVal} kg·m². This appears directly in the angular momentum L = Iω and kinetic energy KE = ½Iω². When geometry changes, I changes discontinuously — the physics engine recalculates I every step from current params.`,
    research: `I is the (0,0) component of the inertia tensor for rotation about the symmetry axis. For a uniform ${p.geometry}: I = ${formula} = ${inertiaVal} kg·m². In Lagrangian mechanics, I acts as the "mass" in the kinetic energy term T = ½Iω² for this degree of freedom.`,
  }

  return {
    headline: 'What is moment of inertia?',
    body: (bodies[level] ?? bodies.beginner) + ' [highlight:I,alpha]',
    equations: [`I = ${formula} = ${inertiaVal} kg·m²`],
    deepDive: 'Unlike mass (which is fixed), moment of inertia depends on HOW mass is distributed relative to the rotation axis. A hollow ring has all its mass at the rim (I = MR²), while a solid disk distributes mass uniformly (I = ½MR²). Same mass, same radius — but the ring is twice as hard to spin!',
    relatedConcepts: ['torque', 'angular-acceleration', 'geometry'],
    level,
  }
}

function energyExplanation(
  s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const keVal      = s ? f2(s.kineticEnergy) : '—'
  const omegaVal   = s ? f2(s.omega) : '—'
  const inertiaVal = s ? f2(s.momentOfInertia) : '—'
  const hasFriction = p.frictionCoefficient > 0

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: hasFriction
      ? `Rotational kinetic energy is the energy stored in the spinning motion. Right now the disk holds ${keVal} J of kinetic energy as it spins. But because friction is enabled, energy is slowly being converted to heat — the disk will eventually slow and stop even if you keep applying force.`
      : `Rotational kinetic energy is the energy stored in the spinning motion — like a spinning top that can do work. Your disk currently holds ${keVal} J. With no friction, energy only comes in from your applied torque and none is lost. The graph should show a steadily rising KE curve.`,
    ap: `KE_rot = ½Iω². With I = ${inertiaVal} kg·m² and ω = ${omegaVal} rad/s: KE = ½·${inertiaVal}·${omegaVal}² = ${keVal} J. ${hasFriction ? 'Friction dissipates power at rate P_friction = τ_friction·|ω|, so KE grows more slowly.' : 'Without friction, all work done by the applied torque (P = τ·ω) converts directly to kinetic energy.'}`,
    engineering: `KE = ½Iω² = ${keVal} J represents the mechanical energy stored in rotation. Power input: P_in = τ_applied·ω. Power loss to friction: P_loss = |τ_friction|·|ω|. Net power: dKE/dt = P_in − P_loss. ${hasFriction ? 'At steady state (α → 0), P_in = P_loss, and a terminal angular velocity is reached.' : 'Without friction, P_in = dKE/dt is the full power budget.'}`,
    research: `KE = ½Iω² is the kinetic energy for this single-degree-of-freedom system. In Hamiltonian mechanics, H = p²/(2I) where p = Iω is the canonical momentum (angular momentum). ${hasFriction ? 'Friction introduces a non-conservative dissipative force: the Hamiltonian is no longer conserved.' : 'Without friction, H is conserved and equals KE (no potential energy in this model).'}`,
  }

  return {
    headline: hasFriction ? 'Why is energy being lost?' : 'What is rotational kinetic energy?',
    body: (bodies[level] ?? bodies.beginner) + ' [highlight:KE,omega]',
    equations: ['KE = ½Iω²', `KE = ${keVal} J`],
    deepDive: 'Rotational KE = ½Iω² is the direct rotational analogue of ½mv². The faster the spin AND the larger the inertia, the more energy is stored. A flywheel stores energy exactly this way — and that\'s why heavy flywheels smooth out engine power output.',
    relatedConcepts: ['moment-of-inertia', 'angular-velocity', 'friction', 'power'],
    level,
  }
}

function frictionExplanation(
  s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const frictionTorque = s ? f2(Math.abs(s.frictionTorque)) : '—'
  const mu = f2(p.frictionCoefficient)
  const hasFriction = p.frictionCoefficient > 0.001

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: hasFriction
      ? `Friction acts like a brake on the spinning disk. It always opposes the motion — no matter which way the disk spins, friction slows it down. With friction coefficient ${mu}, the friction torque is currently ${frictionTorque} N·m trying to stop the rotation.`
      : `Friction is not currently active (coefficient = 0). If you enable it, it would create a braking torque that opposes the spin, gradually slowing the disk to a stop whenever there's no applied force.`,
    ap: hasFriction
      ? `Friction torque: τ_friction = −μmgR·sign(ω) = ${frictionTorque} N·m (opposing ω). The net torque is τ_net = τ_applied + τ_friction. At terminal velocity, α = 0 and τ_applied = |τ_friction|. Energy dissipated per second: P_loss = τ_friction · |ω|.`
      : `Friction is disabled. If you set μ > 0, a Coulomb friction model applies: τ_f = −μmgR·sign(ω). This is proportional to the normal force (mg) and disk radius but NOT to angular velocity — unlike viscous damping.`,
    engineering: hasFriction
      ? `The friction model is dry Coulomb friction: τ_f = −μmgR·sign(ω). This creates a velocity-independent braking torque of magnitude ${frictionTorque} N·m. Note: this is a simplification — real bearing friction combines Coulomb, viscous (∝ω), and Stribeck effects. The sign() function introduces a discontinuity at ω = 0 that can cause numerical stiffness.`
      : `With μ = 0, the system is conservative and total mechanical energy is preserved indefinitely. Enable friction (μ > 0) to observe exponential-like ω decay in the absence of applied torque.`,
    research: `Coulomb friction introduces a non-smooth term: τ_f ∈ −μmgR·sign(ω) for ω ≠ 0, and τ_f ∈ [−μmgR, μmgR] for ω = 0 (sticking). This set-valued map makes the system a differential inclusion, not a standard ODE. For smooth simulation we regularize with sign(ω) ≈ ω/|ω| assuming |ω| > ε.`,
  }

  return {
    headline: hasFriction ? 'Why is friction slowing the disk?' : 'What does friction do?',
    body: bodies[level] ?? bodies.beginner,
    equations: ['τ_f = −μmgR·sign(ω)', `|τ_f| = ${frictionTorque} N·m`],
    deepDive: 'This model uses Coulomb (dry) friction — the braking force is constant regardless of speed. In real systems you also have viscous damping (proportional to ω) and static friction (stiction). Try setting force to zero with friction enabled and observe the ω graph — it falls linearly, not exponentially, because Coulomb friction is constant.',
    relatedConcepts: ['energy', 'angular-velocity', 'torque'],
    level,
  }
}

function radiusExplanation(
  _s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const forceRadius = f2(p.forceRadius)
  const objectRadius = f2(p.radius)

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: `The radius where you apply force acts like a lever arm — a longer arm makes it easier to turn. Pushing at ${forceRadius} m from the center with ${f2(p.appliedForce)} N creates a bigger rotational push than pushing at 0.1 m. But there's another effect: the disk's own radius (${objectRadius} m) determines how hard it is to spin — a wider disk has more rotational inertia.`,
    ap: `Radius affects TWO things: (1) Applied torque τ = forceRadius × F — larger radius means more torque for the same force. (2) Moment of inertia I ∝ R² — a wider disk (${objectRadius} m) has more inertia. Both effects play out in α = τ/I. Increasing forceRadius raises τ linearly; increasing object radius raises I quadratically.`,
    engineering: `Two distinct radius parameters: force application radius r_f = ${forceRadius} m → τ_applied = r_f · F. Object radius R = ${objectRadius} m → I = k·M·R² (k depends on geometry). These are independent levers. Note: force radius is clamped to [0, R] — you can't apply force beyond the disk edge. The ratio τ/I = (r_f·F)/(k·M·R²) determines α.`,
    research: `Force radius and object radius enter the equations of motion differently. The generalized force τ = r_f × F appears in the Euler-Lagrange equation, while R appears in the inertia tensor I(R). For a solid disk, α = (r_f·F)/(½M·R²) = 2r_f·F/(M·R²) — doubling R while holding r_f constant halves the angular acceleration.`,
  }

  return {
    headline: 'How does radius affect rotation?',
    body: bodies[level] ?? bodies.beginner,
    equations: ['τ = r_f × F', 'I = k·M·R²'],
    deepDive: 'There are two radii in this simulation: (1) Force Radius — where you apply the force tangentially. Larger = more torque. (2) Object Radius — the physical size of the disk/ring/rod. Larger = more moment of inertia (harder to spin). Try changing each independently to build intuition!',
    relatedConcepts: ['torque', 'moment-of-inertia', 'angular-acceleration'],
    level,
  }
}

function geometryExplanation(
  s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const inertiaVal = s ? f2(s.momentOfInertia) : '—'
  const mass = f2(p.mass)
  const radius = f2(p.radius)

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: `The shape of the spinning object matters because it determines how the mass is distributed. A solid disk has mass spread evenly — some near the center, some at the edge. A ring has ALL its mass at the outer rim. A ring is harder to spin up because its mass is farther from the center. For your ${p.geometry} (${mass} kg, ${radius} m): I = ${inertiaVal} kg·m².`,
    ap: `Geometry sets the moment of inertia: I_disk = ½MR², I_ring = MR², I_rod = ¹⁄₁₂ML². For same M and R: I_ring = 2·I_disk. With the same applied torque, α_disk = 2·α_ring. Swapping to a ring effectively doubles the inertia, halving the angular acceleration. Your current ${p.geometry}: I = ${inertiaVal} kg·m².`,
    engineering: `The inertia formula encodes the second moment of the mass distribution: I = ∫r²dm. Disk: I = ½MR² (uniform distribution), Ring: I = MR² (all mass at R), Rod (about center): I = ¹⁄₁₂ML². These are analytical solutions to the continuous integral. For composite objects, I is additive (parallel axis theorem for offset axes). Current: I = ${inertiaVal} kg·m².`,
    research: `Geometry determines the inertia tensor component I_zz = ∫(x²+y²)ρdV about the symmetry axis. The solid disk gives I = ½MR² via ∫₀ᴿ r² · (2πrh·ρ) dr. The ring (hollow cylinder with thin wall) gives I = MR² by concentrating all mass at r = R. These analytical forms assume uniform density and exact symmetry.`,
  }

  return {
    headline: `Why does ${p.geometry} geometry affect rotation?`,
    body: bodies[level] ?? bodies.beginner,
    equations: ['I_disk = ½MR²', 'I_ring = MR²', 'I_rod = ¹⁄₁₂ML²'],
    deepDive: 'The key insight: mass far from the rotation axis contributes MORE to inertia than mass near the axis (because I = ∫r² dm — the r² factor magnifies distant mass). A ring has maximum inertia for its mass, a point mass at the center has zero inertia. This is why figure skaters pull their arms in to spin faster.',
    relatedConcepts: ['moment-of-inertia', 'angular-acceleration', 'angular-velocity'],
    level,
  }
}

function momentumExplanation(
  s: SimulationSnapshot | null,
  _p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const momVal    = s ? f2(s.angularMomentum) : '—'
  const omegaVal  = s ? f2(s.omega) : '—'
  const inertiaVal = s ? f2(s.momentOfInertia) : '—'

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: `Angular momentum (L) is like rotational "persistence" — how strongly something wants to keep spinning. A heavy spinning flywheel has huge L and is very hard to stop or tilt. Your disk currently has L = ${momVal} kg·m²/s. Angular momentum is conserved when no torque acts — that's why gyroscopes resist tilting!`,
    ap: `L = Iω = ${inertiaVal} × ${omegaVal} = ${momVal} kg·m²/s. Angular momentum is conserved when τ_net = 0 (no external torque). When torque acts: dL/dt = τ. This is the rotational version of impulse-momentum: a net torque changes angular momentum over time.`,
    engineering: `L = Iω = ${momVal} kg·m²/s. For a fixed-axis system with variable I, L conservation gives Iω = const → ω₂ = (I₁/I₂)·ω₁. In this simulation I is fixed per run, so dL/dt = τ_net is the governing relation. Angular impulse: ΔL = ∫τ dt = τ·Δt (for constant torque).`,
    research: `L = Iω is the canonical momentum p conjugate to θ: p = ∂L/∂θ̇ = I·ω (with L = ½Iω² as the Lagrangian). Noether's theorem: conservation of L follows from rotational symmetry. With explicit torque: τ = dL/dt = I·dω/dt (for constant I). Current: L = ${momVal} kg·m²/s.`,
  }

  return {
    headline: 'What is angular momentum?',
    body: bodies[level] ?? bodies.beginner,
    equations: ['L = I·ω', `L = ${momVal} kg·m²/s`],
    deepDive: 'Angular momentum conservation is one of the most profound symmetries in physics: it follows from rotational invariance. Ice skaters exploit it — pulling arms in reduces I, so ω must increase to keep L constant. In this simulation, L changes due to the applied torque (dL/dt = τ).',
    relatedConcepts: ['moment-of-inertia', 'angular-velocity', 'torque', 'conservation'],
    level,
  }
}

function graphExplanation(
  s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const hasFriction = p.frictionCoefficient > 0

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: hasFriction
      ? `The graphs show how quantities change over time. With friction enabled, the ω graph will eventually flatten off or even drop — friction is eating the energy your torque adds. The KE graph (kinetic energy) shows the total rotational energy stored in the disk moment by moment.`
      : `The graphs are your scientific window into the simulation. The ω graph shows angular velocity growing smoothly over time — that's because a constant torque creates a constant angular acceleration (constant rate of increase). It should look like a straight line!`,
    ap: hasFriction
      ? `The ω vs t graph should show a curve that levels off at terminal angular velocity ω_terminal where τ_applied = τ_friction. This is analogous to terminal velocity in linear motion with drag. The KE curve follows ½Iω², which has the same shape as the ω curve but scaled by ½I.`
      : `With constant torque and constant I, α = const, so ω(t) = ω₀ + αt — a linear function. The ω graph should be a straight line with slope α = τ/I. The KE = ½Iω² graph follows a quadratic (parabola) because it's proportional to ω².`,
    engineering: hasFriction
      ? `For Coulomb friction: τ_net = τ_applied − μmgR = const (positive), so ω(t) = αt still linear until ω = 0 threshold. For applied torque off + friction: ω(t) = ω₀ − (μmgR/I)·t — linear decay, not exponential. This distinguishes Coulomb friction (linear decay) from viscous damping (exponential decay).`
      : `Without friction, the ODE is dω/dt = const = τ/I, giving ω(t) = (τ/I)·t. The numerical solution from RK4 should closely match this analytical solution. Any deviation indicates numerical error. Check: does the graph match ω = ${s ? f3(s.alpha) : '?'}·t?`,
    research: `The ω(t) trajectory is determined by the ODE: dω/dt = τ_net(ω,t)/I. Without friction (τ_net = const): ω(t) = τ/I·t (linear). With Coulomb friction: piecewise linear with slope discontinuity at τ_applied = τ_friction. The graph visually encodes the solution manifold of the dynamical system.`,
  }

  return {
    headline: 'Why does the graph look like this?',
    body: bodies[level] ?? bodies.beginner,
    equations: hasFriction
      ? ['ω_terminal = τ_applied / (μmgR/I)', 'KE = ½Iω²']
      : ['ω(t) = (τ/I)·t', 'KE(t) = ½I·(τ/I·t)² = τ²t²/(2I)'],
    deepDive: hasFriction
      ? 'With friction, the system reaches a terminal angular velocity where applied torque exactly balances friction torque. Try removing the applied force (set to 0) while keeping friction — watch the ω curve fall linearly to zero.'
      : 'Without friction, angular velocity grows indefinitely as long as torque is applied. The curve is a perfect straight line (constant slope = α). Try halving the torque and observe the slope halve.',
    relatedConcepts: ['angular-velocity', 'angular-acceleration', 'friction', 'energy'],
    level,
  }
}

function integratorExplanation(
  _s: SimulationSnapshot | null,
  _p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const bodies: Record<ExpertiseLevel, string> = {
    beginner: `The integrator is the mathematical "calculator" that moves the simulation forward in time. Different integrators have different levels of accuracy. The RK4 integrator is very precise — it's like taking four careful steps for every tick of the clock. The Euler integrator is simpler but less accurate.`,
    ap: `The integrator solves the ODE dω/dt = τ/I numerically by advancing time in small steps (dt). RK4 (4th-order Runge-Kutta) evaluates the derivative at 4 points per step and combines them — error is O(dt⁴). Euler only uses 1 evaluation — error is O(dt). Both run at 120 Hz here (dt = 1/120 s).`,
    engineering: `RK4 stages: k₁ = f(t,y), k₂ = f(t+h/2, y+h·k₁/2), k₃ = f(t+h/2, y+h·k₂/2), k₄ = f(t+h, y+h·k₃). Update: y_{n+1} = y_n + h/6·(k₁+2k₂+2k₃+k₄). Local truncation error O(h⁵), global error O(h⁴). Euler: y_{n+1} = y_n + h·f(t,y). Error O(h²) global. For this simple ODE with constant α, both should be nearly identical. Switch to Euler and compare — you'll see energy drift over long runs.`,
    research: `RK4 is a 4th-order explicit Runge-Kutta method. For the simple linear ODE dω/dt = c, RK4 is actually exact (all higher derivatives are 0). The distinguishing behavior appears when τ_net is nonlinear in ω (e.g., with friction, where the sign() discontinuity requires care). Euler's forward method is symplectic for Hamiltonian systems only when using the modified form; standard Euler introduces artificial energy growth.`,
  }

  return {
    headline: 'What is the numerical integrator doing?',
    body: bodies[level] ?? bodies.beginner,
    deepDive: 'Switch to the Euler integrator and run the simulation for a long time. Compare with RK4. For this simple system the difference is small — but try enabling friction and a large time scale (5×). The Euler integrator may show energy drift or oscillations that the RK4 integrator handles cleanly.',
    equations: ['RK4: O(dt⁴) error', 'Euler: O(dt) error per step'],
    relatedConcepts: ['angular-velocity', 'angular-acceleration', 'friction'],
    level,
  }
}

function experimentSuggestion(
  _s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): ExperimentSuggestion {
  const suggestions: Partial<Record<ExpertiseLevel, ExperimentSuggestion>> = {
    beginner: {
      title: 'The Lever Effect',
      description: `Try setting Force Radius to 0.1 m, run for 3 seconds, note the ω. Then reset and set Force Radius to ${p.radius} m. Does ω grow faster or slower? Why?`,
      paramChanges: { forceRadius: 0.1 },
      hypothesis: 'A smaller force radius creates less torque (τ = r × F), so the disk accelerates more slowly even with the same force.',
    },
    ap: {
      title: 'Disk vs Ring Inertia',
      description: 'Switch the geometry to Ring. Apply the same torque for the same time. Compare final ω. What does this tell you about the relationship between I and α?',
      paramChanges: { geometry: 'ring' },
      hypothesis: 'A ring has I = MR² vs ½MR² for a disk (same mass/radius). So α_ring = ½α_disk and ω_ring will be half that of the disk.',
    },
    engineering: {
      title: 'Friction Terminal Velocity',
      description: 'Set friction coefficient to 0.3. Run until the angular velocity plateau appears. Then set force to 0 and observe the ω decay. Is the decay linear or exponential?',
      paramChanges: { frictionCoefficient: 0.3 },
      hypothesis: 'Coulomb friction creates linear ω decay (constant deceleration), not exponential. KE drops quadratically.',
    },
    research: {
      title: 'Integrator Drift Comparison',
      description: 'Set time scale to 5×, run for 30 seconds with RK4. Record final KE. Switch to Euler, reset, repeat. Compare energy totals.',
      paramChanges: {},
      hypothesis: 'Euler integration will show energy growth (artificial energy injection from the O(dt) discretization error).',
    },
  }
  return suggestions[level] ?? suggestions.beginner!
}

// ---------- concept routing ----------

type ConceptFn = (
  s: SimulationSnapshot | null,
  p: RotationalParams,  // cast at call site for rotational-specific access
  level: ExpertiseLevel
) => Explanation

const CONCEPT_MAP: Record<string, ConceptFn> = {
  torque:       torqueExplanation,
  omega:        omegaExplanation,
  alpha:        alphaExplanation,
  inertia:      inertiaExplanation,
  energy:       energyExplanation,
  friction:     frictionExplanation,
  radius:       radiusExplanation,
  geometry:     geometryExplanation,
  momentum:     momentumExplanation,
  graph:        graphExplanation,
  integrator:   integratorExplanation,
  newton:       alphaExplanation,   // "Newton's second law" → alpha explanation
  conservation: energyExplanation,
}

function generalExplanation(
  s: SimulationSnapshot | null,
  p: RotationalParams,
  level: ExpertiseLevel
): Explanation {
  const omegaVal = s ? f2(s.omega) : '0.00'
  const torqueVal = s ? f2(s.torque) : f2(p.appliedForce * p.forceRadius)

  const bodies: Record<ExpertiseLevel, string> = {
    beginner: `You're looking at a rotating system governed by a few core ideas: applied force creates torque, torque causes angular acceleration, and acceleration builds angular velocity over time. Right now the disk has ω = ${omegaVal} rad/s with a torque of ${torqueVal} N·m acting on it. Try using the "Suggest an experiment" chip to explore specific relationships!`,
    ap: `This simulation models rotational dynamics via Στ = Iα (Newton's 2nd law for rotation). The applied torque τ = r × F drives angular acceleration α = τ/I, which integrates to ω. Current state: ω = ${omegaVal} rad/s, τ_net = ${torqueVal} N·m.`,
    engineering: `The simulation solves the ODE: dω/dt = τ_net/I at 120 Hz using RK4. Current state vector: [θ, ω] = [${s ? f2(s.theta) : '0'}, ${omegaVal}] rad. Torque model: τ_net = r_f·F − μmgR·sign(ω). Try asking about specific concepts: torque, moment of inertia, friction, or the integrator.`,
    research: `Single-DOF rotational system: Hamiltonian H = p²/(2I) − τ·θ (for constant torque). Canonical coordinates (θ, p) where p = Iω. The system is integrable for constant parameters. Current: ω = ${omegaVal} rad/s, L = ${s ? f2(s.angularMomentum) : '?'} kg·m²/s.`,
  }

  return {
    headline: 'How does this simulation work?',
    body: bodies[level] ?? bodies.beginner,
    equations: ['Στ = Iα', 'α = τ_net/I', 'ω(t) = ω₀ + αt'],
    relatedConcepts: ['torque', 'moment-of-inertia', 'angular-acceleration', 'angular-velocity'],
    level,
  }
}

// ---------- diffusion domain handler ----------

function diffusionExplanation(
  question: string,
  context: SimulationContext,
  level: ExpertiseLevel
): Explanation {
  const q = question.toLowerCase()

  // Detect concept from the question
  const isOsmosis      = q.match(/osmosis|solvent|water|membrane|semi/)
  const isFick         = q.match(/fick|flux|rate|j =|dC/)
  const isEquilibrium  = q.match(/equilibrium|stopped|equal|balance|no more/)
  const isTemp         = q.match(/temperature|faster|slower|speed|kinetic/)
  const isPermeability = q.match(/membrane|permeable|pore|cross/)

  const leftC  = (context.params.concentrationLeft  as number) || 0
  const rightC = (context.params.concentrationRight as number) || 0
  const temp   = (context.params.temperature        as number) || 300
  const deltaC = leftC - rightC

  if (isEquilibrium) {
    return {
      headline: 'Why did diffusion stop?',
      body: {
        beginner:    'Diffusion stops when concentration is equal on both sides. Particles still move randomly, but now as many cross left-to-right as right-to-left — the net movement is zero.',
        ap:          'At equilibrium, ΔC = 0, so Fick\'s Law gives J = -D·(dC/dx) = 0. Individual particles continue random Brownian motion, but the net flux is zero. This is dynamic equilibrium, not static rest.',
        engineering: 'The Wiener-process model continues generating crossings in both directions, but they balance. The concentration field has reached its maximum entropy state. Note the stochastic fluctuations in the flux graph — even at equilibrium, there is statistical noise around J = 0.',
        research:    'Equilibrium is the thermodynamic minimum-free-energy state: ΔG = 0. The diffusion equation ∂C/∂t = D∇²C has its steady-state solution ∂C/∂t = 0, satisfied when ∇²C = 0 (constant concentration field in symmetric geometry).',
      }[level] ?? 'Diffusion stops when there is no concentration gradient left to drive it.',
      equations:       ['J = -D · ΔC/Δx', 'At equilibrium: ΔC = 0, J = 0'],
      level,
      relatedConcepts: ['diffusion', 'Fick\'s law', 'concentration'],
    }
  }

  if (isFick) {
    return {
      headline: "Fick's First Law",
      body: {
        beginner:    'Diffusion rate is proportional to the concentration difference. A steeper gradient = faster movement. This is Fick\'s Law.',
        ap:          `J = -D · (dC/dx) where D is the diffusion coefficient, C is concentration, x is position. Currently ΔC = ${deltaC} particles across the membrane. Higher ΔC → higher flux.`,
        engineering: `J = -D · ΔC/Δx. D = kT/(6πηr) (Stokes-Einstein). With T = ${temp} K, D ≈ ${(1.38e-23 * temp / (6 * Math.PI * 1e-3 * 0.22e-9) * 1e10).toFixed(2)} × 10⁻¹⁰ m²/s (for the solute radius). The stochastic simulation approximates this via √(2D·Δt) step amplitude.`,
        research:    'The diffusion equation ∂C/∂t = D∇²C is the continuum limit of the Wiener process. Fick\'s first law is J = -D∇C. Fick\'s second law governs time evolution: ∂C/∂t = D∇²C (heat equation in concentration).',
      }[level] ?? '',
      equations:       ['J = -D · dC/dx', 'D = kT / (6πηr)'],
      level,
      relatedConcepts: ['diffusion coefficient', 'concentration gradient', 'Stokes-Einstein'],
    }
  }

  if (isTemp) {
    return {
      headline: 'Temperature and diffusion rate',
      body: {
        beginner:    'Higher temperature means particles have more kinetic energy — they move faster and bump into the membrane more often, so equilibrium is reached faster. The final equilibrium is the same regardless of temperature.',
        ap:          `D ∝ T (from D = kT/6πηr). At ${temp} K, D is proportional to ${temp}/300 = ${(temp/300).toFixed(2)} times the room-temperature value. This scales the diffusion rate proportionally — equilibrium is reached ${(temp/300).toFixed(2)}× faster.`,
        engineering: 'D = kT/(6πηr). The step amplitude in the Wiener process is √(2D·Δt) ∝ √T. Doubling temperature multiplies D by 2, but only multiplies step size by √2. This is why diffusion scales as √T in terms of mean displacement per step.',
        research:    'The Einstein relation D = μkT (where μ is mobility) connects thermal energy kT to the diffusion coefficient. Temperature appears through the equipartition theorem: ½m⟨v²⟩ = ½kT per degree of freedom.',
      }[level] ?? '',
      equations:       ['D = kT / (6πηr)', 'D ∝ T'],
      level,
      deepDive:        'The Stokes-Einstein equation breaks down at very high temperatures where the viscosity changes significantly with temperature (non-Newtonian effects).',
    }
  }

  if (isPermeability || isOsmosis) {
    return {
      headline: 'How does the membrane control transport?',
      body: {
        beginner:    'The membrane acts like a filter with pores. Impermeable = no pores, nothing gets through. Semi-permeable = only small particles (solvent) fit through the pores. Fully permeable = everything passes freely.',
        ap:          'Semi-permeable membranes allow solvent to pass but block solute. This creates osmotic pressure π = iMRT as solvent flows toward the more concentrated side to equalize chemical potential.',
        engineering: 'In this simulation, permeability is a probability filter: when a particle attempts to cross, it succeeds with probability = permeability coefficient. This approximates membrane transport kinetics without explicit pore geometry simulation.',
        research:    'The solute rejection coefficient σ = 1 - (solute flux / solvent flux) characterizes membrane selectivity. In biological membranes, selective transport is mediated by protein channels (aquaporins for water, specific transporters for ions).',
      }[level] ?? '',
      equations:       ['π = iMRT', 'σ = 1 - C_solute/C_solvent'],
      level,
      relatedConcepts: ['osmosis', 'osmotic pressure', 'selective permeability'],
    }
  }

  // Default diffusion explanation
  const concentration = `${leftC} left / ${rightC} right`
  return {
    headline: 'Why do particles diffuse?',
    body: {
      beginner:    `Particles are constantly moving randomly due to thermal energy. When there are more on one side (${concentration} right now), more random movements happen to cross toward the lower-concentration side. It's not that particles "want" to move — it's pure statistics.`,
      ap:          `Diffusion is driven by the concentration gradient ΔC = ${deltaC} particles. Fick's First Law: J = -D·(ΔC/Δx). The high-concentration side has more particles hitting the membrane per unit time, so net crossings flow from left to right until ΔC = 0.`,
      engineering: `Each particle executes a random walk: position update Δx = √(2D·Δt)·ξ where ξ~N(0,1). The apparent directional drift emerges statistically from asymmetric particle density at the membrane. No individual particle "knows" about the gradient — the gradient manifests in ensemble behavior.`,
      research:    `The macroscopic Fick's law J = -D∇C emerges from the microscopic Langevin equation ẋ = √(2D)·W(t) where W(t) is white noise (Wiener process). The Fokker-Planck equation governing the probability density P(x,t): ∂P/∂t = D∇²P is identical in form to the diffusion equation.`,
    }[level] ?? '',
    equations:       ['J = -D·dC/dx', 'Δx = √(2Ddt)·ξ'],
    level,
    relatedConcepts: ['Fick\'s law', 'Brownian motion', 'concentration gradient'],
  }
}

// ---------- population dynamics domain handler ----------

function populationExplanation(
  question: string,
  context: SimulationContext,
  level: ExpertiseLevel
): Explanation {
  const q = question.toLowerCase()
  const prey  = f2(context.snapshot?.prey ?? (context.params.initialPrey as number) ?? 0)
  const pred  = f2(context.snapshot?.predators ?? (context.params.initialPredators as number) ?? 0)
  const alpha = f2(context.params.alpha as number)
  const beta  = f2(context.params.beta as number)
  const gamma = f2(context.params.gamma as number)
  const delta = f2(context.params.delta as number)
  const eqPrey = (context.params.delta as number) > 0 ? f2((context.params.gamma as number) / (context.params.delta as number)) : '—'
  const eqPred = (context.params.beta as number)  > 0 ? f2((context.params.alpha as number) / (context.params.beta as number))  : '—'

  const isLag        = q.match(/lag|peak|after|delay|behind|follow/)
  const isEquilibrium = q.match(/equilibri|balance|center|average|steady/)
  const isCarrying   = q.match(/carrying|capacity|logistic|limit|crowd/)
  const isExtinction = q.match(/extinct|die out|zero|collapse|crash/)
  const isDeathRate  = q.match(/death rate|raise.*predator|kill.*predator|paradox/)

  if (isLag) {
    return {
      headline: 'Why predators peak after prey',
      body: {
        beginner:    `Right now there are ${prey} prey and ${pred} predators. When prey are plentiful, predators eat well and slowly have more babies — but that takes time, so predators keep rising even after prey start dropping. That delay is why the predator peak always comes later.`,
        ap:          `The predator equation dy/dt = δxy − γy keeps growing while prey x stays high. Predators only stop increasing once δx falls below γ = ${gamma}, which happens after the prey peak. With current counts (prey ${prey}, predators ${pred}) this produces the classic quarter-cycle phase lag.`,
        engineering: `Linearizing about the equilibrium (${eqPrey}, ${eqPred}) yields imaginary eigenvalues ±i√(αγ) = ±i√(${alpha}·${gamma}), giving a 90° phase offset between the prey and predator oscillations — the lag is structural, not incidental.`,
        research:    `The Hopf-center structure of Lotka-Volterra forces a π/2 phase relationship between x(t) and y(t) in the linear regime; the conserved quantity constrains trajectories to closed orbits with fixed relative phase.`,
      }[level] ?? '',
      equations: ['dy/dt = δxy − γy', 'lag ≈ quarter cycle'],
      level,
      relatedConcepts: ['predator-prey', 'phase lag', 'oscillation'],
    }
  }

  if (isDeathRate || isEquilibrium) {
    return {
      headline: 'The equilibrium point and the death-rate paradox',
      body: {
        beginner:    `The populations circle around a balance point. Right now that balance is about ${eqPrey} prey and ${eqPred} predators. Surprisingly, if predators die faster, the AVERAGE number of prey goes UP, because there's less hunting pressure.`,
        ap:          `Equilibrium sits at (γ/δ, α/β) = (${eqPrey}, ${eqPred}). The time-averaged prey population equals γ/δ, so raising the predator death rate γ = ${gamma} actually raises average prey — the counterintuitive Lotka-Volterra paradox.`,
        engineering: `Setting dx/dt = dy/dt = 0 gives the fixed point (γ/δ, α/β) = (${eqPrey}, ${eqPred}). Period-averaging the equations shows ⟨x⟩ = γ/δ and ⟨y⟩ = α/β exactly — each mean depends only on the OTHER species' parameters.`,
        research:    `The neutrally stable center at (γ/δ, α/β) means the orbit-averaged densities are parameter-fixed. This underlies pesticide-induced pest resurgence: increasing predator mortality raises mean prey abundance.`,
      }[level] ?? '',
      equations: ['x* = γ/δ', 'y* = α/β', `(${eqPrey}, ${eqPred})`],
      level,
      relatedConcepts: ['equilibrium', 'stability', 'averaging'],
    }
  }

  if (isCarrying) {
    return {
      headline: 'Carrying capacity and logistic growth',
      body: {
        beginner:    'Carrying capacity is the most prey the environment can support. When you turn it on, prey growth slows as they get crowded, which can calm the wild boom-and-bust cycles into a steadier balance.',
        ap:          'Adding a logistic term makes prey growth αx(1 − x/K). This introduces damping, so the closed Lotka-Volterra orbits become an inward spiral toward a stable equilibrium rather than endless cycles.',
        engineering: 'The logistic modification αx(1−x/K) − βxy converts the neutrally-stable center into an asymptotically stable spiral (eigenvalues gain negative real parts). The system now has a true attractor rather than a continuum of closed orbits.',
        research:    'The Rosenzweig-MacArthur extension with prey self-limitation shifts the Jacobian eigenvalues into the left half-plane, replacing the conservative center with a damped focus — and, with a Type-II response, can produce limit cycles (the paradox of enrichment).',
      }[level] ?? '',
      equations: ['dx/dt = αx(1 − x/K) − βxy'],
      level,
      relatedConcepts: ['logistic growth', 'carrying capacity', 'stability'],
    }
  }

  if (isExtinction) {
    return {
      headline: 'Can a population go extinct here?',
      body: {
        beginner:    `In this ideal model the populations never quite hit zero — they swing low (currently prey ${prey}, predators ${pred}) and bounce back. Real ecosystems add randomness that can push a low population to true extinction.`,
        ap:          'The pure Lotka-Volterra model has closed orbits that approach but never reach zero, so neither species goes extinct analytically. Numerical error or added noise can break this idealization at very low densities.',
        engineering: 'Because trajectories are closed level sets of the conserved quantity, x and y stay strictly positive. However, when populations dip to O(1) individuals, the continuous ODE is a poor model — discrete stochastic effects dominate and extinction becomes possible.',
        research:    'The deterministic model is structurally unstable: any stochastic perturbation (demographic noise) makes the boundary x=0 or y=0 absorbing, so mean-time-to-extinction becomes finite despite the deterministic center.',
      }[level] ?? '',
      equations: ['x, y > 0 for all t (deterministic)'],
      level,
      relatedConcepts: ['extinction', 'stochasticity', 'stability'],
    }
  }

  // Default: what is a predator-prey cycle
  return {
    headline: 'Predator-prey cycles',
    body: {
      beginner:    `Prey (${prey}) and predators (${pred}) are locked in a loop: lots of prey feeds a predator boom, the predators eat the prey down, then predators starve and decline, letting prey recover — and it repeats.`,
      ap:          `This is the Lotka-Volterra model: dx/dt = αx − βxy and dy/dt = δxy − γy. With α=${alpha}, β=${beta}, γ=${gamma}, δ=${delta}, the populations orbit the equilibrium (${eqPrey}, ${eqPred}) in sustained cycles.`,
      engineering: `The coupled ODEs dx/dt = αx − βxy, dy/dt = δxy − γy conserve V = δx − γ ln x + βy − α ln y, so orbits are closed level curves. RK4 preserves these; Euler injects energy and spirals outward — visible in the phase portrait.`,
      research:    `Lotka-Volterra is the canonical conservative population model. Its first integral defines a foliation of the positive quadrant by closed orbits around the center (γ/δ, α/β); it is the ecological analogue of an undamped nonlinear oscillator.`,
    }[level] ?? '',
    equations: ['dx/dt = αx − βxy', 'dy/dt = δxy − γy'],
    level,
    relatedConcepts: ['Lotka-Volterra', 'oscillation', 'equilibrium'],
  }
}

// ---------- enzyme kinetics domain handler ----------

function enzymeExplanation(
  question: string,
  context: SimulationContext,
  level: ExpertiseLevel
): Explanation {
  const q = question.toLowerCase()
  const s     = f2(context.snapshot?.substrate ?? (context.params.substrateConc as number) ?? 0)
  const rate  = f3(context.snapshot?.rate ?? 0)
  const vmax  = f2((context.params.vmax as number) ?? 0)
  const km    = f2((context.params.apparentKm as number) ?? (context.params.km as number) ?? 0)
  const enzyme = f2(context.params.enzymeConc as number)
  const inhType = (context.params.inhibitorType as string) ?? 'none'

  const isSaturation = q.match(/saturat|level off|plateau|maximum|ceiling|flat|keep rising/)
  const isVmax       = q.match(/vmax|maximum rate|top speed|double.*enzyme|enzyme conc/)
  const isKm         = q.match(/\bkm\b|half|affinity|michaelis/)
  const isInhibition = q.match(/inhibit|competit|noncompet|block|poison/)
  const isLineweaver = q.match(/lineweaver|burk|double recipro|1\/v/)

  if (isInhibition || inhType !== 'none') {
    const competitive = inhType === 'competitive' || q.includes('competit')
    return {
      headline: competitive ? 'Competitive inhibition' : 'Non-competitive inhibition',
      body: {
        beginner:    competitive
          ? 'A competitive inhibitor looks like the substrate and fights for the same spot on the enzyme. Add enough real substrate and it wins the competition, so the top speed (Vmax) is still reached — but you need more substrate to get there.'
          : 'A non-competitive inhibitor sticks to a different part of the enzyme and jams it no matter what. Extra substrate cannot fix this, so the top speed (Vmax) drops.',
        ap:          competitive
          ? `Competitive inhibitors raise apparent Km to ${km} mM while Vmax (${vmax} mM/s) stays fixed. Saturating substrate out-competes the inhibitor. On Lineweaver-Burk the y-intercept (1/Vmax) is unchanged; the slope steepens.`
          : `Non-competitive inhibitors lower apparent Vmax to ${vmax} mM/s while Km (${km} mM) is unchanged. Substrate cannot displace them. On Lineweaver-Burk the x-intercept (−1/Km) is unchanged; the y-intercept rises.`,
        engineering: competitive
          ? `Km_app = Km(1+[I]/Ki), Vmax fixed. The inhibitor competes for the active site, so as [S]→∞ the ES fraction →1 and full Vmax is recovered. LB lines pivot about a common 1/Vmax intercept.`
          : `Vmax_app = Vmax/(1+[I]/Ki), Km fixed. The inhibitor binds an allosteric site independent of substrate occupancy, so no amount of [S] restores Vmax. LB lines share the −1/Km intercept.`,
        research:    competitive
          ? 'Pure competitive inhibition: α = 1+[I]/Ki multiplies Km, α′ = 1. Secondary (Dixon) replots of slope vs [I] give Ki.'
          : 'Pure non-competitive inhibition (α = α′ = 1+[I]/Ki) scales Vmax without altering Km; mixed inhibition arises when α ≠ α′.',
      }[level] ?? '',
      equations: competitive ? ['Km_app = Km(1+[I]/Ki)', 'Vmax unchanged'] : ['Vmax_app = Vmax/(1+[I]/Ki)', 'Km unchanged'],
      level,
      relatedConcepts: ['inhibition', 'Vmax', 'Km', 'Lineweaver-Burk'],
    }
  }

  if (isLineweaver) {
    return {
      headline: 'Reading the Lineweaver-Burk plot',
      body: {
        beginner:    'The Lineweaver-Burk plot flips the curve into a straight line by plotting 1/rate against 1/substrate. A straight line is easier to read exact values from than a curve.',
        ap:          `Lineweaver-Burk: 1/v = (Km/Vmax)(1/[S]) + 1/Vmax. The y-intercept is 1/Vmax (currently 1/${vmax}) and the x-intercept is −1/Km. Inhibitors shift these intercepts in diagnostic ways.`,
        engineering: `The double-reciprocal linearization 1/v = (Km/Vmax)(1/[S]) + 1/Vmax has slope Km/Vmax and intercept 1/Vmax. It over-weights low-[S] noise, so modern practice prefers non-linear regression — but it remains the clearest teaching diagnostic for inhibition type.`,
        research:    'The Lineweaver-Burk transform is statistically biased (error amplification at low [S]); Eadie-Hofstee or Hanes-Woolf are preferable, though all three are superseded by direct non-linear fitting of the Michaelis-Menten equation.',
      }[level] ?? '',
      equations: ['1/v = (Km/Vmax)(1/[S]) + 1/Vmax'],
      level,
      relatedConcepts: ['Lineweaver-Burk', 'Vmax', 'Km'],
    }
  }

  if (isVmax) {
    return {
      headline: 'Vmax and enzyme amount',
      body: {
        beginner:    `Vmax is the fastest the reaction can go — right now about ${vmax} mM/s. It depends on how much enzyme you have (${enzyme} mM): double the enzyme and Vmax doubles, because there are twice as many workers.`,
        ap:          `Vmax = kcat·[E]_total = ${vmax} mM/s. It scales linearly with enzyme concentration (${enzyme} mM). Km, however, is independent of [E] — it reflects enzyme-substrate affinity, not amount.`,
        engineering: `Vmax = kcat·[E]_total ⇒ ∂Vmax/∂[E] = kcat. Doubling [E] rescales the v-vs-[S] hyperbola vertically while its half-saturation point Km is invariant, since Km = (k₋₁+kcat)/k₁ contains no [E] term.`,
        research:    'Vmax is an extensive property (∝ [E]_total); kcat = Vmax/[E]_total is the intensive turnover number. Km is a ratio of microscopic rate constants and independent of enzyme loading.',
      }[level] ?? '',
      equations: ['Vmax = kcat·[E]_total', `Vmax = ${vmax} mM/s`],
      level,
      relatedConcepts: ['Vmax', 'kcat', 'enzyme concentration'],
    }
  }

  if (isKm) {
    return {
      headline: 'What Km means',
      body: {
        beginner:    `Km (${km} mM) is the substrate level where the enzyme runs at half its top speed. A low Km means the enzyme grabs substrate easily; a high Km means it needs a lot of substrate to get going.`,
        ap:          `Km = ${km} mM is the substrate concentration giving v = Vmax/2. It measures apparent affinity: lower Km = higher affinity. At [S] = ${s} mM the enzyme is running at v = ${rate} mM/s.`,
        engineering: `Km = (k₋₁+kcat)/k₁. It equals [S] at half-Vmax and characterizes the enzyme-substrate pair. Specificity is better captured by kcat/Km, the pseudo-second-order rate constant for E+S at low substrate.`,
        research:    'Km approximates the dissociation constant only when kcat ≪ k₋₁ (rapid equilibrium). The specificity constant kcat/Km is diffusion-limited at its ceiling (~10⁸–10⁹ M⁻¹s⁻¹).',
      }[level] ?? '',
      equations: ['v = Vmax/2 at [S] = Km', `Km = ${km} mM`],
      level,
      relatedConcepts: ['Km', 'affinity', 'specificity'],
    }
  }

  // Default / saturation
  void isSaturation
  return {
    headline: 'Why the reaction rate saturates',
    body: {
      beginner:    `Each enzyme handles one substrate at a time. With [S] = ${s} mM the rate is ${rate} mM/s. As you add more substrate the enzymes get busier until they're all occupied — then the rate maxes out at Vmax (${vmax} mM/s) and can't rise further.`,
      ap:          `The Michaelis-Menten rate law v = Vmax·[S]/(Km+[S]) gives v = ${rate} mM/s at [S] = ${s} mM. As [S] ≫ Km = ${km} mM, v → Vmax = ${vmax} mM/s. The plateau reflects a fixed, saturable enzyme pool.`,
      engineering: `Under the steady-state (Briggs-Haldane) approximation d[ES]/dt ≈ 0, v = kcat[E]_total[S]/(Km+[S]). At high [S] essentially all enzyme is ES, so v → Vmax. Half-saturation occurs at [S] = Km = ${km} mM.`,
      research:    `The Michaelis-Menten hyperbola is the steady-state solution of the E+S⇌ES→E+P scheme. Saturation is the signature of a finite catalyst pool; deviations (sigmoidal v-[S]) indicate cooperativity beyond the single-site model.`,
    }[level] ?? '',
    equations: ['v = Vmax·[S]/(Km+[S])', `Vmax = ${vmax} mM/s`],
    level,
    relatedConcepts: ['saturation', 'Michaelis-Menten', 'Vmax', 'Km'],
  }
}

// ---------- projectile motion domain handler ----------

function projectileExplanation(
  question: string,
  context: SimulationContext,
  level: ExpertiseLevel
): Explanation {
  const q = question.toLowerCase()
  const angle = f2(context.params.launchAngle as number)
  const speed = f2(context.params.launchSpeed as number)
  const g     = f2(context.params.gravity as number)
  const drag  = (context.params.airResistance as string) === 'on'
  const range = f2(context.snapshot?.range ?? 0)

  const isOptimal = q.match(/optimal|45|best angle|max.*range|farthest|furthest/)
  const isDrag    = q.match(/air|drag|resistance|wind/)
  const isGravity = q.match(/gravity|moon|planet|mars|weaker|stronger/)
  const isParabola = q.match(/parabola|shape|curve|why.*arc/)
  const isHeight  = q.match(/height|high|apex|top|peak/)

  if (isOptimal) {
    return {
      headline: 'Why 45° maximizes range',
      body: {
        beginner:    `At 45° you balance going forward with staying in the air. Right now you're at ${angle}°. Too flat and it lands fast; too steep and it just goes up. 45° is the sweet spot for maximum distance (with no air resistance).`,
        ap:          `Range R = v₀²sin(2θ)/g is maximized when sin(2θ)=1, i.e. θ=45°. With v₀=${speed} m/s and g=${g} m/s², complementary angles like 30° and 60° give equal ranges because sin(2θ) is symmetric about 45°.`,
        engineering: `Maximizing R(θ)=v₀²sin(2θ)/g gives dR/dθ = 2v₀²cos(2θ)/g = 0 ⇒ θ=45° (drag-free). With drag the optimum drops below 45° since quadratic air resistance penalizes the longer, faster flights of higher launches.`,
        research:    `The drag-free range is an extremal problem with the analytic optimum at π/4. Introducing quadratic drag breaks the closed-form symmetry; the optimal angle becomes a monotone-decreasing function of the drag parameter ρCdA/m.`,
      }[level] ?? '',
      equations: ['R = v₀²·sin(2θ)/g', 'θ_opt = 45° (no drag)'],
      level,
      relatedConcepts: ['range', 'launch angle', 'kinematics'],
    }
  }

  if (isDrag) {
    return {
      headline: 'How air resistance changes the flight',
      body: {
        beginner:    drag
          ? 'Air resistance pushes back against the ball, so it doesn\'t go as far or as high as it would in a vacuum. The grey dashed curve shows the no-air path for comparison — the real path falls short.'
          : 'Air resistance is currently OFF, so the path is a perfect symmetric parabola. Turn it on to see the arc become lopsided and shorter.',
        ap:          `Drag force F = ½ρCdA·v² always opposes velocity, so it removes energy throughout the flight. The trajectory becomes asymmetric — steeper on descent — and the range falls below the no-drag prediction R = v₀²sin(2θ)/g.`,
        engineering: `With F_drag = ½ρCdA|v|²v̂, the equations of motion are nonlinear and coupled: a_x = −(k/m)|v|v_x, a_y = −g −(k/m)|v|v_y, k = ½ρCdA. No closed form exists; RK4 integrates it. Terminal velocity is √(2mg/ρCdA).`,
        research:    `Quadratic drag renders the ODE non-integrable in elementary functions. The descent asymmetry arises because drag couples to instantaneous speed, which differs between ascending and descending legs at equal heights.`,
      }[level] ?? '',
      equations: ['F_drag = ½ρCd A v²', 'v_terminal = √(2mg/ρCdA)'],
      level,
      relatedConcepts: ['air resistance', 'drag', 'terminal velocity'],
    }
  }

  if (isGravity) {
    return {
      headline: 'How gravity changes range',
      body: {
        beginner:    `Gravity is set to ${g} m/s². Weaker gravity keeps the projectile in the air longer, so it flies much farther. On the Moon (1.62) the same launch goes about six times farther than on Earth (9.81).`,
        ap:          `Range is inversely proportional to g: R = v₀²sin(2θ)/g. At g=${g} m/s², halving gravity doubles the range. Moon vs Earth gives a ratio of 9.81/1.62 ≈ 6.1× farther on the Moon.`,
        engineering: `Since R ∝ 1/g and flight time t = 2v₀sinθ/g ∝ 1/g in the drag-free case, reducing g scales both linearly. Current g=${g} m/s². Note: with drag, the 1/g scaling is only approximate because slower descent changes drag accumulation.`,
        research:    `In the conservative limit the trajectory is scale-covariant under g → λg with R → R/λ. This exact inverse scaling is broken once dissipative (drag) terms enter the dynamics.`,
      }[level] ?? '',
      equations: ['R ∝ 1/g', 'R_moon/R_earth ≈ 6'],
      level,
      relatedConcepts: ['gravity', 'range', 'flight time'],
    }
  }

  if (isHeight) {
    return {
      headline: 'Maximum height of the arc',
      body: {
        beginner:    `The projectile rises until its upward motion runs out, then falls. With a ${angle}° launch at ${speed} m/s, higher angles reach greater height but less distance.`,
        ap:          `Max height H = v₀²sin²θ/(2g). Only the vertical velocity component v₀sinθ matters for height. At the apex the vertical velocity is zero while horizontal velocity is unchanged (no drag).`,
        engineering: `H = (v₀sinθ)²/(2g) from energy conservation ½m(v₀sinθ)² = mgH. The apex is where v_y=0; with drag the apex is lower and reached sooner than this drag-free value.`,
        research:    `The apex condition v_y=0 partitions the trajectory; in the drag-free case it coincides with the range midpoint by symmetry, a symmetry lost under velocity-dependent dissipation.`,
      }[level] ?? '',
      equations: ['H = v₀²sin²θ/(2g)'],
      level,
      relatedConcepts: ['max height', 'apex', 'kinematics'],
    }
  }

  // Default / parabola
  void isParabola
  return {
    headline: 'Why the path is a parabola',
    body: {
      beginner:    `The projectile moves at a steady sideways speed while gravity pulls it down faster and faster. Combining steady horizontal motion with speeding-up vertical fall traces out a parabola. Current range: ${range} m.`,
      ap:          `Horizontal: x = v₀cosθ·t (constant velocity). Vertical: y = v₀sinθ·t − ½gt² (constant acceleration). Eliminating t gives y as a quadratic in x — a parabola. Launch: ${speed} m/s at ${angle}°.`,
      engineering: `Independence of the orthogonal axes (no drag) yields x linear in t and y quadratic in t; eliminating t gives y(x) = x·tanθ − gx²/(2v₀²cos²θ), a downward parabola. Drag couples the axes and breaks the exact parabola.`,
      research:    `The parabolic trajectory is the projection of uniformly accelerated motion onto the plane; it is exact only for uniform g and zero drag, i.e. a flat-Earth conservative field.`,
    }[level] ?? '',
    equations: ['x = v₀cosθ·t', 'y = v₀sinθ·t − ½gt²'],
    level,
    relatedConcepts: ['parabola', 'kinematics', 'projectile'],
  }
}

// ---------- pendulum domain handler ----------

function pendulumExplanation(
  question: string,
  context: SimulationContext,
  level: ExpertiseLevel
): Explanation {
  const q = question.toLowerCase()
  const length = f2(context.params.length as number)
  const g      = f2(context.params.gravity as number)
  const angle  = f2(context.params.initialAngle as number)
  const damping = (context.params.damping as number) ?? 0
  const period = f3((context.params.periodTheory as number) ?? 0)
  const measured = f3(context.snapshot?.periodMeasured ?? 0)

  const isMass      = q.match(/mass|weight|heavy|bob/)
  const isPeriod    = q.match(/period|time|how long|frequency|formula/)
  const isSmallAngle = q.match(/small angle|large angle|formula.*fail|longer than|breakdown|approximation/)
  const isEnergy    = q.match(/energy|kinetic|potential|conserv/)
  const isDamping   = q.match(/damp|dying|slow|decay|stop|friction/)
  const isResonance = q.match(/resonance|driv|amplitude.*grow|natural freq/)

  if (isMass) {
    return {
      headline: 'Why mass does not affect the period',
      body: {
        beginner:    `A heavier bob is pulled harder by gravity, but it also resists speeding up more — the two effects cancel exactly. So changing the mass doesn't change the period (currently about ${period} s).`,
        ap:          `T = 2π√(L/g) has no mass term. Gravity's restoring torque ∝ m and the rotational inertia ∝ m, so mass cancels — the same reason all objects fall at the same rate. With L=${length} m and g=${g} m/s², T = ${period} s regardless of mass.`,
        engineering: `In mL²θ̈ = −mgL sinθ, mass cancels to give θ̈ = −(g/L)sinθ. The undamped, undriven period is therefore mass-independent; mass only matters once you introduce a mass-independent damping force or drive.`,
        research:    `Mass-independence is the pendulum expression of the weak equivalence principle: inertial and gravitational mass appear identically and cancel in the equation of motion.`,
      }[level] ?? '',
      equations: ['T = 2π√(L/g)', 'mass cancels'],
      level,
      relatedConcepts: ['period', 'mass independence', 'equivalence principle'],
    }
  }

  if (isSmallAngle) {
    return {
      headline: 'When the small-angle formula breaks down',
      body: {
        beginner:    `The simple formula only works for small swings. At your ${angle}° release, the real period (${measured} s) runs a bit longer than the formula predicts (${period} s), because the pushback is gentler than the formula assumes.`,
        ap:          `The formula T = 2π√(L/g) uses sinθ ≈ θ. Since sinθ < θ, the true restoring force is weaker at large angles, so the real period grows. At ${angle}° you can see measured ${measured} s vs theory ${period} s.`,
        engineering: `The exact period is T = 4√(L/g)·K(sin(θ₀/2)) with K the complete elliptic integral. Series: T ≈ 2π√(L/g)(1 + θ₀²/16 + 11θ₀⁴/3072 + ...). At θ₀=${angle}° the leading correction already deviates measurably from the linear result.`,
        research:    `The anharmonicity of the −sinθ potential makes the period amplitude-dependent (isochronism fails). The elliptic-integral form is exact; only the θ→0 limit recovers simple harmonic motion.`,
      }[level] ?? '',
      equations: ['T ≈ 2π√(L/g)(1 + θ₀²/16 + …)'],
      level,
      relatedConcepts: ['small-angle approximation', 'period', 'anharmonicity'],
    }
  }

  if (isDamping || (damping > 0 && q.match(/why/))) {
    return {
      headline: 'Why the swing dies down',
      body: {
        beginner:    'Damping acts like friction or air drag, stealing a little energy each swing. The amplitude shrinks over time until the pendulum settles at the bottom.',
        ap:          `The damping term −(b/mL²)θ̇ removes energy proportional to speed, so the amplitude decays roughly exponentially. On the θ-vs-time graph you see a shrinking envelope; total energy falls instead of staying flat.`,
        engineering: `With b=${damping}, the linearized system θ̈ + (b/mL²)θ̇ + (g/L)θ = 0 is a damped oscillator. For light damping it is underdamped (decaying sinusoid); the phase portrait spirals inward toward the origin.`,
        research:    `Damping breaks energy conservation; the phase-space area contracts at rate −b/mL² (the divergence of the flow), so trajectories spiral to the fixed point — a dissipative focus.`,
      }[level] ?? '',
      equations: ['θ̈ + (b/mL²)θ̇ + (g/L)sinθ = 0'],
      level,
      relatedConcepts: ['damping', 'energy loss', 'phase portrait'],
    }
  }

  if (isResonance) {
    return {
      headline: 'Resonance and the natural frequency',
      body: {
        beginner:    'If you push the swing at just the right rhythm — its natural rhythm — the swings get bigger and bigger. Push at the wrong rate and you fight the motion.',
        ap:          `Resonance occurs when the drive frequency matches the natural frequency f₀ = √(g/L)/(2π). With L=${length} m and g=${g} m/s², driving near f₀ pumps energy in phase with the motion, building large amplitude.`,
        engineering: `The driven damped pendulum θ̈ + (b/mL²)θ̇ + (g/L)sinθ = (A/L)cos(ω_d t) peaks in amplitude when ω_d ≈ ω₀ = √(g/L). At resonance the phase portrait settles into a large limit cycle where drive input balances damping loss.`,
        research:    `Resonance is the amplitude maximum of the frequency-response function; for the nonlinear pendulum it also exhibits amplitude-dependent frequency pulling and, at strong drive, period-doubling routes to chaos.`,
      }[level] ?? '',
      equations: ['f₀ = √(g/L)/(2π)'],
      level,
      relatedConcepts: ['resonance', 'natural frequency', 'driven oscillator'],
    }
  }

  if (isEnergy) {
    return {
      headline: 'Energy trade-off in the swing',
      body: {
        beginner:    'At the bottom of the swing the pendulum moves fastest — all its energy is motion (kinetic). At the top of each swing it stops for an instant — all energy is stored as height (potential). They trade back and forth.',
        ap:          `KE = ½mL²ω² and PE = mgL(1−cosθ) trade off so that total stays constant (without damping). The energy bars beside the scene show this exchange; the Energy-vs-Time graph's total line is flat.`,
        engineering: `The Hamiltonian H = ½mL²ω² + mgL(1−cosθ) is conserved for the undamped, undriven pendulum. RK4 keeps the total-energy trace flat; damping or drive makes H time-dependent.`,
        research:    `The undamped pendulum is an integrable Hamiltonian system; its closed phase-space orbits are level sets of H, which is exactly the conserved total energy.`,
      }[level] ?? '',
      equations: ['KE = ½mL²ω²', 'PE = mgL(1−cosθ)'],
      level,
      relatedConcepts: ['energy conservation', 'kinetic energy', 'potential energy'],
    }
  }

  // Default / period
  void isPeriod
  return {
    headline: 'What determines the period',
    body: {
      beginner:    `The pendulum's period — the time for one full swing — depends only on its length (${length} m) and gravity (${g} m/s²), not on how heavy it is or (for small swings) how far you pull it. Right now that's about ${period} s.`,
      ap:          `T = 2π√(L/g) = ${period} s. Only length and gravity set the period for small angles. A longer pendulum or weaker gravity gives a slower swing; mass and (small) amplitude don't matter.`,
      engineering: `From θ̈ = −(g/L)sinθ, the small-angle limit gives simple harmonic motion with ω₀ = √(g/L) and T = 2π√(L/g) = ${period} s. Large amplitude introduces an elliptic-integral correction that lengthens T.`,
      research:    `The period is set by the curvature of the potential at the equilibrium (ω₀² = g/L) in the harmonic limit; beyond it the full nonlinear −sinθ potential makes T amplitude-dependent.`,
    }[level] ?? '',
    equations: ['T = 2π√(L/g)', `T = ${period} s`],
    level,
    relatedConcepts: ['period', 'length', 'gravity'],
  }
}

// ---------- dynamics (Newton's laws) domain handler ----------

function dynamicsExplanation(
  question: string,
  context: SimulationContext,
  level: ExpertiseLevel
): Explanation {
  const q = question.toLowerCase()
  const mass    = f2(context.params.mass as number)
  const force   = f2(context.params.appliedForce as number)
  const muS     = f2(context.params.muStatic as number)
  const muK     = f2(context.params.muKinetic as number)
  const incline = f2(context.params.inclineAngle as number)
  const a       = f2(context.snapshot?.acceleration ?? 0)
  const net     = f2(context.snapshot?.netForce ?? 0)
  const scenario = (context.params.scenario as string) ?? 'block'
  const mode    = (context.params.frictionMode as string) ?? 'none'

  const isAtwood   = scenario === 'atwood' || q.match(/atwood|pulley|two mass|connected/)
  const isFriction = q.match(/friction|static|kinetic|slide|slip|move|stuck/)
  const isFBD      = q.match(/free.?body|fbd|diagram|force vector|read.*force|arrow/)
  const isSecondLaw = q.match(/second law|f ?= ?ma|double.*mass|acceleration.*mass/)
  const isIncline  = q.match(/incline|ramp|slope|angle/)

  if (isAtwood) {
    return {
      headline: 'The Atwood machine',
      body: {
        beginner:    'Two weights hang over a pulley connected by a string. The heavier one pulls the lighter one up. Because they share the string, they move together — the extra weight of the heavier side drives the whole system.',
        ap:          'Writing Newton\'s second law for each mass and eliminating the tension gives a = (m₂−m₁)g/(m₁+m₂). The acceleration is always less than g because both masses must be accelerated, and the tension is T = 2m₁m₂g/(m₁+m₂).',
        engineering: 'For the two blocks: T − m₁g = m₁a and m₂g − T = m₂a. Adding eliminates T → (m₂−m₁)g = (m₁+m₂)a, so a = (m₂−m₁)g/(m₁+m₂), T = 2m₁m₂g/(m₁+m₂). Equal masses give a = 0 (equilibrium). The simulation\'s numerical a matches this analytical value.',
        research:    'The Atwood machine is a classic constrained two-body system; the string constraint couples the accelerations (equal magnitude, opposite sign), reducing two second-order ODEs to one with a = (m₂−m₁)g/(m₁+m₂).',
      }[level] ?? '',
      equations: ['a = (m₂−m₁)g/(m₁+m₂)', 'T = 2m₁m₂g/(m₁+m₂)'],
      level,
      relatedConcepts: ['Newton\'s second law', 'tension', 'connected objects'],
    }
  }

  if (isFriction) {
    return {
      headline: mode === 'static' ? 'Why the block isn\'t moving' : mode === 'kinetic' ? 'Why the block is sliding' : 'Static vs. kinetic friction',
      body: {
        beginner:    'Friction resists sliding. A block stays put until you push hard enough to overcome it; once it\'s moving, friction still pushes back but usually a little less, so it keeps sliding more easily than it started.',
        ap:          `Static friction adjusts up to a maximum of μₛN to keep the block still; the block only moves once the applied drive exceeds μₛN (here μₛ = ${muS}). Once sliding, kinetic friction μₖN opposes the velocity (μₖ = ${muK}). Because μₖ < μₛ, the resisting force drops the instant it breaks free.`,
        engineering: `Static friction is a constraint force bounded by μₛN (μₛ = ${muS}); kinetic friction is μₖN opposing velocity (μₖ = ${muK}). The inequality μₖ < μₛ produces stick-slip and a discontinuous drop in friction at the onset of motion. Current mode: ${mode}.`,
        research:    'The Coulomb friction model is set-valued at zero velocity (static friction ∈ [−μₛN, μₛN]) and single-valued for sliding (−μₖN·sign(v)), making the equation of motion a differential inclusion rather than a smooth ODE.',
      }[level] ?? '',
      equations: ['f_s ≤ μₛN', 'f_k = μₖN', 'μₖ < μₛ'],
      level,
      relatedConcepts: ['friction', 'normal force', 'Newton\'s laws'],
    }
  }

  if (isFBD) {
    return {
      headline: 'Reading the free-body diagram',
      body: {
        beginner:    'Each arrow is a force on the block: weight pulls down, the normal force pushes up from the surface, your applied force pushes the way you set it, and friction opposes sliding. The violet "net force" arrow is all of them added together — it points the way the block accelerates.',
        ap:          `A free-body diagram shows every force as a vector: weight (mg, down), normal (perpendicular to the surface), applied force, and friction (along the surface, opposing motion). Their vector sum is the net force (${net} N here), and a = F_net/m gives the acceleration (${a} m/s²).`,
        engineering: 'The FBD isolates the body and represents each interaction as a vector. Summing components along and perpendicular to the surface: perpendicular gives the normal force (N = mg cosθ − F sin(φ−θ)); parallel gives the net driving force that, minus friction, equals ma.',
        research:    'The free-body diagram is the graphical statement of the momentum principle for a single body: ΣF = dp/dt. Correct axis choice (along/perpendicular to constraints) decouples the equations.',
      }[level] ?? '',
      equations: ['ΣF = ma', 'toggle each arrow to isolate a force'],
      level,
      relatedConcepts: ['free-body diagram', 'net force', 'Newton\'s second law'],
    }
  }

  if (isIncline) {
    return {
      headline: 'Forces on an incline',
      body: {
        beginner:    `On a ramp, gravity still points straight down, but only part of it pulls the block down the slope. The steeper the ramp, the bigger that part, so the block accelerates more.`,
        ap:          `On an incline of angle θ = ${incline}°, split gravity into components: mg sinθ down the slope and mg cosθ into the surface. The normal force balances the perpendicular part (N = mg cosθ), and mg sinθ (minus friction) drives the motion.`,
        engineering: `Choosing axes along and perpendicular to the incline (θ = ${incline}°): perpendicular balance gives N = mg cosθ − F sin(φ−θ); parallel gives ma = F cos(φ−θ) − mg sinθ − f. This axis choice diagonalizes the constraint.`,
        research:    'The incline problem is the canonical demonstration of choosing a coordinate basis aligned with the constraint surface so the normal force does no work and drops out of the tangential equation.',
      }[level] ?? '',
      equations: ['N = mg cosθ', 'F_∥ = mg sinθ'],
      level,
      relatedConcepts: ['incline', 'components', 'normal force'],
    }
  }

  // Default / second law
  void isSecondLaw
  return {
    headline: 'Newton\'s second law: F = ma',
    body: {
      beginner:    `The block speeds up because of a net force. With ${force} N pushing a ${mass} kg block, the acceleration is a = F/m = ${a} m/s². Double the mass and the same force gives half the acceleration.`,
      ap:          `Newton's second law: a = F_net/m. The net force here is ${net} N on ${mass} kg, giving a = ${a} m/s². Acceleration is proportional to net force and inversely proportional to mass — the velocity-vs-time slope equals a.`,
      engineering: `a = F_net/m with F_net the vector sum of all forces. On a frictionless flat surface, only the horizontal applied component contributes; adding friction or an incline changes F_net but the law is unchanged. Current: F_net = ${net} N, m = ${mass} kg → a = ${a} m/s².`,
      research:    'ΣF = ma is the second axiom of Newtonian mechanics for constant mass; more generally ΣF = dp/dt. It is the linear-momentum balance that, with a force law, closes the equations of motion.',
    }[level] ?? '',
    equations: ['a = F_net / m', `a = ${a} m/s²`],
    level,
    relatedConcepts: ['Newton\'s second law', 'net force', 'mass'],
  }
}

// ---------- genetics (heredity + Hardy-Weinberg) domain handler ----------

function geneticsExplanation(
  question: string,
  context: SimulationContext,
  level: ExpertiseLevel
): Explanation {
  const q = question.toLowerCase()
  const subMode = (context.params.subMode as string) ?? 'punnett'
  const p     = f2(context.snapshot?.p ?? (context.params.initialP as number) ?? 0.5)
  const qFreq = f2(context.snapshot?.q ?? (1 - ((context.params.initialP as number) ?? 0.5)))
  const cross = (context.params.crossType as string) ?? 'monohybrid'
  const hasSelection = (context.params.fitnessAA as number) !== 1 || (context.params.fitnessAa as number) !== 1 || (context.params.fitnessaa as number) !== 1
  const smallPop = ((context.params.populationSize as number) ?? 500) < 100

  const isRatio      = q.match(/3:1|9:3:3:1|ratio|monohybrid|dihybrid|phenotype|genotype/)
  const isHWmeaning  = q.match(/p²|2pq|q²|genotype freq|equilibri|assumption|p2|2 ?pq|q2/)
  const isSelection  = q.match(/select|recessive.*eliminat|fitness|hard to remove|hide/)
  const isDrift      = q.match(/drift|small pop|erratic|random|fix|founder/)
  const isViolation  = q.match(/violat|which assumption|why.*chang|evolv/)

  if (subMode === 'punnett' || isRatio) {
    return {
      headline: cross === 'dihybrid' ? 'The 9:3:3:1 dihybrid ratio' : 'The 3:1 monohybrid ratio',
      body: {
        beginner:    cross === 'dihybrid'
          ? 'A dihybrid cross (AaBb × AaBb) tracks two traits at once. The 16 boxes give a 9:3:3:1 phenotype ratio — 9 show both dominant traits, 3 and 3 show one of each, and 1 shows both recessive.'
          : 'For Aa × Aa, the four boxes are AA, Aa, Aa, aa. One dominant allele is enough to show the dominant trait, so 3 boxes look dominant and 1 looks recessive — a 3:1 ratio.',
        ap:          cross === 'dihybrid'
          ? 'AaBb × AaBb assorts the two genes independently. Each gene gives a 3:1 ratio, and (3:1)×(3:1) = 9:3:3:1 for the two-trait phenotypes; the genotype ratio is 1:2:1:2:4:2:1:2:1 across nine genotypes.'
          : 'Aa × Aa gives a 1 AA : 2 Aa : 1 aa genotype ratio. Dominance collapses AA and Aa to one phenotype, giving 3 dominant : 1 recessive. Only aa (¼) is recessive.',
        engineering: 'Independent assortment makes the two-gene phenotype distribution the product of two independent Bernoulli(¾ dominant) marginals, hence 9:3:3:1. Genotypes follow the trinomial expansion (¼,½,¼) per locus.',
        research:    'Mendelian ratios are the marginal phenotype distribution under independent, unlinked loci with complete dominance; linkage or epistasis distorts them from the 9:3:3:1 baseline.',
      }[level] ?? '',
      equations: cross === 'dihybrid' ? ['9 : 3 : 3 : 1'] : ['3 : 1 (phenotype)', '1 : 2 : 1 (genotype)'],
      level,
      relatedConcepts: ['Punnett square', 'dominance', 'independent assortment'],
    }
  }

  if (isSelection) {
    return {
      headline: 'Why a recessive allele is hard to eliminate',
      body: {
        beginner:    `Selection removes individuals with the recessive trait (aa), so the recessive allele a becomes rarer. But it hides inside heterozygotes (Aa), which look dominant and aren't removed — so it can never be fully cleared out. Currently q = ${qFreq}.`,
        ap:          `Selection against aa lowers q (now ${qFreq}) each generation, but recessive alleles carried by heterozygotes (frequency 2pq) are shielded because Aa shows the dominant phenotype. As q shrinks, more of the remaining a alleles sit in heterozygotes, so selection becomes inefficient — q approaches but never reaches 0.`,
        engineering: `With w(aa) = 1−s, Δq ≈ −sq²(1−q)/(1−sq²). The q² factor means the response collapses as q→0 because homozygous recessives (q²) become vanishingly rare while the allele persists in heterozygotes (2pq). Current q = ${qFreq}.`,
        research:    'Purifying selection against a recessive deleterious allele has diminishing efficiency at low frequency (mutation-selection balance q̂ ≈ √(μ/s)), because the allele is mostly sequestered in heterozygous carriers.',
      }[level] ?? '',
      equations: ['Δq ≈ −s q²(1−q)', 'carriers: 2pq'],
      level,
      relatedConcepts: ['selection', 'heterozygote', 'allele frequency'],
    }
  }

  if (isDrift || (smallPop && q.match(/why/))) {
    return {
      headline: 'Genetic drift in small populations',
      body: {
        beginner:    'Genetic drift is random change in allele frequency just from chance. In a small population, luck has a big effect — an allele can disappear or take over even with no selection at all. In a large population these random effects average out.',
        ap:          'Each generation samples a finite set of alleles from the gene pool, so frequencies wander randomly (drift). The smaller the population, the bigger the random swings, and alleles can fix (reach 1) or be lost (reach 0) purely by chance.',
        engineering: 'The per-generation change in allele frequency from drift has standard deviation √(pq/2N), so it scales as 1/√N. Small N produces a fast random walk that hits the absorbing boundaries (fixation/loss); large N stays near the starting frequency.',
        research:    'Drift is the diffusion of allele frequency with variance pq/2N per generation (Wright-Fisher). Heterozygosity decays as (1−1/2N) per generation; expected time to fixation scales with N.',
      }[level] ?? '',
      equations: ['SD(Δp) = √(pq/2N)'],
      level,
      relatedConcepts: ['genetic drift', 'population size', 'fixation'],
    }
  }

  if (isViolation) {
    return {
      headline: 'Which Hardy-Weinberg assumption is violated?',
      body: {
        beginner:    'A population stays at Hardy-Weinberg equilibrium only if there is: no selection, no mutation, no migration, a very large population, and random mating. Break any one and the allele frequencies start to change — that\'s evolution.',
        ap:          `Hardy-Weinberg equilibrium requires all five assumptions. ${hasSelection ? 'Here selection (unequal fitness) is acting, ' : ''}${smallPop ? 'and the population is small (drift), ' : ''}so p (${p}) and q (${qFreq}) shift over generations rather than staying constant.`,
        engineering: 'The five assumptions (no selection, no mutation, no migration, infinite N, random mating) each map to a term that would perturb allele frequency. The Measurements panel flags exactly which are violated in the current run.',
        research:    'HW equilibrium is the fixed point of the allele-frequency recursion when all perturbing operators (selection, mutation, migration, drift, non-random mating) are identity; violating any breaks the invariance of p across generations.',
      }[level] ?? '',
      equations: ['p² + 2pq + q² = 1'],
      level,
      relatedConcepts: ['Hardy-Weinberg', 'equilibrium', 'evolution'],
    }
  }

  // Default / HW meaning
  void isHWmeaning
  return {
    headline: 'Hardy-Weinberg: p² + 2pq + q² = 1',
    body: {
      beginner:    `If nothing is disturbing a population, the allele frequencies p (${p}) and q (${qFreq}) stay put, and the genotype proportions are p² homozygous dominant, 2pq heterozygous, and q² homozygous recessive.`,
      ap:          `Hardy-Weinberg gives the genotype frequencies from the allele frequencies: AA = p² = ${f3((context.snapshot?.p ?? 0.5) ** 2)}, Aa = 2pq, aa = q². With p = ${p} and q = ${qFreq}, these sum to 1, and remain constant across generations only if all five assumptions hold.`,
      engineering: 'Under random mating, genotype frequencies are the binomial expansion (p+q)² = p² + 2pq + q². This is reached in one generation of random mating and persists absent selection, mutation, migration, or drift.',
      research:    'The Hardy-Weinberg law is the statement that, under the null model, genotype frequencies are the product measure of allele frequencies — a one-generation equilibrium that serves as the neutral baseline for detecting evolutionary forces.',
    }[level] ?? '',
    equations: ['p² + 2pq + q² = 1', `p = ${p}, q = ${qFreq}`],
    level,
    relatedConcepts: ['Hardy-Weinberg', 'genotype frequency', 'allele frequency'],
  }
}

// ---------- main service ----------

export class SmartStubAIService implements AIService {
  async explain(
    phenomenon: string,
    context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<Explanation> {
    await delay(350 + Math.random() * 200)
    const fn = CONCEPT_MAP[phenomenon] ?? generalExplanation
    const p = context.params as unknown as RotationalParams
    return fn(context.snapshot, p, level)
  }

  async answerWhy(
    question: string,
    context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<Explanation> {
    await delay(400 + Math.random() * 300)

    // Route to domain-appropriate responses
    if (context.simulationId === 'diffusion-osmosis') {
      return diffusionExplanation(question, context, level)
    }
    if (context.simulationId === 'population-dynamics') {
      return populationExplanation(question, context, level)
    }
    if (context.simulationId === 'enzyme-kinetics') {
      return enzymeExplanation(question, context, level)
    }
    if (context.simulationId === 'projectile-motion') {
      return projectileExplanation(question, context, level)
    }
    if (context.simulationId === 'pendulum') {
      return pendulumExplanation(question, context, level)
    }
    if (context.simulationId === 'dynamics') {
      return dynamicsExplanation(question, context, level)
    }
    if (context.simulationId === 'genetics') {
      return geneticsExplanation(question, context, level)
    }

    const p = context.params as unknown as RotationalParams
    const concept = detectConcept(question)
    if (concept === 'experiment') {
      const suggestion = experimentSuggestion(context.snapshot, p, level)
      return {
        headline: suggestion.title,
        body: `${suggestion.description}\n\nHypothesis: ${suggestion.hypothesis}`,
        level,
        relatedConcepts: ['torque', 'moment-of-inertia', 'angular-acceleration'],
      }
    }
    const fn = CONCEPT_MAP[concept] ?? generalExplanation
    return fn(context.snapshot, p, level)
  }

  // Streaming passthrough — yields the full body as one delta so panels can treat
  // SmartStub identically to the live Gemini stream.
  async *answerWhyStreaming(
    question: string,
    context: SimulationContext,
    level: ExpertiseLevel,
  ): AsyncGenerator<AIStreamChunk> {
    const explanation = await this.answerWhy(question, context, level)
    yield { delta: explanation.body, fellBack: true, reason: 'offline' }
    yield { done: true, headline: explanation.headline, source: 'stub', reason: 'offline' }
  }

  async detectMisconception(
    recentActions: string[],
    _context: SimulationContext
  ): Promise<Misconception | null> {
    await delay(120)

    // Rule 1: Only adjusting force, never radius → torque-force confusion
    const recentSlice = recentActions.slice(-12)
    const forceChanges  = recentSlice.filter((a) => a === 'change-force').length
    const radiusChanges = recentSlice.filter((a) => a === 'change-forceRadius').length
    if (forceChanges >= 4 && radiusChanges === 0) {
      return {
        id: 'torque-vs-force',
        description: 'You may think only force matters for rotation. But torque also depends on radius!',
        confidence: 0.72,
        correction: {
          headline: 'Torque depends on BOTH force AND radius',
          body: 'τ = r × F. Doubling the force doubles the torque — but so does doubling the force radius. Try keeping force fixed and adjusting where you apply it. The angular acceleration will change even though the force hasn\'t!',
          equations: ['τ = r × F'],
          level: 'beginner',
        },
      }
    }

    // Rule 2: Quickly toggling geometry disk→ring→disk → inertia confusion
    const ringSwitch = recentSlice.filter((a) => a === 'change-geometry-ring').length
    const diskSwitch = recentSlice.filter((a) => a === 'change-geometry-disk').length
    if (ringSwitch >= 2 && diskSwitch >= 2) {
      return {
        id: 'inertia-confusion',
        description: 'You\'re switching geometries rapidly — the moment of inertia changes dramatically!',
        confidence: 0.65,
        correction: {
          headline: 'Why does geometry affect spin speed?',
          body: 'A solid disk (I = ½MR²) has half the inertia of a ring (I = MR²) with the same mass and radius. The ring\'s mass is all at the rim — far from the center — making it much harder to accelerate. Same force, same torque, but the ring spins up half as fast!',
          equations: ['I_disk = ½MR²', 'I_ring = MR²'],
          level: 'ap',
        },
      }
    }

    // Rule 3: Increasing radius object without adjusting force radius → α drops unexpectedly
    const radiusIncrease = recentSlice.filter((a) => a === 'change-radius').length
    if (radiusIncrease >= 3) {
      return {
        id: 'radius-dual-effect',
        description: 'Changing the disk radius affects both inertia AND the effective torque if force radius is auto-clamped.',
        confidence: 0.55,
        correction: {
          headline: 'Disk radius has two effects',
          body: 'Increasing the disk radius (R): (1) raises I = k·M·R² making it harder to spin, and (2) may clamp the force application point. The net effect is α decreases as R grows (since I grows as R² while torque stays the same). Check the equations panel to see I update live!',
          equations: ['I ∝ R²', 'α = τ / I'],
          level: 'ap',
        },
      }
    }

    return null
  }

  async suggestExperiment(
    context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<ExperimentSuggestion> {
    await delay(280)
    const p = context.params as unknown as RotationalParams
    return experimentSuggestion(context.snapshot, p, level)
  }
}
