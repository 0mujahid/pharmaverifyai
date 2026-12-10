#!/bin/sh
# Local development: starts the model service (port 8001) and the app (port 8000).
# Works from any folder:  ./start.sh   (stop both with Ctrl+C)
cd "$(dirname "$0")" || exit 1

for port in 8000 8001; do
  if lsof -nP -iTCP:$port -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Port $port is already in use. Stop the other server first (Ctrl+C in its terminal):"
    lsof -nP -iTCP:$port -sTCP:LISTEN
    exit 1
  fi
done

.venv-model/bin/python -m uvicorn model_service:app --app-dir models --host 127.0.0.1 --port 8001 &
MODEL_PID=$!
trap 'kill $MODEL_PID 2>/dev/null' EXIT INT TERM

echo "App:   http://127.0.0.1:8000/"
echo "Model: http://127.0.0.1:8001/health  (takes ~10 s to load)"
php -S 127.0.0.1:8000 backend/router.php
