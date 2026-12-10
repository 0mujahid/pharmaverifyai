# PharmaVerify model API (FastAPI + TensorFlow Lite via LiteRT + Tesseract OCR).
# Runs on Render, Railway, Fly.io, Google Cloud Run or Hugging Face Spaces,
# which set $PORT themselves (default 7860).
FROM python:3.13-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends tesseract-ocr \
    && rm -rf /var/lib/apt/lists/*

# Hugging Face runs the container as user 1000 with a read-only /app.
RUN useradd -m -u 1000 user
ENV HOME=/home/user \
    KERAS_HOME=/home/user/.keras \
    PYTHONUNBUFFERED=1

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY model_service.py .
COPY weights ./weights
COPY tessdata ./tessdata

USER user
# Browsers may call the API only from these sites (comma-separated).
ENV ALLOWED_ORIGINS=https://pharmaverifyai-9jvz.vercel.app \
    PORT=7860
EXPOSE 7860
CMD ["sh", "-c", "uvicorn model_service:app --host 0.0.0.0 --port ${PORT}"]
