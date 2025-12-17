from fastapi import FastAPI, Request, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import yt_dlp
import uvicorn
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Velo Media Downloader")

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Templates
templates = Jinja2Templates(directory="templates")

@app.get("/")
async def read_root(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/settings")
async def read_settings(request: Request):
    return templates.TemplateResponse("settings.html", {"request": request})

class VideoRequest(BaseModel):
    url: str
    mode: str = "auto"  # auto, audio, mute

@app.post("/api/info")
async def get_info(request: VideoRequest):
    try:
        # Configure yt-dlp based on mode
        ydl_opts = {
            'quiet': True,
            'no_warnings': True,
        }
        
        if request.mode == 'audio':
            ydl_opts['format'] = 'bestaudio/best'
        elif request.mode == 'mute':
            ydl_opts['format'] = 'bestvideo' # Video only (usually no audio)
        else:
            ydl_opts['format'] = 'best' # Video + Audio
            
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(request.url, download=False)
            return {
                "title": info.get('title'),
                "thumbnail": info.get('thumbnail'),
                "duration": info.get('duration'),
                "platform": info.get('extractor_key'),
                "url": info.get('url'),
                "mode": request.mode
            }

    except Exception as e:
        logger.error(f"Error processing URL: {str(e)}")
        return JSONResponse(status_code=500, content={"error": str(e)})

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
