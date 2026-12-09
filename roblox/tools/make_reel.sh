#!/usr/bin/env bash
# One command, start to finish:  tools/make_reel.sh EPISODE
# Needs: web/episodes/EPISODE.js, sound/scores/EPISODE.js, renders/EPISODE/lines.json (the script)
# Optional: renders/EPISODE/take.mp3 = one ElevenLabs Adam take of the script -> used instead of the free voice
set -e
EP="$1"; ROOT="$(cd "$(dirname "$0")/.." && pwd)"; R="$ROOT/renders/$EP"; mkdir -p "$R"
cd "$ROOT"
[ -f web/assets/character.glb ] || python3 blender/build_assets.py web/assets                 # 1. Blender models
if [ -f "$R/take.mp3" ]; then python3 tools/voice_eleven.py "$R/take.mp3" "$R/lines.json" "$R/vo"   # 2a. ElevenLabs Adam take, pitched up
else python3 tools/voice.py "$HOME/tts" "$R/lines.json" "$R/vo"; fi                                # 2b. free Kokoro Adam
DUR=$(python3 -c "import json,re;s=open('web/episodes/$EP.js').read();m=re.search(r'duration:\s*([0-9.]+)',s);print(m.group(1) if m else json.load(open('$R/vo.json'))['total'])")
python3 tools/render_episode.py "$EP" "$R/$EP.mp4" --vo "$R/vo.json"                          # 3. three.js animation
python3 tools/mix.py "$EP" "$R/vo.json" "$R/mix.wav" --duration "$DUR"                          # 4. sound effects under the voice
ffmpeg -loglevel error -y -i "$R/$EP.mp4" -i "$R/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$R/${EP}_av.mp4"
python3 tools/make_captions.py "$R/vo.json" "$R/captions.json"
python3 -c "import json;p='$R/captions.json';c=json.load(open(p));c['durationSec']=float('$DUR');L=json.load(open('$R/vo.json'))['lines'];E=[x for x in L if x.get('endcard')];c['endCardSec']=round(E[0]['start']-0.15 if E else L[-1]['end']+0.25,2);c['locationTag']='Clark County, WA';json.dump(c,open(p,'w'))"
cd captions && node render.mjs "$R/${EP}_av.mp4" "$R/captions.json" "$R/${EP}_final.mp4"     # 5. Remotion captions
echo "DONE: $R/${EP}_final.mp4"
