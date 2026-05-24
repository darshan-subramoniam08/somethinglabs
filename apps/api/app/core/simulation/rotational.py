"""Server-side rotational dynamics solver.

State vector: [theta, omega]
  theta — angular position (rad)
  omega — angular velocity (rad/s)
"""

import numpy as np
from numpy.typing import NDArray

from app.core.solvers.integrators import integrate
from app.schemas.simulation import DataPoint, RotationalParams, SimulationResult
import uuid


MOMENT_OF_INERTIA = {
    "disk": lambda m, r: 0.5 * m * r**2,
    "ring": lambda m, r: m * r**2,
    "rod":  lambda m, r: (1 / 12) * m * (2 * r) ** 2,
}


def solve_rotational(params: RotationalParams) -> SimulationResult:
    I = MOMENT_OF_INERTIA[params.geometry](params.mass, params.radius)
    torque = params.applied_force * params.force_radius
    friction_torque_coeff = params.friction_coefficient * params.mass * 9.81 * params.radius

    def deriv(state: NDArray[np.float64], _t: float) -> NDArray[np.float64]:
        _theta, omega = state
        # Net torque: applied − kinetic friction (opposes rotation)
        friction = -friction_torque_coeff * np.sign(omega) if abs(omega) > 1e-6 else 0.0
        net_torque = torque + friction
        alpha = net_torque / I
        return np.array([omega, alpha])

    state0 = np.array([0.0, 0.0])
    times, states = integrate(state0, deriv, 0.0, params.duration, params.dt)

    data: list[DataPoint] = []
    for t, state in zip(times, states):
        theta, omega = state
        friction = -friction_torque_coeff * np.sign(omega) if abs(omega) > 1e-6 else 0.0
        net_torque = torque + friction
        alpha = net_torque / I
        ke = 0.5 * I * omega**2
        L = I * omega
        data.append(DataPoint(
            t=round(t, 6),
            theta=float(theta),
            omega=float(omega),
            alpha=float(alpha),
            torque=float(net_torque),
            kinetic_energy=float(ke),
            angular_momentum=float(L),
        ))

    return SimulationResult(
        simulation_id=str(uuid.uuid4()),
        params=params,
        data=data,
        duration_computed=times[-1],
    )
