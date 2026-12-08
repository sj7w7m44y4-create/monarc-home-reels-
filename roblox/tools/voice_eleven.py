"""ElevenLabs Adam voiceover in the Roblox meme style (Logan's pick, Dec 8 2026).

usage: voice_eleven.py TAKE.mp3 lines.json OUT   -> OUT.wav + OUT.json (same format as voice.py)

TAKE.mp3 = ONE ElevenLabs take of every non-huss line in lines.json, one line per row of the prompt
(voice "Adam - Dominant, Firm", voice_id pNInz6obpgDQGcFmaJgB, model eleven_v4).
The take is cut into the script lines (character-length matching over its pauses), each line is pitched
up by resampling (pitch + speed together, the Roblox meme sound; nothing is time-stretched, so no echo),
the whole take gets one pitch-up ratio (to TARGET_F0), and lines whose text starts with "huss" play Logan's clip
assets/audio/huss.wav untouched, matched to the voice's loudness.
"""
import sys, os, json, numpy as np, soundfile as sf, librosa

SR = 24000
TARGET_F0 = 192.0                     # Hz after pitch-up (same as the approved free-voice reference)
HUSS = os.path.join(os.path.dirname(__file__), "..", "assets", "audio", "huss.wav")

def fade(x, i=0.004, o=0.025):
    x = x.copy(); ni, no = int(i * SR), int(o * SR)
    x[:ni] *= np.linspace(0, 1, ni); x[-no:] *= np.linspace(1, 0, no) ** 2
    return x

def f0(x):
    f, _, _ = librosa.pyin(x, fmin=60, fmax=400, sr=SR, frame_length=2048); return float(np.nanmedian(f))

def split_lines(y, texts):
    iv = librosa.effects.split(y, top_db=38, frame_length=1024, hop_length=128)
    segs = [list(iv[0])]
    for a, b in iv[1:]:
        if (a - segs[-1][1]) / SR < 0.2: segs[-1][1] = b
        else: segs.append([a, b])
    n, k = len(segs), len(texts)
    import re
    expect = [max(1, len([p for p in re.split(r"[.!?]+", t) if p.strip()])) for t in texts]   # one pause per sentence end
    if sum(expect) == n:
        out, i = [], 0
        for e in expect:
            a, b = segs[i][0], segs[i + e - 1][1]; i += e
            out.append(y[max(0, a - int(0.03 * SR)): b + int(0.06 * SR)])
        return out
    if n < k: raise SystemExit(f"take has {n} phrases but the script has {k} lines - generate the take again")
    # choose k-1 cut points among the n-1 pauses so each line's speech time matches its share of characters
    dur = np.array([b - a for a, b in segs], float); cum = np.concatenate([[0], np.cumsum(dur)]) / dur.sum()
    chars = np.array([len(t) for t in texts], float); tgt = np.cumsum(chars)[:-1] / chars.sum()
    INF = 1e18; prev = np.zeros((k, n + 1), int)
    # best[i][j]: lines 0..i use segments [.., j); cost = squared error of boundary positions
    best = np.full((k + 1, n + 1), INF); best[0][0] = 0
    for i in range(1, k + 1):
        for j in range(i, n - (k - i) + 1):
            for p in range(i - 1, j):
                c = best[i - 1][p] + ((cum[j] - tgt[i - 1]) ** 2 if i < k else 0)
                if c < best[i][j]: best[i][j] = c; prev[i - 1][j] = p
    cuts = [n]; j = n
    for i in range(k, 0, -1): j = prev[i - 1][j]; cuts.append(j)
    cuts = cuts[::-1]
    out = []
    for i in range(k):
        a = segs[cuts[i]][0]; b = segs[cuts[i + 1] - 1][1]
        out.append(y[max(0, a - int(0.03 * SR)): b + int(0.06 * SR)])
    return out

def main(take, lines_path, out):
    lines = json.load(open(lines_path))
    y, _ = librosa.load(take, sr=SR)
    spoken = [l for l in lines if not l[0].lower().startswith("huss")]
    raw = split_lines(y, [l[0] for l in spoken])
    ratio = TARGET_F0 / f0(y)            # one take = one consistent voice, so one pitch-up ratio for the whole reel
    print("pitch-up ratio", round(ratio, 3), "=", round(12 * np.log2(ratio), 1), "semitones")
    voiced = [fade(librosa.resample(r, orig_sr=SR * ratio, target_sr=SR, res_type="soxr_vhq")) for r in raw]
    pk = max(np.abs(v).max() for v in voiced)
    ref_rms = np.sqrt(np.mean(np.concatenate([v[np.abs(v) > .02 * pk] for v in voiced]) ** 2)) / pk * 0.9
    h, _ = librosa.load(HUSS, sr=SR); h = h / np.sqrt(np.mean(h[np.abs(h) > .02] ** 2)) * ref_rms * 0.95
    t = 0.3; parts = [np.zeros(int(0.3 * SR))]; timing = []; vi = iter(voiced)
    for text, _s, gap in lines:
        s = h if text.lower().startswith("huss") else next(vi) / pk * 0.9
        d = len(s) / SR; timing.append({"text": text, "start": round(t, 3), "end": round(t + d, 3)})
        parts += [s, np.zeros(int(gap * SR))]; t += d + gap
    parts.append(np.zeros(int(2.6 * SR)))
    a = np.concatenate(parts); a = a / (np.abs(a).max() * 1.05)
    sf.write(out + ".wav", a.astype(np.float32), SR)
    json.dump({"lines": timing, "total": round(len(a) / SR, 3)}, open(out + ".json", "w"), indent=1)
    for x in timing: print(x)
    print("total", round(len(a) / SR, 2))

if __name__ == "__main__":
    main(*sys.argv[1:4])
