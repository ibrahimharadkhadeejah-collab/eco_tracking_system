from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .controllers.auth_controller import router as auth_router
from .controllers.dashboard_controller import router as dashboard_router
from .controllers.misc_controller import router as misc_router
from .controllers.missed_pickups_controller import router as missed_pickups_router
from .controllers.payments_controller import router as payments_router
from .controllers.requests_controller import router as requests_router
from .controllers.schedule_exceptions_controller import router as schedule_exceptions_router
from .controllers.schedules_controller import router as schedules_router
from .db import Base, engine
from .middleware import add_middleware

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title="Eco Tracking System Backend",
        description="FastAPI backend for the Eco Tracking System using an MVC-style structure.",
        version="2.0.0",
        lifespan=lifespan,
    )

    add_middleware(app)

    app.include_router(auth_router)
    app.include_router(dashboard_router)
    app.include_router(requests_router)
    app.include_router(schedules_router)
    app.include_router(schedule_exceptions_router)
    app.include_router(missed_pickups_router)
    app.include_router(payments_router)
    app.include_router(misc_router)

    app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="public")
    return app


app = create_app()
