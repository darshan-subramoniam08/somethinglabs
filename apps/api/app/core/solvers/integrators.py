"""Numerical integrators — same algorithms as the frontend TypeScript versions.

Having the same integrators in Python allows:
- server-side validation of frontend results
- parameter sweep batch jobs
- future research-grade solver variants (adaptive RK45, etc.)
"""

from typing import Callable
import numpy as np
from numpy.typing import NDArray


State = NDArray[np.float64]
Derivative = Callable[[State, float], State]


def euler_step(state: State, deriv: Derivative, t: float, dt: float) -> State:
    return state + deriv(state, t) * dt


def rk4_step(state: State, deriv: Derivative, t: float, dt: float) -> State:
    k1 = deriv(state, t)
    k2 = deriv(state + 0.5 * dt * k1, t + 0.5 * dt)
    k3 = deriv(state + 0.5 * dt * k2, t + 0.5 * dt)
    k4 = deriv(state + dt * k3, t + dt)
    return state + (dt / 6.0) * (k1 + 2 * k2 + 2 * k3 + k4)


def integrate(
    state0: State,
    deriv: Derivative,
    t_start: float,
    t_end: float,
    dt: float,
    method: str = "rk4",
) -> tuple[list[float], list[State]]:
    """Integrate an ODE system from t_start to t_end, returning (times, states)."""
    step_fn = rk4_step if method == "rk4" else euler_step
    t = t_start
    state = state0.copy()
    times = [t]
    states = [state.copy()]

    while t < t_end - 1e-10:
        state = step_fn(state, deriv, t, dt)
        t += dt
        times.append(t)
        states.append(state.copy())

    return times, states
