#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> Installing backend dependencies..."
cd "$SCRIPT_DIR/backend"
python3 -m pip install --quiet -r "$SCRIPT_DIR/requirements.txt"

echo "==> Installing frontend dependencies..."
cd "$SCRIPT_DIR/frontend"
npm install

echo ""
echo "All dependencies installed successfully!"
echo ""
echo "To start the app:"
echo "  1) Backend:  cd backend && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"
echo "  2) Frontend (Android via Expo Go): cd frontend && npm start"
echo "     Then scan the QR code with the Expo Go app on your Android phone."
echo "  3) Frontend (Web fallback):        cd frontend && npm run web"
