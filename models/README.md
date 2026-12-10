---
title: PharmaVerify Model API
emoji: 💊
colorFrom: green
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# PharmaVerify model API

FastAPI service for the PharmaVerify website: MobileNetV2 medicine-packaging
classifier plus English/Bengali OCR package check.

- `GET /health` – model status
- `POST /predict` – multipart form with an image `file`
