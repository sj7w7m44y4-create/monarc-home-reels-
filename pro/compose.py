"""Monarc "Pro" realistic reel composer: realistic stills + slow camera moves + rain + clean subtitles + labels + end card.
usage: compose.py SPEC.json OUT.mp4
SPEC: {"take": "vo.mp3", "lines": [{"text": ..., "shots": [{"img": ..., "move": "in|out|left|right|up", "rain": bool}], "label": "...", "title": [...]}],
       "end_card": true}
Each script line is one pause-separated phrase of the take. Shots inside a line split its time evenly.
"""
import sys, os, json, subprocess, re, numpy as np, soundfile as sf, librosa
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "roblox", "tools"))
import voice_eleven as V

W, H, FPS, SR = 1080, 1920, 30, 48000
HERE = os.path.dirname(os.path.abspath(__file__))
MONT = os.path.join(HERE, "..", "roblox", "captions", "public", "Montserrat.ttf")
LOGO = os.path.join(HERE, "..", "assets", "logo.png")
FD = os.path.join(HERE, "fonts")
def font(name, size): return ImageFont.truetype(os.path.join(FD, name), size)
# Monarc Pro type: Oswald (condensed, strong) for titles/labels, Inter for subtitles
F_TITLE, F_SUB, F_LABEL, F_SMALL = font("Oswald-Bold.ttf", 112), font("Inter-SemiBold.ttf", 48), font("Oswald-SemiBold.ttf", 56), font("Inter-SemiBold.ttf", 38)
ease = lambda x: x * x * (3 - 2 * x)

spec = json.load(open(sys.argv[1])); out = sys.argv[2]; base = os.path.dirname(os.path.abspath(sys.argv[1]))
# ---------- voice: split the take at its long pauses, natural pitch, short gaps
y, _ = librosa.load(os.path.join(base, spec["take"]), sr=24000)
parts = V.split_lines(y, [l["text"] for l in spec["lines"]])
GAP, LEAD = 0.35, 0.25
t = LEAD; timing = []
for p in parts: d = len(p) / 24000; timing.append((t, t + d)); t += d + GAP
END_CARD = 3.2 if spec.get("end_card", True) else 0
DUR = timing[-1][1] + 0.4 + END_CARD
voice = np.zeros(int(DUR * 24000))
for (a, b), p in zip(timing, parts): i = int(a * 24000); voice[i:i + len(p)] += p
voice = librosa.resample(voice, orig_sr=24000, target_sr=SR)
# ---------- shot list in time
shots = []
for li, (L, (a, b)) in enumerate(zip(spec["lines"], timing)):
    s0 = a - (LEAD if li == 0 else GAP / 2); s1 = (timing[li + 1][0] - GAP / 2) if li + 1 < len(timing) else timing[-1][1] + 0.4
    n = len(L["shots"])
    for k, sh in enumerate(L["shots"]):
        shots.append(dict(sh, t0=s0 + (s1 - s0) * k / n, t1=s0 + (s1 - s0) * (k + 1) / n, line=li))
imgs = {}
def img(name):
    if name not in imgs: imgs[name] = Image.open(os.path.join(base, name)).convert("RGB")
    return imgs[name]
from PIL import ImageFilter, ImageEnhance
BGS = {}
CW, CH, CX, CY = 1000, 563, 40, 560          # "card" layout for landscape images (used by the before/after reels)
def card_of(name, z):
    src = img(name); sw, shh = src.size; ar = CW / CH
    cw, ch = (shh * ar, shh) if sw / shh > ar else (sw, sw / ar); cw, ch = cw / z, ch / z
    return src.resize((CW, CH), Image.LANCZOS, box=(sw / 2 - cw / 2, shh / 2 - ch / 2, sw / 2 + cw / 2, shh / 2 + ch / 2))
