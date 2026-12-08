"""Render White Model stills. usage: wm_stills.py DIR vo.json OUTPREFIX samples t1,t2,..."""
import sys, json, base64, threading, http.server, functools, socketserver, time
d, vo_path, out, samples, times = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), [float(x) for x in sys.argv[5].split(",")]
vo = json.load(open(vo_path))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=d); h.log_message = lambda *a: None
srv = socketserver.TCPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.add_init_script(f"window.VO={json.dumps(vo)};")
    pg.goto(f"http://127.0.0.1:{port}/render.html?samples={samples}")
    try: pg.wait_for_function("window.ready===true", timeout=180000)
    except Exception: print("errors:", errs); raise
    for t in times:
        t0 = time.time()
        url = pg.evaluate(f"grab({t}, {samples})")
        open(f"{out}_{t:05.2f}.jpg", "wb").write(base64.b64decode(url.split(",")[1]))
        print(f"t={t} {time.time()-t0:.1f}s", flush=True)
    b.close()
print("errors:", errs[:5])
