from fastapi import APIRouter, HTTPException
from app.schemas.simulation import RotationalParams, SimulationResult
from app.core.simulation.rotational import solve_rotational

router = APIRouter()


@router.post("/rotational/solve", response_model=SimulationResult)
async def solve_rotational_dynamics(params: RotationalParams) -> SimulationResult:
    """Run a full rotational dynamics simulation server-side.

    Used for: batch parameter sweeps, experiment-to-theory comparison,
    and validation of frontend solver results.
    """
    try:
        return solve_rotational(params)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


@router.get("/")
async def list_simulations() -> list[dict]:
    return [
        {
            "id": "rotational-dynamics",
            "name": "Rotational Dynamics Lab",
            "description": "Torque, angular momentum, and rotational energy",
            "tags": ["mechanics", "rotation", "physics"],
            "status": "active",
        }
    ]