def card_frame(sh, t, u):
    name = sh["img"]
    if name not in BGS:
        src = img(name); sw, shh = src.size; s = max(W / sw, H / shh)
        bg = src.resize((int(sw * s) + 1, int(shh * s) + 1)).crop((0, 0, W, H)).filter(ImageFilter.GaussianBlur(40))
        BGS[name] = ImageEnhance.Brightness(bg).enhance(0.45)
    fr = BGS[name].copy(); z = 1.0 + 0.06 * u
    c = card_of(name, z)
    if sh.get("wipe_to"):
        c2 = card_of(sh["wipe_to"], z); w = ease(min(1, max(0, (t - sh["t0"] - 0.6) / 1.4)))
        x = int(CW * w)
        if x > 0: c.paste(c2.crop((0, 0, x, CH)), (0, 0))
    m = Image.new("L", (CW, CH), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, CW - 1, CH - 1], 26, fill=255)
    fr.paste(c, (CX, CY), m)
    d = ImageDraw.Draw(fr, "RGBA")
    if sh.get("wipe_to"):
        if 0 < x < CW: d.rectangle([CX + x - 3, CY, CX + x + 3, CY + CH], fill=(255, 255, 255, 255))
        for txt, xx, on in (("BEFORE", CX + CW - 24, x < CW - 200), ("AFTER", CX + 24, x > 200)):
            if not on: continue
            tw = d.textlength(txt, font=F_SMALL); x0 = xx - tw - 28 if txt == "BEFORE" else xx
            d.rounded_rectangle([x0, CY + 20, x0 + tw + 28, CY + 74], 12, fill=(0, 0, 0, 170)); d.text((x0 + 14, CY + 25), txt, font=F_SMALL, fill=(255, 255, 255, 255))
    if sh.get("tag"):
        tw = d.textlength(sh["tag"], font=font("Inter-SemiBold.ttf", 26)); x0 = CX + 18; y0 = CY + CH - 50
        d.rounded_rectangle([x0, y0, x0 + tw + 24, y0 + 36], 10, fill=(0, 0, 0, 150)); d.text((x0 + 12, y0 + 3), sh["tag"], font=font("Inter-SemiBold.ttf", 26), fill=(235, 235, 235, 255))
    return fr
def frame_of(sh, t):
    if sh.get("fit") == "card": return card_frame(sh, t, ease(min(1, max(0, (t - sh["t0"]) / (sh["t1"] - sh["t0"])))))
    src = img(sh["img"]); u = ease(min(1, max(0, (t - sh["t0"]) / (sh["t1"] - sh["t0"]))))
    ar = W / H; sw, shh = src.size
    cw, ch = (shh * ar, shh) if sw / shh > ar else (sw, sw / ar)
    mv = sh.get("move", "in"); z = 1.0 + 0.10 * (u if mv != "out" else 1 - u)
    if mv == "punch": tt = t - sh["t0"]; z = 1.0 + 0.18 * max(0, 1 - tt / 0.35) ** 2 + 0.06 * u   # snap-zoom on the first frames
    cw, ch = cw / z, ch / z
    dx = {"left": -0.05, "right": 0.05}.get(mv, 0) * u * sw; dy = {"up": -0.05, "down": 0.05}.get(mv, 0) * u * shh
    cx, cy = sw / 2 + dx, shh / 2 + dy
    cx = min(max(cx, cw / 2), sw - cw / 2); cy = min(max(cy, ch / 2), shh - ch / 2)
    return src.resize((W, H), Image.LANCZOS, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
rng = np.random.default_rng(4)
streaks = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(60, 140), rng.uniform(0.6, 1.4)) for _ in range(150)]
def rain(fr, t):
    d = ImageDraw.Draw(fr, "RGBA")
    for (x, y0, L, s) in streaks:
        yy = (y0 + t * 2400 * s) % (H + 200) - 200; xx = (x - t * 180 * s) % W
        d.line([(xx, yy), (xx - 0.12 * L, yy + L)], fill=(225, 232, 240, 65), width=2)
