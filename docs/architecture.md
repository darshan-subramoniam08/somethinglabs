# SomethingLabs — System Architecture

## Stack

| Layer | Technology | Decision rationale |
|---|---|---|
| Frontend | Vite + React + TypeScript | No SSR needed; Vite is fast |
| Styling | Tailwind CSS | Utility-first, design tokens in config |
| 3D rendering | React Three Fiber + Three.js | Declarative R3F, full Three.js access |
| State | Zustand | Low overhead at 120Hz physics writes |
| Graphing | Recharts | Composable, swappable for D3 later |
| Animation | Framer Motion | Smooth UI transitions |
| Backend | FastAPI (Python) | Async, fast, Pydantic schemas |
| Scientific computing | NumPy + SciPy | Standard, accelerated |

## Key Architectural Boundaries

```
Physics Engine (TypeScript, zero React deps)
     ↓ produces SimulationState (plain objects)
Zustand Store
     ↓ subscribed by
UI Layer  ←→  R3F Scene  ←→  Graph System
```

Physics is ignorant of the DOM. The renderer is ignorant of math.

## Simulation Plugin System

Each simulation lives in `apps/web/src/features/<simulation-name>/` and exports:
- `engine/` — pure TypeScript physics (no React)
- `renderer/` — R3F scene for this simulation
- `components/` — UI panels specific to this simulation
- `store/` — Zustand slice
- `index.ts` — public API (barrel export)

Adding a simulation = adding one folder. Zero changes to platform code.

## State Management

Three Zustand stores:

| Store | Scope | Write frequency |
|---|---|---|
| `simulationStore` | playback, channels, frame count | 120 Hz |
| `uiStore` | mode, panels, notifications | User interaction |
| `settingsStore` | integrator, scene, noise | User settings (persisted) |

## Integrators

- **Euler** — O(dt) error. Fast, unstable for stiff systems. Intentionally exposed for Engineering mode numerical instability demonstration.
- **RK4** — O(dt⁴) error. Default for all production runs.

Physics loop: fixed 120Hz timestep. RAF fires at display rate. Accumulator drains in fixed steps. Interpolation factor passed to renderer.

## AI Architecture

Interface: `AIService` (TypeScript)  
Development: `StubAIService` (hardcoded domain-correct responses)  
Production: `ClaudeAIService` (Anthropic API, server-side)  

Injected via React context. Zero component changes when swapping implementations.

## Data Recording

- **RingBuffer** (fixed size, O(1) append) for live graph display
- **Full history array** for CSV export
- Channels registered per simulation — platform code is agnostic

## Mode System

Modes are **visibility filters**, not separate codepaths.  
Physics always runs at full fidelity.  
Components declare `visibleFrom="ap"` — hidden in Beginner, shown in AP+.
