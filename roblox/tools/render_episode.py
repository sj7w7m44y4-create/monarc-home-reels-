"""Render a three.js episode to frames/video (no captions; Remotion adds those).
usage:
  render_episode.py EPISODE OUT.mp4 [--vo vo.json] [--frames t1,t2,...]   # --frames writes OUT_<t>.jpg stills instead
Frames are written to a folder next to OUT and reused if a render is interrupted (resumable).
"""
import sys, os, json, base64, time, threading, functools, socketserver, http.server, subprocess, argparse
ap = argparse.ArgumentParser(); ap.add_argument("episode"); ap.add_argument("out"); ap.add_argument("--vo"); ap.add_argument("--frames"); ap.add_argument("--fps", type=int, default=30)
a = ap.parse_args()
WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web")
vo = json.load(open(a.vo)) if a.vo else None
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=WEB); h.log_message = lambda *x: None
srv = socketserver.TCPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    if vo: pg.add_init_script(f"window.VO={json.dumps(vo)};")
    pg.goto(f"http://127.0.0.1:{port}/render.html?ep={a.episode}")
    try: pg.wait_for_function("window.ready===true", timeout=180000)
    except Exception: print("page errors:", errs); raise
    grab = lambda t: base64.b64decode(pg.evaluate(f"(()=>{{render({t});return document.querySelector('canvas').toDataURL('image/jpeg',0.92)}})()").split(",")[1])
    if a.frames:
        for t in [float(x) for x in a.frames.split(",")]:
            open(f"{os.path.splitext(a.out)[0]}_{t:05.2f}.jpg", "wb").write(grab(t))
        print("stills ok", [e for e in errs if "favicon" not in e][:3]); sys.exit(0)
    dur = pg.evaluate("window.DURATION"); n = int(round(dur * a.fps))
    fd = os.path.splitext(a.out)[0] + "_frames"; os.makedirs(fd, exist_ok=True)
    t0 = time.time(); done = 0
    for i in range(n):
        f = f"{fd}/f{i:05d}.jpg"
        if os.path.exists(f): continue
        open(f + ".tmp", "wb").write(grab(i / a.fps)); os.rename(f + ".tmp", f); done += 1
        if done % 30 == 0: print(f"frame {i+1}/{n}  {(time.time()-t0)/done:.2f}s/frame", flush=True)
    b.close()
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(a.fps), "-i", f"{fd}/f%05d.jpg", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", a.out], check=True)
print("ok", a.out, n, "frames", [e for e in errs if "favicon" not in e][:3])