PLINKS = []
def drip(fr, sh, t):
    x, y0, y1, per = sh["drip"]; d = ImageDraw.Draw(fr, "RGBA")
    k = ((t - sh["t0"]) % per) / per
    X, Y0, Y1 = x * W, y0 * H, y1 * H
    if k < 0.55: r = 6 + 12 * k; d.ellipse([X - r * 0.8, Y0, X + r * 0.8, Y0 + r * 1.7], fill=(210, 228, 240, 170))
    else:
        q = (k - 0.55) / 0.45; Y = Y0 + (Y1 - Y0) * q * q; d.ellipse([X - 9, Y, X + 9, Y + 28], fill=(210, 228, 240, 190))
    if 0 < k < 0.08 and t > sh["t0"] + 0.05: d.ellipse([X - 40 * k / 0.08, Y1 + 10, X + 40 * k / 0.08, Y1 + 22], outline=(220, 235, 245, 160), width=3)
TOP = Image.new("L", (1, H)); [TOP.putpixel((0, yy), int(150 * max(0, 1 - yy / 760) ** 1.4)) for yy in range(H)]; TOP = TOP.resize((W, H))
BOT = Image.new("L", (1, H)); [BOT.putpixel((0, yy), int(170 * max(0, (yy - 1000) / 920) ** 1.2)) for yy in range(H)]; BOT = BOT.resize((W, H))
DARK = Image.new("RGB", (W, H), (8, 10, 14))
def centered(d, txt, f, y, fill, stroke=6, x_off=-40):
    tw = d.textlength(txt, font=f); d.text(((W - tw) / 2 + x_off, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0, fill[3] if len(fill) > 3 else 255))
def wrap(d, txt, f, maxw):
    words, lines, cur = txt.split(), [], ""
    for w_ in words:
        if d.textlength((cur + " " + w_).strip(), font=f) <= maxw: cur = (cur + " " + w_).strip()
        else: lines.append(cur); cur = w_
    return lines + [cur]
# subtitle chunks: split each line into sentences, time them by length
subs = []
for L, (a, b) in zip(spec["lines"], timing):
    sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+", L["text"].replace("...", "…")) if s.strip()]
    tot = sum(len(s) for s in sents); t0 = a
    for s in sents: d_ = (b - a) * len(s) / tot; subs.append((t0, t0 + d_, s)); t0 += d_
