import type { AIService } from './AIService'
import type {
  SimulationContext,
  ExpertiseLevel,
  Explanation,
  Misconception,
  ExperimentSuggestion,
  SimulationSnapshot,
  SimulationParams,
} from '@/types/ai'

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const f2 = (n: number) => n.toFixed(2)
const f3 = (n: number) => n.toFixed(3)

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
  p: SimulationParams,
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
    body: bodies[level] ?? bodies.beginner,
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
  _p: SimulationParams,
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
    body: bodies[level] ?? bodies.beginner,
    equations: ['ω = ∫α dt', `ω = ${omegaVal} rad/s`, `α = τ/I = ${alphaVal} rad/s²`],
    deepDive: 'Angular velocity ω is measured in radians per second (rad/s). One full revolution is 2π ≈ 6.28 rad, so ω = 1 rad/s means roughly 9.5 RPM. The disk completes one full rotation every 2π/ω seconds.',
    relatedConcepts: ['torque', 'angular-acceleration', 'moment-of-inertia'],
    level,
  }
}

function alphaExplanation(
  s: SimulationSnapshot | null,
  _p: SimulationParams,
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
    body: bodies[level] ?? bodies.beginner,
    equations: ['α = τ_net / I', `α = ${torqueVal} / ${inertiaVal} = ${alphaVal} rad/s²`],
    deepDive: 'Angular acceleration is the rotational analogue of linear acceleration. Just as F = ma, we have τ = Iα. The moment of inertia I plays the role of mass — larger I means harder to accelerate rotationally.',
    relatedConcepts: ['torque', 'moment-of-inertia', 'newton-second-law'],
    level,
  }
}

function inertiaExplanation(
  s: SimulationSnapshot | null,
  p: SimulationParams,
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
    body: bodies[level] ?? bodies.beginner,
    equations: [`I = ${formula} = ${inertiaVal} kg·m²`],
    deepDive: 'Unlike mass (which is fixed), moment of inertia depends on HOW mass is distributed relative to the rotation axis. A hollow ring has all its mass at the rim (I = MR²), while a solid disk distributes mass uniformly (I = ½MR²). Same mass, same radius — but the ring is twice as hard to spin!',
    relatedConcepts: ['torque', 'angular-acceleration', 'geometry'],
    level,
  }
}

function energyExplanation(
  s: SimulationSnapshot | null,
  p: SimulationParams,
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
    body: bodies[level] ?? bodies.beginner,
    equations: ['KE = ½Iω²', `KE = ${keVal} J`],
    deepDive: 'Rotational KE = ½Iω² is the direct rotational analogue of ½mv². The faster the spin AND the larger the inertia, the more energy is stored. A flywheel stores energy exactly this way — and that\'s why heavy flywheels smooth out engine power output.',
    relatedConcepts: ['moment-of-inertia', 'angular-velocity', 'friction', 'power'],
    level,
  }
}

function frictionExplanation(
  s: SimulationSnapshot | null,
  p: SimulationParams,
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
  p: SimulationParams,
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
  p: SimulationParams,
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
  _p: SimulationParams,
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
  p: SimulationParams,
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
  _p: SimulationParams,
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
  p: SimulationParams,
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
  p: SimulationParams,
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
  p: SimulationParams,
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

  // Geometry param holds the concentration info in our diffusion context mapping
  const geometry = context.params.geometry ?? ''
  const [leftStr, rightStr] = geometry.toString().split(' / ')
  const leftC  = parseInt(leftStr  ?? '0') || 0
  const rightC = parseInt(rightStr?.replace(' right', '') ?? '0') || 0
  const temp   = context.params.appliedForce  // temperature mapped here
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

// ---------- main service ----------

export class SmartStubAIService implements AIService {
  async explain(
    phenomenon: string,
    context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<Explanation> {
    await delay(350 + Math.random() * 200)
    const fn = CONCEPT_MAP[phenomenon] ?? generalExplanation
    return fn(context.snapshot, context.params, level)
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

    const concept = detectConcept(question)
    if (concept === 'experiment') {
      const suggestion = experimentSuggestion(context.snapshot, context.params, level)
      return {
        headline: suggestion.title,
        body: `${suggestion.description}\n\nHypothesis: ${suggestion.hypothesis}`,
        level,
        relatedConcepts: ['torque', 'moment-of-inertia', 'angular-acceleration'],
      }
    }
    const fn = CONCEPT_MAP[concept] ?? generalExplanation
    return fn(context.snapshot, context.params, level)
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
    return experimentSuggestion(context.snapshot, context.params, level)
  }
}
