#!/usr/bin/env bash
# One-time setup for a fresh session. Safe to re-run.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
python3 -c "import bpy" 2>/dev/null || pip install -q --break-system-packages bpy          # Blender as a Python module
python3 -c "import kokoro_onnx, soundfile, librosa" 2>/dev/null || pip install -q --break-system-packages kokoro-onnx soundfile librosa
python3 -c "import playwright" 2>/dev/null || pip install -q --break-system-packages playwright
mkdir -p "$HOME/tts"
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -f "$HOME/tts/$f" ] || curl -sSL -o "$HOME/tts/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
(cd "$ROOT/web" && [ -d node_modules/three ] || npm install --silent three@0.170.0)
(cd "$ROOT/captions" && [ -d node_modules/remotion ] || npm install --silent)
which ffmpeg >/dev/null && ls /usr/bin/google-chrome >/dev/null && echo "setup ok"
