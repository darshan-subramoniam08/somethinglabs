# SomethingLabs — Development Roadmap

## Phase 1 — Foundation (complete)
- [x] Monorepo (pnpm workspaces)
- [x] Vite + React + TypeScript + Tailwind
- [x] Core type system (physics, simulation, rendering, UI, AI)
- [x] Simulation engine abstractions (SimulationEngine, Integrators, DataRecorder, SimulationLoop)
- [x] Zustand stores (simulation, UI, settings)
- [x] Design system primitives (Panel, Slider, Button, Toggle, Badge)
- [x] ModeSelector, PlaybackControls, TopBar
- [x] Rendering scaffolding (SceneCanvas, Lights, CameraController, VectorArrow, Grid)
- [x] Graphing system (TimeSeriesChart, GraphPanel, chart config)
- [x] AI service layer (AIService interface, StubAIService, AIContext)
- [x] FastAPI backend (routes, solvers, schemas)
- [x] Rotational Dynamics plugin structure + physics engine
- [x] Architecture documentation

## Phase 2 — Rotational Dynamics MVP (next)
- [ ] Three.js scene: disk/ring/rod mesh, axis, floor
- [ ] Motion trail renderer
- [ ] Torque + force vector arrows (live-updating)
- [ ] Control panel (force, radius, mass, geometry sliders)
- [ ] Simulation loop integration with Zustand
- [ ] Real-time graphs (angular velocity, torque, energy)
- [ ] Basic equation panel (AP mode)
- [ ] Mode visibility system (beginner hides equations)
- [ ] Play/pause/reset wired to engine

## Phase 3 — Polish
- [ ] Post-processing (bloom for glowing vectors)
- [ ] Smooth slider → physics param sync
- [ ] Framer Motion panel animations
- [ ] Measurement panel (moment of inertia display)
- [ ] Experimental noise toggle
- [ ] Integrator selector (Engineering mode)
- [ ] CSV export button

## Phase 4 — Backend Integration
- [ ] FastAPI venv, dev startup scripts
- [ ] Server-side solve endpoint called for experiment validation
- [ ] CSV download via `/api/export/csv`
- [ ] Experiment record storage (in-memory → SQLite later)

## Phase 5 — AI Integration
- [ ] ClaudeAIService (Anthropic SDK)
- [ ] "Why did this happen?" panel
- [ ] Misconception detection wiring
- [ ] Experiment suggestion card
- [ ] Knowledge graph for rotational dynamics

## Phase 6 — Second Simulation
- [ ] Validate plugin system with a second simulation (Waves or Orbital Mechanics)
- [ ] Simulation picker / home screen
- [ ] Router (React Router or TanStack Router)

## Phase 7 — Research Features
- [ ] Parameter sweep UI (vary one param, run N simulations)
- [ ] Multi-run graph overlay
- [ ] Data import (CSV sensor data)
- [ ] Simulation vs experiment comparison

## Future Domains
- Wave interference
- Orbital mechanics
- Optics + ray tracing
- Electromagnetism
- Circuits
- Neural signaling
- Diffusion / osmosis
- Reaction kinetics
- Biomechanics
