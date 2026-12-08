import sys, json, base64, threading, http.server, functools, socketserver, numpy as np, soundfile as sf
d, vo_path, out = sys.argv[1:4]
vo = json.load(open(vo_path))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=d); h.log_message = lambda *a: None
srv = socketserver.TCPServer(("127.0.0.1", 0), h); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(); pg.add_init_script(f"window.VO={json.dumps(vo)};")
    pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_function("window.ready===true", timeout=120000)
    o = pg.evaluate("window.OUT"); b.close()
a = np.frombuffer(base64.b64decode(o["b64"]), dtype=np.float32).reshape(-1, 2)
sf.write(out, a, 48000); print("peak", o["peak"], "secs", len(a)/48000)
