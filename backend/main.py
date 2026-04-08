from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import transcribe, export

app = FastAPI(
    title="Video Subtitle API",
    description="AI-powered video transcription, translation, and subtitle burning",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(transcribe.router, prefix="/api", tags=["Transcribe"])
app.include_router(export.router,     prefix="/api", tags=["Export"])


@app.get("/health")
async def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
