from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from project.app.router import (
    user_router,
    request_router,
    config_router,
    scheduler_router,
    auth_router,
    analytics_router,
)

app = FastAPI(title="CATOS Scheduler API")

# CORS — allow the frontend to reach the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user_router.router)
app.include_router(request_router.router)
app.include_router(config_router.router)
app.include_router(scheduler_router.router)
app.include_router(auth_router.router)
app.include_router(analytics_router.router)


@app.get("/")
def root():
    return {"status": "ok"}


# Serve frontend static files (must be last so it doesn't shadow API routes)
app.mount("/app", StaticFiles(directory="frontend", html=True), name="frontend")