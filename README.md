# PharmaVerify AI

```
pharmaverifyai/
├── frontend/              Static site (HTML, CSS, JS)         → Vercel (static)
│   ├── index.html
│   ├── styles.css
│   ├── App.js, StateStore.js, UIManager.js, VisionEngine.js, i18n-bn.js
├── backend/               PHP API                              → Vercel (vercel-php functions)
│   ├── api/               auth, users, audit, incidents, avatar, image, health, config, db, mailer
│   ├── database/          PharmaVerify.sql (schema)
│   └── router.php         local dev server router only
├── models/                FastAPI + TensorFlow + Tesseract     → Docker host (Render, Railway, Cloud Run, HF Spaces)
│   ├── model_service.py
│   ├── weights/           .keras / .h5 model files, ImageNet labels
│   ├── tessdata/          OCR language data (eng, ben)
│   ├── requirements.txt
│   └── Dockerfile
├── vercel.json            routes /api/<name> → backend/api/<name>.php, everything else → frontend
├── .vercelignore          keeps models/ and local secrets out of the Vercel upload
└── .env.example           every environment variable used in production
```

## Why the model service is not on Vercel

TensorFlow alone is over 500 MB and the service needs the Tesseract binary. Vercel functions are
limited to 250 MB and have no system packages, so `models/` is deployed as its own Docker
service and the frontend calls it through `MODEL_API_URL`.

## Deploy

### 1. Database (hosted MySQL 8)

Create a MySQL database (Aiven, TiDB Cloud, Railway, etc.) and import the schema:

```bash
mysql -h HOST -P PORT -u USER -p DB_NAME < backend/database/PharmaVerify.sql
```

The app creates the remaining tables (`scan_images`, `user_avatars`, `php_sessions`, …) on first use.

### 2. Model service (`models/`)

Deploy `models/` as a Docker service (root directory `models`, port from `$PORT`, 2 GB RAM recommended).
Set `ALLOWED_ORIGINS=https://<your-project>.vercel.app`. Check it at `https://<model-host>/health`.

### 3. Vercel (frontend + backend)

1. Push the repo to GitHub and import it in Vercel (root directory: the repo root; framework preset: *Other*).
2. Add the variables from `.env.example` (DB_*, SMTP_*, ADMIN_REGISTRATION_CODE, MODEL_API_URL) under
   Project Settings → Environment Variables.
3. Deploy. Check `https://<your-project>.vercel.app/api/health`.

On Vercel, PHP sessions are stored in MySQL (`php_sessions` table) because serverless functions don't share a disk.

## Local development

```bash
php -S 127.0.0.1:8000 backend/router.php
```

```bash
.venv-model/bin/python -m uvicorn model_service:app --app-dir models --port 8001
```

Locally, settings come from `backend/api/config.local.php` (git-ignored); any environment variable
with the same upper-case name overrides it.
