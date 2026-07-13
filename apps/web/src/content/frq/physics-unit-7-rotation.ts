import type { FrqPrompt } from '../types'

export const PHYSICS_UNIT_7_FRQS: FrqPrompt[] = [
  {
    id: 'phys-u7-frq-001',
    apUnit: 'physics-unit-7',
    simulationId: 'rotational-dynamics',
    prompt: 'A uniform disk of mass M and radius R is free to rotate about a frictionless axis through its center. A string is wrapped around the disk and pulled with a constant force F, tangent to the disk\'s edge. (a) Derive an expression for the angular acceleration of the disk in terms of M, R, and F. (b) If the disk starts from rest, derive an expression for its angular velocity after it has rotated through angle θ. Justify each step.',
    rubricPoints: [
      'Correctly identifies torque as τ = RF (force applied tangentially, so sin θ = 1)',
      'Correctly states the moment of inertia of a uniform disk as I = ½MR²',
      'Correctly applies Newton\'s second law for rotation: τ = Iα, solving for α = 2F/(MR)',
      'Uses a correct rotational kinematics equation (ω² = ω₀² + 2αθ) to relate ω to θ',
      'Correctly substitutes α and ω₀=0 to arrive at ω = √(4Fθ/(MR))',
      'Shows clear, justified algebraic steps rather than just a final answer',
    ],
    sampleResponse: '(a) The force is tangent to the rim, so τ = RF·sin(90°) = RF. For a uniform disk I = ½MR². Newton\'s second law for rotation gives τ = Iα → RF = ½MR²·α → α = 2F/(MR). (b) With ω₀ = 0 and constant α, use ω² = ω₀² + 2αθ = 2(2F/(MR))θ = 4Fθ/(MR), so ω = √(4Fθ/(MR)).',
  },
  {
    id: 'phys-u7-frq-002',
    apUnit: 'physics-unit-7',
    simulationId: 'rotational-dynamics',
    prompt: 'A solid sphere and a hollow spherical shell of equal mass M and radius R are released from rest at the top of an incline of height h and roll without slipping to the bottom. (a) Using energy conservation, derive an expression for the translational speed of each object at the bottom in terms of g and h. (b) State which object reaches the bottom first and justify your answer physically. (c) Explain why the mass M and radius R do not appear in the final speed expressions.',
    rubricPoints: [
      'Writes energy conservation with both translational and rotational terms: Mgh = ½Mv² + ½Iω²',
      'Applies the rolling constraint v = ωR to eliminate ω',
      'Uses I = (2/5)MR² for the solid sphere and I = (2/3)MR² for the hollow shell',
      'Derives v = √(10gh/7) for the solid sphere and v = √(6gh/5) for the hollow shell',
      'Concludes the solid sphere reaches the bottom first because a smaller I/MR² ratio puts more energy into translation',
      'Explains that M and R cancel because both the gravitational energy and the kinetic terms scale with M, and R cancels through v = ωR',
    ],
    sampleResponse: 'Energy conservation: Mgh = ½Mv² + ½Iω², with ω = v/R. Solid sphere (I = 2/5 MR²): Mgh = ½Mv² + ½(2/5)Mv² = (7/10)Mv² → v = √(10gh/7). Hollow shell (I = 2/3 MR²): Mgh = (5/6)Mv² → v = √(6gh/5). Since 10/7 ≈ 1.43 > 6/5 = 1.20, the solid sphere is faster and arrives first — less of its energy is tied up in rotation. M and R cancel in every term, so the result depends only on g and h.',
  },
]
