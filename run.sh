#!/usr/bin/env bash
set -euo pipefail

# Start backend in the background
echo "==> Starting backend on port 8000..."
cd /app/backend
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 &

# Start frontend (Metro/Expo bundler)
echo "==> Starting frontend on port 8081..."
cd /app/frontend
CI=1 npx expo start --port 8081
