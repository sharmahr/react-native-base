#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> Checking prerequisites..."

if [[ "$(uname)" == "Darwin" ]]; then
  if ! xcode-select -p &>/dev/null; then
    echo "    Xcode Command Line Tools not found. Installing..."
    xcode-select --install
    echo "    Please rerun this script after Xcode CLT installation finishes."
    exit 1
  fi

  if [[ -d "/Applications/Xcode.app" ]]; then
    echo "    Xcode found at /Applications/Xcode.app"
  else
    echo "    WARNING: Full Xcode not found. iOS Simulator requires Xcode."
    echo "    Install it from: https://apps.apple.com/us/app/xcode/id497799835"
    echo "    After installing, run: sudo xcode-select -s /Applications/Xcode.app/Contents/Developer"
    echo "    Continuing with remaining setup..."
  fi
fi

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
echo "  2) Frontend (iOS Simulator):       cd frontend && npm run ios"
echo "  3) Frontend (Android via Expo Go): cd frontend && npm start"
echo "     Then scan the QR code with the Expo Go app on your Android phone."
echo "  4) Frontend (Web fallback):        cd frontend && npm run web"