logo = Image.open(LOGO).convert("RGB"); logo = logo.resize((820, int(820 * logo.height / logo.width)), Image.LANCZOS)
def end_card(t):
    fr = Image.new("RGB", (W, H), (0, 0, 0)); a = min(1, t / 0.3)
    fr.paste(logo, ((W - logo.width) // 2 - 60, 520)); d = ImageDraw.Draw(fr, "RGBA")
    centered(d, "FREE HONEST ROOF HEALTH REPORT", font("Oswald-Bold.ttf", 64), 1060, (245, 197, 66, int(255 * a)), 0, -60)
    centered(d, "Owner-operated · No salespeople", F_SMALL, 1150, (255, 255, 255, int(255 * a)), 0, -60)
    centered(d, "360-889-2532", font("Oswald-Bold.ttf", 110), 1205, (255, 255, 255, int(255 * a)), 0, -60)
    centered(d, "Tap our profile to book · monarchome.com", F_SMALL, 1350, (220, 220, 220, int(255 * a)), 0, -60)
    centered(d, "Clark County, WA", F_SMALL, 1410, (170, 170, 170, int(255 * a)), 0, -60)
    if a < 1: fr = Image.blend(Image.new("RGB", (W, H)), fr, a)
    return fr
# ---------- render
p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                      "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", out + ".v.mp4"], stdin=subprocess.PIPE)
XF = 0.3
for i in range(int(DUR * FPS)):
    t = i / FPS
    if END_CARD and t >= DUR - END_CARD: p.stdin.write(end_card(t - (DUR - END_CARD)).tobytes()); continue
    k = max(j for j, s in enumerate(shots) if s["t0"] <= t or j == 0); sh = shots[k]
    fr = frame_of(sh, t)
    if k + 1 < len(shots) and t > shots[k + 1]["t0"] - XF:                 # crossfade into the next shot
        fr = Image.blend(fr, frame_of(shots[k + 1], t), (t - (shots[k + 1]["t0"] - XF)) / XF)
    if sh.get("rain"): rain(fr, t)
    if sh.get("drip"): drip(fr, sh, t)
    L = spec["lines"][sh["line"]]
    fr = Image.composite(DARK, fr, BOT)
    if L.get("title"): fr = Image.composite(DARK, fr, TOP)
    d = ImageDraw.Draw(fr, "RGBA")
    lt = t - timing[sh["line"]][0]
    if L.get("title"):
        a = 1 if (sh["line"] != 0 or spec.get("hook_instant")) else min(1, max(0, (t - shots[0]["t0"]) / 0.25))
        FT = font("Oswald-Bold.ttf", L.get("title_size", 112)) if L.get("title_size") else F_TITLE
        for li_, line in enumerate(L["title"]): centered(d, line, FT, L.get("title_y", 270) + li_ * int(FT.size * 1.14), (255, 255, 255, int(255 * a)), 5)
    if L.get("label"):
        b_ = min(1, max(0, (lt + 0.1) / 0.3)); tw = d.textlength(L["label"], font=F_LABEL); x = (W - tw) / 2 - 40
        d.rounded_rectangle([x - 30, 328, x + tw + 30, 422], 14, fill=(245, 197, 66, int(240 * b_))); d.text((x, 336), L["label"], font=F_LABEL, fill=(10, 10, 10, int(255 * b_)))
    for (a0, a1, s) in subs:
        if a0 <= t < a1 + 0.15:
            for j, line in enumerate(wrap(d, s, F_SUB, 760)): centered(d, line, F_SUB, 1240 + j * 62, (255, 255, 255, 255), 4)
            break
    p.stdin.write(fr.tobytes())
p.stdin.close(); p.wait()
# ---------- audio: voice + rain bed under rainy shots + a soft whoosh into the end card
n = int(DUR * SR); bed = np.zeros(n); rg = np.random.default_rng(2)
from scipy.signal import butter, lfilter
noise = lfilter(*butter(2, [800 / (SR / 2), 9000 / (SR / 2)], "band"), rg.normal(size=n)); noise = noise / np.abs(noise).max() * 0.05
env = np.zeros(n)
for s in shots:
    if s.get("rain"): env[int(s["t0"] * SR):int(s["t1"] * SR)] = 1
env = np.convolve(env, np.ones(int(0.3 * SR)) / int(0.3 * SR), "same"); bed = noise * env
for s_ in shots:                                  # a plink every time a drip lands in the bucket
    if s_.get("drip"):
        per = s_["drip"][3]; tt = s_["t0"] + per
        while tt < s_["t1"]:
            i = int(tt * SR); m = int(0.12 * SR); ts = np.arange(m) / SR
            if i + m < n: bed[i:i + m] += 0.35 * np.sin(2 * np.pi * (1400 - 500 * ts / 0.12) * ts) * np.exp(-ts * 45)
            tt += per
mix = bed + np.pad(voice, (0, max(0, n - len(voice))))[:n] * 0.9
sf.write(out + ".a.wav", np.stack([mix, mix], 1) / max(1, np.abs(mix).max() / 0.95), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", out + ".v.mp4", "-i", out + ".a.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-af", "loudnorm=I=-14:TP=-1.5", "-shortest", out], check=True)
os.remove(out + ".v.mp4"); os.remove(out + ".a.wav")
print("ok", out, round(DUR, 2), "s")
