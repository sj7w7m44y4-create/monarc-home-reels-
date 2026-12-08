"""Adam voiceover. usage: voice.py MODEL_DIR lines.json OUT  (lines = [text, speed, gap after]; "Huss!" lines become quick 0.3 s bursts) -> OUT.wav + OUT.json"""
import sys, json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
md, lines_path, out = sys.argv[1:4]
k = Kokoro(f"{md}/kokoro-v1.0.onnx", f"{md}/voices-v1.0.bin")
sr = 24000; t = 0.3; parts = [np.zeros(int(0.3 * sr), np.float32)]; timing = []
for text, speed, gap in json.load(open(lines_path)):
    s, sr = k.create(text, voice="am_adam", speed=speed, lang="en-us")
    idx = np.where(np.abs(s) > 0.01)[0]; s = s[max(idx[0] - 240, 0): idx[-1] + 480].astype(np.float32)
    if text.lower().startswith("huss"):
        s = librosa.effects.time_stretch(s, rate=(len(s) / sr) / 0.3).astype(np.float32)
    d = len(s) / sr; timing.append({"text": text, "start": round(t, 3), "end": round(t + d, 3)})
    parts += [s, np.zeros(int(gap * sr), np.float32)]; t += d + gap
parts.append(np.zeros(int(2.6 * sr), np.float32))
a = np.concatenate(parts); sf.write(out + ".wav", a, sr)
json.dump({"lines": timing, "total": round(len(a) / sr, 3)}, open(out + ".json", "w"), indent=1)
for x in timing: print(x)
print("total", len(a) / sr)
