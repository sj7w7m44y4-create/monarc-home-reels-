"""Render a three.js reel page served from a local folder.
usage: render3d.py DIR page.html vo.json out_base [--frames t1,t2,...]
Page must define window.render(t) and set window.ready; reads window.VO.
"""
import sys, json, subprocess, pathlib, threading, http.server, functools, socketserver

d, page, vo_path, out = sys.argv[1:5]
frames_only = [float(x) for x in sys.argv[6].split(",")] if len(sys.argv) > 6 and sys.argv[5] == "--frames" else None
vo = json.load(open(vo_path))
FPS = 30

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=d)
handler.log_message = lambda *a: None
srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome",
                          args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script(f"window.VO={json.dumps(vo)};")
    pg.goto(f"http://127.0.0.1:{port}/{page}")
    try:
        pg.wait_for_function("window.ready===true", timeout=60000)
    except Exception:
        print("page errors:", errs); raise
    if frames_only:
        for t in frames_only:
            pg.evaluate(f"render({t})")
            pg.screenshot(path=f"{out}_{t:05.2f}.jpg", type="jpeg", quality=92)
        b.close(); srv.shutdown(); print("frames ok", errs); sys.exit(0)
    tmp = out + ".tmp.mp4"
    ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg",
                           "-framerate", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                           "-crf", "18", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    n = int(round(vo["total"] * FPS))
    for i in range(n):
        pg.evaluate(f"render({i / FPS})")
        ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
    ff.stdin.close(); rc = ff.wait(); b.close(); srv.shutdown()
    if rc != 0:
        sys.exit("ffmpeg failed")
    pathlib.Path(tmp).rename(out + ".silent.mp4")
print("ok", n, "frames", errs)
