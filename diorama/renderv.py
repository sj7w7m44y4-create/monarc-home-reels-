# render.py SAMPLES OUTDIR : resumable frames f00000.jpg ... plus sound.wav (48k stereo float)
import sys, os, base64, time, threading, functools, socketserver, http.server, struct
from playwright.sync_api import sync_playwright
n=int(sys.argv[1]); out=sys.argv[2]; os.makedirs(out,exist_ok=True); FPS=30
d=os.path.dirname(os.path.abspath(__file__))
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=d); h.log_message=lambda *x:None
srv=socketserver.TCPServer(("127.0.0.1",0),h); port=srv.server_address[1]; threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":1080,"height":1920})
    pg.goto(f"http://127.0.0.1:{port}/sb.html?samples={n}&w=1080&h=1920"); pg.wait_for_function("window.ready===true",timeout=300000)
    dur=pg.evaluate("window.DURATION"); N=int(round(dur*FPS))
    if not os.path.exists(f"{out}/sound.wav"):
        b64=pg.evaluate("""(async()=>{const r=await SOUND.renderOffline((k)=>MONARC_STYLE.sound(k),DURATION,48000,{voiceover:false});
          const u=new Uint8Array(r.inter.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);})()""")
        raw=base64.b64decode(b64); fr=len(raw)//8
        hdr=b'RIFF'+struct.pack('<I',36+len(raw))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,3,2,48000,48000*8,8,32)+b'data'+struct.pack('<I',len(raw))
        open(f"{out}/sound.wav","wb").write(hdr+raw); print("sound ok",fr/48000,"s",flush=True)
    t0=time.time(); done=0
    for i in range(N):
        f=f"{out}/f{i:05d}.jpg"
        if os.path.exists(f): continue
        u=pg.evaluate(f"(()=>{{seek({i/FPS});return document.getElementById('c').toDataURL('image/jpeg',0.93)}})()")
        open(f+".tmp","wb").write(base64.b64decode(u.split(",")[1])); os.rename(f+".tmp",f); done+=1
        if done%15==0: print(f"{i+1}/{N} {(time.time()-t0)/done:.1f}s/f",flush=True)
    b.close(); print("frames done",N)
