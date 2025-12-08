from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.routes.weather_routes import router as weather_router

app = FastAPI()

app.include_router(weather_router)


origins = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(weather_router)
