import { create } from 'zustand'
import type { RotationalParams, RotationalState, RotationalDerived } from '../engine/RotationalTypes'
import { DEFAULT_PARAMS, DEFAULT_STATE } from '../engine/RotationalTypes'

interface RotationalStore {
  params: RotationalParams
  physicsState: RotationalState
  derived: RotationalDerived | null

  // Vector / overlay visibility
  showTorqueArrow:    boolean
  showForceArrow:     boolean
  showVelocityTrail:  boolean
  showAngularAccArc:  boolean   // conceptual α arc overlay
  showVelocityRing:   boolean   // ω pulse ring overlay

  updateParam: <K extends keyof RotationalParams>(key: K, value: RotationalParams[K]) => void
  setPhysicsState: (state: RotationalState, derived: RotationalDerived) => void
  resetPhysics: () => void
  toggleArrow: (type: 'torque' | 'force' | 'trail' | 'alphaArc' | 'ring') => void
}

export const useRotationalStore = create<RotationalStore>((set) => ({
  params: DEFAULT_PARAMS,
  physicsState: DEFAULT_STATE,
  derived: null,
  showTorqueArrow:   true,
  showForceArrow:    true,
  showVelocityTrail: true,
  showAngularAccArc: false,
  showVelocityRing:  false,

  updateParam: (key, value) =>
    set((s) => ({ params: { ...s.params, [key]: value } })),

  setPhysicsState: (state, derived) =>
    set({ physicsState: state, derived }),

  resetPhysics: () =>
    set({ physicsState: DEFAULT_STATE, derived: null }),

  toggleArrow: (type) =>
    set((s) => ({
      showTorqueArrow:   type === 'torque'    ? !s.showTorqueArrow   : s.showTorqueArrow,
      showForceArrow:    type === 'force'     ? !s.showForceArrow    : s.showForceArrow,
      showVelocityTrail: type === 'trail'     ? !s.showVelocityTrail : s.showVelocityTrail,
      showAngularAccArc: type === 'alphaArc'  ? !s.showAngularAccArc : s.showAngularAccArc,
      showVelocityRing:  type === 'ring'      ? !s.showVelocityRing  : s.showVelocityRing,
    })),
}))
