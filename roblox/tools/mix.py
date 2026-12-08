"""Render an episode's sound score and mix it under the voice.
usage: mix.py EPISODE vo.json OUT.wav [--duration SEC]"""
import sys, json, base64, threading, functools, socketserver, http.server, os, subprocess, argparse
import numpy as np, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument("ep"); ap.add_argument("vo"); ap.add_argument("out"); ap.add_argument("--duration", type=float); a = ap.parse_args()
SND = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sound")
vo = json.load(open(a.vo))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=SND); h.log_message = lambda *x: None
srv = socketserver.TCPServer(("127.0.0.1", 0), h); port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); pg = b.new_page()
    pg.add_init_script(f"window.VO={json.dumps(vo)};"); pg.goto(f"http://127.0.0.1:{port}/score.html?ep={a.ep}")
    pg.wait_for_function("window.ready===true", timeout=120000); o = pg.evaluate("window.OUT"); b.close()
sfx = np.frombuffer(base64.b64decode(o["b64"]), dtype=np.float32).reshape(-1, 2)
tmp = a.out + ".sfx.wav"; sf.write(tmp, sfx, 48000)
vwav = os.path.splitext(a.vo)[0] + ".wav"
dur = ["-t", str(a.duration)] if a.duration else []
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", vwav, "-i", tmp, "-filter_complex",
  "[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0[v];[1:a]volume=0.55[s];[v][s]amix=inputs=2:normalize=0:duration=longest[m]",
  "-map", "[m]", "-ar", "48000", *dur, a.out + ".pre.wav"], check=True); os.remove(tmp)
# one fixed gain for the whole reel (a moving leveler makes the voice sound different from line to line)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.out + ".pre.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
ms = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", a.out + ".pre.wav", "-af",
  f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={ms['input_i']}:measured_TP={ms['input_tp']}:measured_LRA={ms['input_lra']}:measured_thresh={ms['input_thresh']}:offset={ms['target_offset']}:linear=true",
  "-ar", "48000", a.out], check=True); os.remove(a.out + ".pre.wav")
print("mixed", a.out)
