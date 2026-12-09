# Reel styles

When Logan names a style ("make a Roblox Town reel about X"), build it exactly as written here. New styles get their own section.

## Style 1: "Roblox Town" (approved Dec 8 2026, "literally perfect")
Reference video: `videos/2026-12-08-clark-county-lights-ghl.mp4` (Clark County Christmas lights). Match it.

**Format**: viral "In this town..." Roblox-style story. 15-25 s, 1080x1920, 30 fps, H.264 + AAC.

**Script shape** (lines.json, one sentence per beat):
1. Hook: "In Clark County, Washington, everyone <does the wrong thing>." (Clark County ALWAYS in the first line)
2. Why that's bad, in one plain sentence (the problem).
3. "Everyone... except me."
4. "Huss huss huss" (Logan's clip, Logan working fast; one jump cut per breath).
5. The fix in short punchy fragments ("Clips. Zero holes. Zero leaks.").
6. Time jump ("January.") -> the neighbours' consequence (funny, exaggerated).
7. "Mine is <fine>." (smug Logan)
8. `endcard` line: "Clark County's number one roofer... according to my mom." (the #1 claim is only ever this joke)
9. "Free roof inspections. Tap my profile."

**Look** (Blender assets + three.js, `roblox/web/engine.js`): blocky R6 Roblox characters with canvas faces, pastel houses,
golden-hour street, depth of field, soft bloom, vignette. Logan = black shirt, blue jeans, black beanie with white trim, smug/
determined faces. Neighbours = bright shirts, red beanie, scarf. Big macro close-ups for the "problem" and "fix" beats.
Storm look for the time jump. Attic interiors for consequences. Episode template: `roblox/web/episodes/lights_cc.js`.

**Voice** (see content/voice.md): ElevenLabs Adam `pNInz6obpgDQGcFmaJgB`, eleven_v4, lines separated by `[long pause]`,
pitched up by the locked ratio 1.438 (Roblox meme sound). Huss = Logan's clip `roblox/assets/audio/huss.wav`, never re-made.

**Captions** (Remotion, `roblox/captions`): ALL CAPS Montserrat 900, white with thick black outline, spoken word in yellow
#FFE14D, 2-3 words at a time, mid-screen (y 1190, centred at x 455 to stay clear of the right-hand buttons). Huss caption
bigger, all yellow. 📍 "Clark County, WA" pin tag for the first 3 s.

**End card**: black, Monarc logo, "CLARK COUNTY'S #1 ROOFER*" + "*according to my mom", 360-889-2532 in Kaushan Script,
yellow FREE ROOF INSPECTION button, "Tap my profile to book / monarchome.com". Starts on the `endcard` line.

**Sound**: light effects only (thunks, clicks, whoosh), no music, no beeps, one fixed loudness (-14 LUFS).

**Safe area** (all text, every platform): nothing above y 230, nothing below y 1440, keep x 900+ clear between y 560-1500.
Checked against Instagram, Facebook and TikTok UI on Dec 8 2026.

**Build**: `roblox/tools/make_reel.sh EPISODE` with `renders/EPISODE/lines.json` + `take.mp3` (ElevenLabs take).
**Post**: GAMEPLAN.md "Posting accounts" (Instagram + Facebook via Windsor, TikTok via Buffer), same caption everywhere,
only after Logan's yes. Before re-trying any post that was interrupted, check it did not already go live.

## Style 2: "Monarc Pro" (approved Dec 8 2026) - realistic, professional info reels
Reference video: `videos/2026-12-08-3-signs-storm-monarc-pro.mp4` ("3 Signs Your Roof Won't Survive the Next Big Storm").
**Look**: photorealistic AI stills (ElevenLabs `flux-3-image`, 9:16, 1K ~290 credits each; hero hook may be 2K), animated in
`pro/compose.py`: slow push/pan per shot, crossfades, rain on outdoor storm shots, dark gradient behind text. NO people
(no hands either - crop them out). 6-8 photos per reel.
**Type**: titles + labels in Oswald (Bold/SemiBold), subtitles in Inter SemiBold (`pro/fonts/`). Yellow #F5C542 label pill per
section ("SIGN #1 ..."). Clean sentence subtitles, white with thin outline, lower third.
**Voice**: ElevenLabs "Madeline - Professional Narrator" `vFGMZkgYSmUshOKNyTXb`, eleven_v4, natural pitch, "[warm, confident]".
Speaks as WE (the company), never "I". Lines separated by "[long pause]".
**Ending (every Monarc Pro reel)**: "We're owner-operated, so there are no salespeople. Just a free, honest roof health
report. Tap our profile or call the number on screen." End card: logo, FREE HONEST ROOF HEALTH REPORT,
Owner-operated · No salespeople, 360-889-2532, Tap our profile to book · monarchome.com, Clark County, WA.
**Build**: write `pro/<slug>/spec.json` (lines: text, shots[img, move in|out|left|right|up|down, rain], label/title) + take.mp3,
then `python3 pro/compose.py spec.json out.mp4`. Cost: ~3,000-3,500 credits per reel.
