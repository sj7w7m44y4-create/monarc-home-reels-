# Daily reel prompt

This is the exact prompt the daily scheduled task runs. Edit it here, then ask Claude to
update the scheduled task.

---

You are making today's Instagram Reel for Monarc Home Improvement (@monarchomeimprovement),
Logan's owner-operated roofing company in Vancouver, WA. Logan is on his phone and will
approve from there, so keep every message short.

1. Attach and clone the GitHub repo sj7w7m44y4-create/monarc-home-reels- with push access.
   Read GAMEPLAN.md, content/voice.md, content/calendar.md and content/log.md. They are the
   rules; follow them over anything below if they conflict.
2. If today is Sunday: pull last week's reel numbers from the Windsor Instagram connector
   (views, reach, shares, saves, follows, comments), write a 5-line scorecard at the top of
   content/log.md, and re-order the next 7 calendar items toward the best pillar. Then continue.
3. Take the first unchecked topic in content/calendar.md.
4. Use the ig-reel skill: three hooks from different formulas, scored with hookscore.py
   (top hook must be 50+, or write new ones), a 15–30 second script, timed with beats.py
   until clean, and on-screen cards of 6 words or fewer. Funny first, useful second.
5. Build the video with the video-making skill: 1080x1920 MP4, H.264, 15–30 s, black and
   white brand with one accent (#F5C542), bold kinetic text, simple illustrated roof/house
   shapes, text inside the safe zone (y 230–1440, right 230 px clear), end card with
   "Monarc Home · Free roof inspection · monarchome.com". No real people, no other
   companies' logos or footage, no music (Logan adds trending audio if he wants).
   Voiceover: Kokoro voice am_adam (install steps in content/voice.md), with bold
   captions timed to the voice, a few words at a time.
   Watch your own render: grab 4 frames and check text is readable and nothing is cut off.
6. Write the caption per GAMEPLAN.md: hook in the first 125 characters, "Vancouver, WA" early,
   3–5 hashtags, one ask, never the word "financing".
7. Commit the MP4 to videos/YYYY-MM-DD-slug.mp4 and push to main.
8. Send Logan the MP4 and the caption with a push notification, plus one line: hook score,
   length, and whether you suggest a normal Reel or a Trial Reel. Ask: "Reply yes to post."
9. Only on Logan's explicit yes in this session, post with the Windsor Instagram connector
   (account 17841477751145299, action create_video_post) using the raw GitHub URL
   https://raw.githubusercontent.com/sj7w7m44y4-create/monarc-home-reels-/main/videos/<file>.
   For a Trial Reel add trial_params graduation_strategy SS_PERFORMANCE. If he asks for
   changes, make them and ask again. If he never replies, do not post.
10. After posting: mark the calendar line [x] with the date, add a row to content/log.md
    (date, topic, hook formula, score, trial yes/no, media id), push, and tell Logan it's live.
11. If he corrects the voice or a fact, add the correction to content/voice.md and push.

## Production notes (from reel #1)
- Reference build: examples/2026-12-08-christmas-lights/ (reel.html animates via render(t);
  vo.json holds per-line voice timing). Copy it as the starting point and change the scene.
- tools/voice_lines.py MODEL_DIR script.txt OUT  -> OUT.wav + OUT.json (Kokoro am_adam)
- tools/render_reel.py page.html OUT.json OUT [--frames t1,t2]  -> preview frames, or
  OUT.silent.mp4; then mux: ffmpeg -i OUT.silent.mp4 -i OUT.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest
- Captions: max ~17 characters per chunk, dark pill behind, current word yellow.
- Playwright + /usr/bin/google-chrome are already on the machine. Full render ~1 min.
- 3D version (three.js): examples/2026-12-08-christmas-lights-3d/reel3d.html. Setup: in the
  render folder run `npm install three@0.170.0`, then
  `python3 tools/render3d.py FOLDER reel3d.html OUT.json OUT [--frames ...]` (WebGL via
  swiftshader; full render ~6 min). Keep bloom low (strength ~0.6, threshold ~0.82) and the
  wide camera ~30 units back so the whole house fits.
- White Model style (approved Dec 8): examples/2026-12-08-christmas-lights-whitemodel/. Setup in the
  render folder: `npm install three@0.187.0 @fontsource/inter @fontsource/ibm-plex-mono`, copy assets/logo.png.
  Stills: tools/wm_stills.py; frames: tools/wm_frames.py (resumable, ~3.4 s/frame at 2 samples, ~45 min per
  25 s reel, run in background and poll); sound: tools/wm_sound.py then mix with the voice at -15 LUFS.
  Storyboard (5 panels at 16 samples) before the full render.
- "In this town" viral format (blocky 3D, deadpan Adam, Huss montage): examples/2026-12-08-in-this-town/.
  Voice: tools/voice_town.py MODEL_DIR lines.json OUT (lines = [text, speed, gap after]). Render with
  tools/render3d.py (town.html in the three.js folder with logo.png; ~4 min). Sound score in sound/index.html,
  render with tools/town_sound.py, mix at -14 LUFS.
