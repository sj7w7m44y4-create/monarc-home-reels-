import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
model_dir, script, out = sys.argv[1], sys.argv[2], sys.argv[3]
k=Kokoro(f"{model_dir}/kokoro-v1.0.onnx", f"{model_dir}/voices-v1.0.bin")
lines=[l.strip() for l in open(script) if l.strip()]
gap=0.18; sr=24000; parts=[]; t=0.25; timing=[]
parts.append(np.zeros(int(0.25*sr),dtype=np.float32))
for l in lines:
    s,sr=k.create(l, voice="am_adam", speed=1.08, lang="en-us")
    # trim leading/trailing near-silence
    idx=np.where(np.abs(s)>0.01)[0]; s=s[max(idx[0]-240,0):idx[-1]+480]
    d=len(s)/sr; timing.append({"text":l,"start":round(t,3),"end":round(t+d,3)})
    parts.append(s.astype(np.float32)); parts.append(np.zeros(int(gap*sr),dtype=np.float32)); t+=d+gap
tail=2.2; parts.append(np.zeros(int(tail*sr),dtype=np.float32))
a=np.concatenate(parts); sf.write(out+".wav",a,sr)
json.dump({"lines":timing,"total":round(len(a)/sr,3)},open(out+".json","w"),indent=1)
print(json.dumps(timing,indent=0)); print("total",len(a)/sr)
