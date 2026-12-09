# Reel styles

When Logan names a style ("make a Roblox Town reel about X"), build it exactly as written here. New styles get their own section.

## Style 1: "Roblox Town" (approved Dec 8 2026, "literally perfect")
Reference video: `videos/2026-12-08-clark-county-lights-ghl.mp4` (Clark County Christmas lights). Match it.

**Format**: viral "In this town..." Roblox-style story. 1080x1920, 30 fps, H.264 + AAC.
New reels (from Dec 9 2026): 45-60 s, script shape "In this town v2" below. The banked 15-25 s reels (buckets, raccoons, wind,
gutters) keep the old shape.

### LOCKED vs CHANGES EVERY REEL (Logan, Dec 9 2026 - "DO NOT do anything different")
**LOCKED - copy the last Roblox reel exactly (`videos/2026-12-10-gutters.mp4`, `roblox/web/episodes/gutters.js`):**
- Voice: the locked voiceover in content/voice.md (ElevenLabs Adam, eleven_v4, ratio 1.438, Logan's huss.wav). No new voice, model,
  ratio, effects or delivery tags.
- Animation style: blocky R6 characters with canvas faces, the same character rig, poses and moves, camera moves (camPath, slow
  push-ins), depth of field, soft bloom, vignette, macro close-ups for problem/fix beats, jump cuts on each huss breath.
- Logan's character: black shirt, blue jeans, black beanie with white trim, smug/determined faces.
- Captions, pin tag look, end card, sound design, loudness, safe areas, render settings, build pipeline.

**CHANGES EVERY REEL - never copy-paste the last town:**
- House styles (shape, size, stories, porch, garage, roof shape), siding and roof colours, street layout, trees and props,
  time of day, sky, lighting, weather, season. Neighbour characters' clothes and names change too.
- Pick a town from the table below. No two reels in a row share a town, house style, palette or lighting. Log the town in
  content/log.md so the next reel picks a different one. The pin tag reads "📍 <Town>, Clark County WA".
- New looks are added as NEW presets (engine.js LOOKS, kit.js town builders). Never edit the existing golden/day/storm presets.

| Town | Houses | Setting and props | Light and weather |
| --- | --- | --- | --- |
| Battle Ground | single-story ranch ramblers, wide low roofs | acreage, wood fences, red barn, wet pasture | flat silver overcast morning |
| Camas | old craftsman two-stories, deep porches | hillside street, big maples, paper-mill smokestack in the distance | blue hour, warm lit windows |
| Ridgefield | new-build modern farmhouses, white/black/gray | tidy subdivision, matching mailboxes, young trees | crisp cold sun, frost on lawns |
| Washougal | A-frame cabins and river homes | river bank, tall Douglas firs, boat on a trailer | morning river fog, teal tint |
| La Center | small-town main street plus split-levels | brick storefronts, one stop sign | drizzle at dusk, shiny wet street |
| Hazel Dell | 1970s split-levels and tri-levels | carports, chain-link fences, old pickups | gray noon, light mist |
| Salmon Creek | two-story suburban, 3-car garages | cul-de-sac, basketball hoops, kids' bikes | pink sunset |
| Brush Prairie | farmhouse at the end of a gravel drive | horse fence, hay bales, tractor | clear cold night, moon, porch lights |
| Hockinson | log homes on a hill | tall timber, woodpile, firewood smoke | light snow dusting |
| Vancouver (Uptown) | narrow old bungalows and Victorians | street trees, string lights, parked cars | night, wet reflections |

### Story rules (Logan, Dec 9 2026 - after v1 Battle Ground/Camas were rejected)
- Relatable homeowner situations, simple, dumb and funny, leaning to WORST-CASE disasters (ceiling caves in on Christmas
  dinner, roof blows onto a trampoline). No abstract premises (moss paying rent, roofs retiring). Reference tone:
  "Camas: worst possible moment" (videos/2026-12-20-camas-worst-moment.mp4). Innuendo OK (PG-13), nothing explicit.
- End line: "Clark County's number one roofer." said straight (Logan's call, he accepts the risk). No "according to my mom".
  End card: CLARK COUNTY'S #1 ROOFER / Owner-operated · No salespeople.
- Every NEW model (houses, furniture, props, characters' extras) is built in Blender (blender/build_town2.py -> town2.glb),
  never improvised from boxes in three.js. Check 3 stills per shot (/home/claude/stills.sh pattern) before rendering.
  Render ONE reel at a time (~1.2-2 s/frame on this machine).

### Script shape "In this town v2" (Logan's prompt, Dec 9 2026; all new funny reels)
Write a 45-to-60 second vertical short script starting with: "In this town, [an impossible rule]." Deadpan and fast, 7-9 words
a sentence on average. The rule works by a specific number. 2-3 quick examples with named characters. Personal turn: "Me?" =
Logan, the roofer, Monarc Home. End on a sharp twist, no moral. Must include: "Clark County" in the voiceover, a real roof problem,
the free honest roof health report, owner-operated / no salespeople, "Huss huss huss" (Logan's clip). Then the two end-card
lines below (`endcard` line + "Free roof inspections. Tap my profile.").

**Script shape (old, 15-25 s)** (lines.json, one sentence per beat):
1. Hook: "In Clark County, Washington, everyone <does the wrong thing>." (Clark County ALWAYS in the first line)
2. Why that's bad, in one plain sentence (the problem).
3. "Everyone... except me."
4. "Huss huss huss" (Logan's clip, Logan working fast; one jump cut per breath).
5. The fix in short punchy fragments ("Clips. Zero holes. Zero leaks.").
6. Time jump ("January.") -> the neighbours' consequence (funny, exaggerated).
7. "Mine is <fine>." (smug Logan)
8. `endcard` line: "Clark County's number one roofer." (said straight since Dec 9 2026; the old banked reels say "according to my mom")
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

**End card**: black, Monarc logo, "CLARK COUNTY'S #1 ROOFER" + "Owner-operated · No salespeople" (no mom line since Dec 9 2026), 360-889-2532 in Kaushan Script,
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
**Voice**: ElevenLabs "Kristen" `dfeOmy6Uay63tNhyO99j` (same voice as the Meta ad; Logan Dec 9 2026, replaced Madeline), eleven_v4, natural pitch, "[warm, confident]". Spell "Monarch" in prompts.
Speaks as WE (the company), never "I". Lines separated by "[long pause]".
**Ending (every Monarc Pro reel)**: "We're owner-operated, so there are no salespeople. Just a free, honest roof health
report. Tap our profile or call the number on screen." End card: logo, FREE HONEST ROOF HEALTH REPORT,
Owner-operated · No salespeople, 360-889-2532, Tap our profile to book · monarchome.com, Clark County, WA.
**Build**: write `pro/<slug>/spec.json` (lines: text, shots[img, move in|out|left|right|up|down, rain], label/title) + take.mp3,
then `python3 pro/compose.py spec.json out.mp4`. Cost: ~3,000-3,500 credits per reel (less when re-using existing images).
**16:9 images / before-after**: shot `"fit": "card"` puts a 16:9 image on a rounded card over a blurred copy of itself; optional
`wipe_to` makes a BEFORE/AFTER wipe and `tag` adds a label. Every AI before/after is tagged "AI illustration · not a Monarc job"
and the caption says the images are illustrations. Never present AI images as Monarc's real jobs.
