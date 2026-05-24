from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import simulations, ai, export

app = FastAPI(
    title="SomethingLabs API",
    version="0.1.0",
    description="Scientific simulation platform backend",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(simulations.router, prefix="/api/simulations", tags=["simulations"])
app.include_router(ai.router, prefix="/api/ai", tags=["ai"])
app.include_router(export.router, prefix="/api/export", tags=["export"])


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
