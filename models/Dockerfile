# PharmaVerify model API (FastAPI + TensorFlow + Tesseract OCR).
# Deploy on Render, Railway, Fly.io, Google Cloud Run or Hugging Face Spaces (Docker).
FROM python:3.13-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends tesseract-ocr \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY model_service.py .
COPY weights ./weights
COPY tessdata ./tessdata

ENV PORT=8001
EXPOSE 8001
CMD ["sh", "-c", "uvicorn model_service:app --host 0.0.0.0 --port ${PORT}"]
