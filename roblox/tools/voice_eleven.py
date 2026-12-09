"""ElevenLabs Adam voiceover in the Roblox meme style (Logan's pick, Dec 8 2026).

usage: voice_eleven.py TAKE.mp3 lines.json OUT   -> OUT.wav + OUT.json (same format as voice.py)

TAKE.mp3 = ONE ElevenLabs take of every non-huss line in lines.json, one line per row of the prompt,
each row but the last ending in " [long pause]" so the lines can be cut apart reliably
(voice "Adam - Dominant, Firm", voice_id pNInz6obpgDQGcFmaJgB, model eleven_v4).
The take is cut into the script lines (character-length matching over its pauses), each line is pitched
up by resampling (pitch + speed together, the Roblox meme sound; nothing is time-stretched, so no echo),
lines whose text starts with "huss" play Logan's clip
assets/audio/huss.wav untouched, matched to the voice's loudness.
"""
import sys, os, json, numpy as np, soundfile as sf, librosa

SR = 24000
RATIO = 1.438                         # LOCKED pitch-up (= 6.3 semitones, 1.44x speed) from the take Logan approved Dec 8 2026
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
    import re, functools
    # takes are generated with "[long pause]" between script lines: if the k-1 longest gaps stand out, cut there
    gaps = [(segs[i + 1][0] - segs[i][1]) / SR for i in range(n - 1)]
    if n >= k:
        order = sorted(range(n - 1), key=lambda i: -gaps[i])
        top = sorted(order[:k - 1]); rest = [gaps[i] for i in order[k - 1:]]
        # cut at the k-1 longest pauses, then sanity-check each line's length against its share of the script
        cut_lines, a0 = [], 0
        for c in top + [n - 1]: cut_lines.append((a0, c)); a0 = c + 1
        durs = [sum(segs[j][1] - segs[j][0] for j in range(a, b + 1)) for a, b in cut_lines]
        chars = [len(t) for t in texts]; ratio = [(d / sum(durs)) / (c / sum(chars)) for d, c in zip(durs, chars)]
        if k == 1 or all(0.55 < r < 1.8 for r in ratio):
            return [y[max(0, segs[a][0] - int(0.03 * SR)): segs[b][1] + int(0.06 * SR)] for a, b in cut_lines]
        print("note: line pauses not clear, matching by length", file=sys.stderr)
    # each script line becomes 1..(sentences + commas + 1) of the take's phrases; pick the split whose phrase
    # durations best match each line's share of the characters
    hi = [len([p for p in re.split(r"[.!?,]+", t) if p.strip()]) + 1 for t in texts]
    dur = [(b - a) / SR for a, b in segs]
    chars = [len(t) for t in texts]; ct = sum(chars); dt = sum(dur)
    @functools.lru_cache(None)
    def best(i, j):                     # lines i.. using phrases j..
        if i == k: return (0.0, ()) if j == n else (1e9, ())
        res = (1e9, ())
        for c in range(1, hi[i] + 1):
            if j + c > n - (k - i - 1): break
            share = sum(dur[j:j + c]) / dt - chars[i] / ct
            sub = best(i + 1, j + c)
            if share * share + sub[0] < res[0]: res = (share * share + sub[0], (c,) + sub[1])
        return res
    cost, counts = best(0, 0)
    if cost >= 1e9: raise SystemExit(f"could not match {n} phrases to {k} lines - generate the take again")
    out, i = [], 0
    for c in counts:
        a, b = segs[i][0], segs[i + c - 1][1]; i += c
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
    ratio = RATIO                        # fixed, so every reel has the same Roblox sound and pace
    print("pitch-up ratio", ratio, "=", round(12 * np.log2(ratio), 1), "semitones; take pitch", round(f0(y)), "Hz (approved take: ~134)")
    voiced = [fade(librosa.resample(r, orig_sr=SR * ratio, target_sr=SR, res_type="soxr_vhq")) for r in raw]
    pk = max(np.abs(v).max() for v in voiced)
    ref_rms = np.sqrt(np.mean(np.concatenate([v[np.abs(v) > .02 * pk] for v in voiced]) ** 2)) / pk * 0.9
    h, _ = librosa.load(HUSS, sr=SR); h = h / np.sqrt(np.mean(h[np.abs(h) > .02] ** 2)) * ref_rms * 0.95
    t = 0.3; parts = [np.zeros(int(0.3 * SR))]; timing = []; vi = iter(voiced)
    for row in lines:
        text, gap = row[0], row[2]
        s = h if text.lower().startswith("huss") else next(vi) / pk * 0.9
        d = len(s) / SR; timing.append({"text": text, "start": round(t, 3), "end": round(t + d, 3), **({"endcard": True} if len(row) > 3 and row[3] == "endcard" else {})})
        parts += [s, np.zeros(int(gap * SR))]; t += d + gap
    parts.append(np.zeros(int((1.3 if any(x.get("endcard") for x in timing) else 2.6) * SR)))   # shorter tail when the CTA plays over the end card
    a = np.concatenate(parts); a = a / (np.abs(a).max() * 1.05)
    sf.write(out + ".wav", a.astype(np.float32), SR)
    json.dump({"lines": timing, "total": round(len(a) / SR, 3)}, open(out + ".json", "w"), indent=1)
    for x in timing: print(x)
    print("total", round(len(a) / SR, 2))

if __name__ == "__main__":
    main(*sys.argv[1:4])
