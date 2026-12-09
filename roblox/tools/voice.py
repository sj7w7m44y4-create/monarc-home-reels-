"""Monarc voiceover in the LOCKED house style (Logan approved Dec 8 2026; reference: roblox/assets/audio/reference-final-voice.mp3).

usage: voice.py MODEL_DIR lines.json OUT   -> OUT.wav + OUT.json (line timings for captions)
lines.json = [[text, speed, gap_after], ...]   speed is ignored for normal lines (house tempo is fixed);
a line whose text starts with "huss" plays Logan's own "Huss Huss Huss" clip (assets/audio/huss.wav).

Style: Kokoro am_adam, raised 7 semitones (pitch + formants, chipmunk/Roblox sound), tempo 1.12.
Adam speaks slower by the pitch ratio and is then resampled up, so nothing is time-stretched (time-stretching causes echo).
Each piece gets a tiny fade so cuts don't click; the huss is matched to the voice's loudness.
"""
import sys, os, json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro

SR = 24000
SEMITONES = 7
TEMPO = 1.12
R = 2 ** (SEMITONES / 12)
TARGET_F0 = 192.0   # Hz after the pitch-up: matches the approved reference
HUSS = os.path.join(os.path.dirname(__file__), "..", "assets", "audio", "huss.wav")

def fade(x, i=0.004, o=0.02):
    x = x.copy(); ni, no = int(i * SR), int(o * SR)
    x[:ni] *= np.linspace(0, 1, ni); x[-no:] *= np.linspace(1, 0, no) ** 2
    return x

def main(md, lines_path, out):
    k = Kokoro(f"{md}/kokoro-v1.0.onnx", f"{md}/voices-v1.0.bin")
    def raw(text, r):
        a, _ = k.create(text, voice="am_adam", speed=TEMPO / r, lang="en-us")
        a, _ = librosa.effects.trim(a, top_db=35)
        return a
    def say(text):
        # pitch lock: every line lands on the same voice pitch (Adam drifts lower on emphatic lines, higher on short ones)
        r = R
        for _ in range(3):
            a = raw(text, r); out = librosa.resample(a, orig_sr=SR * r, target_sr=SR, res_type="soxr_vhq")
            f, _, _ = librosa.pyin(out, fmin=120, fmax=400, sr=SR, frame_length=1024); got = float(np.nanmedian(f))
            if abs(12 * np.log2(TARGET_F0 / got)) < 0.25: break
            r = float(np.clip(r * TARGET_F0 / got, R * 2 ** (-2.5 / 12), R * 2 ** (2.5 / 12)))
        return out
    lines = json.load(open(lines_path))
    clips = []
    for row in lines:
        text, gap = row[0], row[2]
        clips.append(("huss" if text.lower().startswith("huss") else "voice", text, say(text) if not text.lower().startswith("huss") else None, gap, len(row) > 3 and row[3] == "endcard"))
    voices = [c[2] for c in clips if c[0] == "voice"]
    pk = max(np.abs(v).max() for v in voices)
    ref_rms = np.sqrt(np.mean(np.concatenate([v[np.abs(v) > .02 * pk] for v in voices]) ** 2)) / pk * 0.9
    h, _ = librosa.load(HUSS, sr=SR)
    h = h / np.sqrt(np.mean(h[np.abs(h) > .02] ** 2)) * ref_rms * 0.95
    t = 0.3; parts = [np.zeros(int(0.3 * SR))]; timing = []
    for kind, text, a, gap, card in clips:
        s = fade(a / pk * 0.9) if kind == "voice" else h
        d = len(s) / SR
        timing.append({"text": text, "start": round(t, 3), "end": round(t + d, 3), **({"endcard": True} if card else {})})
        parts += [s, np.zeros(int(gap * SR))]; t += d + gap
    parts.append(np.zeros(int((1.3 if any(x.get("endcard") for x in timing) else 2.6) * SR)))   # shorter tail when the CTA plays over the end card
    a = np.concatenate(parts); a = a / (np.abs(a).max() * 1.05)
    sf.write(out + ".wav", a.astype(np.float32), SR)
    json.dump({"lines": timing, "total": round(len(a) / SR, 3)}, open(out + ".json", "w"), indent=1)
    for x in timing: print(x)
    print("total", len(a) / SR)

if __name__ == "__main__":
    main(*sys.argv[1:4])
