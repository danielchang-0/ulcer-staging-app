from io import BytesIO
from pathlib import Path

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from PIL import Image

app = FastAPI(title="Ulcer Analysis API")

# Paths / settings
MODEL_PATH = Path(__file__).resolve().parent.parent / "assets" / "ulcer_cnn.onnx"
TARGET_SIZE = (64, 64) 
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)

# Load ONNX session once on startup
session = ort.InferenceSession(str(MODEL_PATH), providers=["CPUExecutionProvider"])
input_name = session.get_inputs()[0].name


def preprocess(img: Image.Image) -> np.ndarray:
    """Resize, normalize, and convert to NCHW float32 tensor."""
    img = img.convert("RGB").resize(TARGET_SIZE)
    arr = np.asarray(img, dtype=np.float32) / 255.0  #1
    arr = (arr - MEAN) / STD
    arr = np.transpose(arr, (2, 0, 1))  
    arr = np.expand_dims(arr, 0) 
    return arr


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        raw = await file.read()
        img = Image.open(BytesIO(raw))
    except Exception as exc: 
        raise HTTPException(status_code=400, detail=f"Invalid image: {exc}")

    tensor = preprocess(img)
    outputs = session.run(None, {input_name: tensor})

    return JSONResponse({"outputs": [o.tolist() for o in outputs]})


@app.get("/health")
def health():
    return {"status": "ok"}
