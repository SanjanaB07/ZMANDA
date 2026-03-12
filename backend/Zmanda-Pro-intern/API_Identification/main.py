from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.api_routes import router

app = FastAPI()

# CORS middleware (THIS connects React frontend to backend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # allow React (localhost:3000)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# include API routes
app.include_router(router)


@app.get("/")
def root():
    return {"message": "Backend is running"}