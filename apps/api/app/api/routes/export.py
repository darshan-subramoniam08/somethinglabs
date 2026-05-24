from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import io
import csv

router = APIRouter()


class ExportRequest(BaseModel):
    simulation_id: str
    data: list[dict]
    filename: str = "experiment"


@router.post("/csv")
async def export_csv(req: ExportRequest) -> StreamingResponse:
    """Export experiment data as a CSV download."""
    if not req.data:
        return StreamingResponse(io.StringIO(""), media_type="text/csv")

    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=req.data[0].keys())
    writer.writeheader()
    writer.writerows(req.data)
    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={req.filename}.csv"},
    )
