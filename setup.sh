#!/usr/bin/env bash
# ── SubAI Setup Script ─────────────────────────────────────────────────────────
set -e
echo ""
echo "  ╔══════════════════════════════════╗"
echo "  ║   SubAI · הגדרת הסביבה          ║"
echo "  ╚══════════════════════════════════╝"
echo ""

# Check ffmpeg
if ! command -v ffmpeg &>/dev/null; then
  echo "❌  FFmpeg לא מותקן."
  echo "    macOS:  brew install ffmpeg"
  echo "    Ubuntu: sudo apt install ffmpeg"
  exit 1
fi
echo "✅  FFmpeg נמצא: $(ffmpeg -version 2>&1 | head -1)"

# Backend
echo ""
echo "📦  מתקין תלויות Python..."
cd "$(dirname "$0")/backend"
python3 -m venv .venv
source .venv/bin/activate
pip install --quiet -r requirements.txt
echo "✅  Backend מוכן"

# Frontend
echo ""
echo "📦  מתקין תלויות Node.js..."
cd ../frontend
npm install --silent
echo "✅  Frontend מוכן"

echo ""
echo "🚀  להפעלה:"
echo ""
echo "    Terminal 1 (Backend):"
echo "    cd backend && source .venv/bin/activate && uvicorn main:app --reload"
echo ""
echo "    Terminal 2 (Frontend):"
echo "    cd frontend && npm run dev"
echo ""
echo "    פתח דפדפן: http://localhost:3000"
echo ""
