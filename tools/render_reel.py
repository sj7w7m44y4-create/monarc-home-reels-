"""Render an animated reel page (render(t) in JS) to MP4 via Playwright + ffmpeg.
usage: render_reel.py page.html vo.json out.mp4 [--frames t1,t2,...]
"""
import sys, json, subprocess, pathlib
from playwright.sync_api import sync_playwright

html_path, vo_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
frames_only = None
if len(sys.argv) > 5 and sys.argv[4] == "--frames":
    frames_only = [float(x) for x in sys.argv[5].split(",")]
vo = json.load(open(vo_path))
html = pathlib.Path(html_path).read_text().replace("__VO__", json.dumps(vo))
FPS = 30
total = vo["total"]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.set_content(html)
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(300)
    if frames_only:
        for t in frames_only:
            pg.evaluate(f"render({t})")
            pg.screenshot(path=f"{out}_{t:05.2f}.jpg", type="jpeg", quality=92)
        b.close(); sys.exit(0)
    tmp = out + ".tmp.mp4"
    ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg",
                           "-framerate", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                           "-crf", "18", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    n = int(round(total * FPS))
    for i in range(n):
        pg.evaluate(f"render({i / FPS})")
        ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
    ff.stdin.close(); rc = ff.wait(); b.close()
    if rc != 0:
        sys.exit("ffmpeg failed")
    pathlib.Path(tmp).rename(out + ".silent.mp4")
print("ok", n, "frames")
