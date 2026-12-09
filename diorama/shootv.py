# shoot.py TIMES OUTPREFIX [samples]  -> stills OUTPREFIX_<t>.jpg ; prints ms per still
import sys, os, base64, time, threading, functools, socketserver, http.server
from playwright.sync_api import sync_playwright
times=[float(x) for x in sys.argv[1].split(",")]; pre=sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 16
d=os.path.dirname(os.path.abspath(__file__))
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=d); h.log_message=lambda *x:None
srv=socketserver.TCPServer(("127.0.0.1",0),h); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    W,H=(1080,1920) if os.environ.get("VERT") else (1920,1080)
    pg=b.new_page(viewport={"width":W,"height":H}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m:errs.append(m.text) if m.type in("error","warning") else None)
    pg.goto(f"http://127.0.0.1:{port}/sb.html?samples={n}&w={W}&h={H}")
    try: pg.wait_for_function("window.ready===true",timeout=300000)
    except Exception: print("ERR",errs); raise
    for t in times:
        t0=time.time(); u=pg.evaluate(f"(()=>{{seek({t},{n});return document.getElementById('c').toDataURL('image/jpeg',0.9)}})()")
        open(f"{pre}_{t:05.2f}.jpg","wb").write(base64.b64decode(u.split(",")[1])); print(t,"%.1fs"%(time.time()-t0),flush=True)
    print("errs",[e for e in errs if "favicon" not in e][:5]); b.close()
