from pydantic import BaseModel, Field


class RotationalParams(BaseModel):
    mass: float = Field(gt=0, description="Disk mass (kg)")
    radius: float = Field(gt=0, description="Disk radius (m)")
    applied_force: float = Field(description="Tangential force magnitude (N)")
    force_radius: float = Field(gt=0, description="Radial distance of force application (m)")
    friction_coefficient: float = Field(ge=0, le=1, default=0.0)
    geometry: str = Field(default="disk", pattern="^(disk|ring|rod)$")
    duration: float = Field(gt=0, le=30, description="Simulation duration (s)")
    dt: float = Field(default=1 / 120, gt=0, le=0.01, description="Timestep (s)")


class DataPoint(BaseModel):
    t: float
    theta: float
    omega: float
    alpha: float
    torque: float
    kinetic_energy: float
    angular_momentum: float


class SimulationResult(BaseModel):
    simulation_id: str
    params: RotationalParams
    data: list[DataPoint]
    duration_computed: float
