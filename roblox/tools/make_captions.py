"""Word-level caption timing from a voice json (lines with start/end) -> Remotion captions json.
usage: make_captions.py vo.json captions.json"""
import sys, json
vo = json.load(open(sys.argv[1])); caps = []
for L in vo["lines"]:
    words = L["text"].split(); w = [len(x) + 1.5 for x in words]; tot = sum(w); t = L["start"]
    for i, wd in enumerate(words):
        d = (L["end"] - L["start"]) * w[i] / tot
        caps.append({"text": (" " if caps and i > 0 else (" " if caps else "")) + wd, "startMs": round(t * 1000), "endMs": round((t + d) * 1000), "timestampMs": round((t + d / 2) * 1000), "confidence": 1})
        t += d
json.dump({"captions": caps, "durationSec": vo["total"], "combineMs": 650}, open(sys.argv[2], "w"), indent=1)
print(len(caps), "words")
