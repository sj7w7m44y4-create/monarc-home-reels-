"""Render White Model frames to disk (resumable). usage: wm_frames.py DIR vo.json FRAMEDIR samples [start end]"""
import sys, json, base64, os, threading, http.server, functools, socketserver, time
d, vo_path, fd, samples = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
vo = json.load(open(vo_path)); FPS = 30; N = int(round(vo["total"] * FPS))
start = int(sys.argv[5]) if len(sys.argv) > 5 else 0; end = int(sys.argv[6]) if len(sys.argv) > 6 else N
os.makedirs(fd, exist_ok=True)
todo = [i for i in range(start, end) if not os.path.exists(f"{fd}/f{i:04d}.jpg")]
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=d); h.log_message = lambda *a: None
srv = socketserver.TCPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.add_init_script(f"window.VO={json.dumps(vo)};")
    pg.goto(f"http://127.0.0.1:{port}/render.html?samples={samples}")
    pg.wait_for_function("window.ready===true", timeout=180000)
    t0 = time.time()
    for k, i in enumerate(todo):
        url = pg.evaluate(f"grab({i / FPS}, {samples})")
        tmp = f"{fd}/f{i:04d}.tmp"
        open(tmp, "wb").write(base64.b64decode(url.split(",")[1])); os.rename(tmp, f"{fd}/f{i:04d}.jpg")
        if k % 20 == 0: print(f"frame {i} ({k+1}/{len(todo)}) {(time.time()-t0)/(k+1):.1f}s/frame", flush=True)
    b.close()
print("done", len(todo))
