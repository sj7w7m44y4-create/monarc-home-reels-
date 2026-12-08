# Voice — Monarc Home (Logan)

Update this when Logan corrects a script. Newest corrections win.

## Who's talking
Logan, owner of Monarc Home Improvement, Vancouver WA. Owner-operated roofing: he's the
one who shows up, inspects, and stands behind it. Former top closer, so he's direct and
confident, not salesy. Talks like a guy on a job site, not a brochure.

## Who's listening
Clark County / Portland-metro homeowners, 30–65. Busy, skeptical of contractors, burned
before or heard horror stories. They want to feel smart, not sold to.

## How it sounds
- Short sentences. Contractions. Plain words. Dry humor.
- Confident, never cocky. Funny, never goofy for its own sake.
- Talks to "you" (the homeowner), about real roofs in the rain.

## Facts we can use (all stated by Logan)
- Owner-operated. Free roof inspection. No-pressure estimate.
- 20-year workmanship warranty on all projects.
- Malarkey shingles and roof system.
- Box vents standard; ridge venting available as an upgrade.
- Economy option exists for tight budgets.
- "No payments for one full year" (with approved credit). NEVER say "financing".
- Licensed in Washington (#MONARH*753Q4). Do not claim Oregon licensing yet.
- Website: monarchome.com · Phone on screen: (360) 409-3167 (confirm with Logan before
  switching to the GoHighLevel number).

## Voiceover (LOCKED - Logan: "literally perfect", Dec 8 2026)
DEFAULT = ElevenLabs Adam, pitched up to the Roblox meme sound, + Logan's own huss clip. Reference: `videos/2026-12-08-in-this-town-lights-roblox-v2.mp4`.
How to make it for a new reel (fully automatic, no steps for Logan):
1. ElevenLabs connector `creative_generate_speech`: voice_id `pNInz6obpgDQGcFmaJgB` ("Adam - Dominant, Firm"), model `eleven_v4`.
   Prompt = every script line EXCEPT the huss line, one line per row, in order, each row but the last ending in " [long pause]"
   (that is how voice_eleven.py cuts the lines apart). ~400-450 credits per take. Pick the take whose pitch is closest to ~134 Hz.
2. `creative_get_generations` -> download the take's preview_url with curl to `roblox/renders/EP/take.mp3`
   (works because Logan allowed elevenlabsusercontent.com in his network settings).
3. `tools/make_reel.sh EP` sees take.mp3 and runs `tools/voice_eleven.py`: splits the take into lines (one pause per sentence end),
   pitches it up by the LOCKED ratio 1.438 (6.3 semitones, pitch + speed together by resampling; never time-stretch = echo),
   and drops in the huss.
- Huss: always Logan's clip `roblox/assets/audio/huss.wav` (one "Huss Huss Huss", background music removed). Never re-make it.
  In lines.json write a line starting with "Huss".
- Flow: ~0.22 s between sentences, ~0.14 s before the huss, ~0.18 s after it.
- Fallback if ElevenLabs is unavailable: free Kokoro `am_adam` via `tools/voice.py` (same pitch-up, pitch-locked). Tell Logan.
- No music in voice tests. In finished videos: light sound effects only, no beeping, one fixed volume level (tools/mix.py).
Burn word-level captions timed to the voice.

## Brand look
Logo: assets/logo.png (white script "Monarc" + HOME IMPROVEMENT on black). Use it on every end card.
House style: 3D (three.js), nighttime, per examples/2026-12-08-christmas-lights-3d/.
Black and white, script logo, white on black. One accent color allowed for emphasis
(warm yellow #F5C542 reads well on black). Bold sans for on-screen text.

## Never
- "Financing". Fake urgency ("only 2 spots left!"). Invented customer stories or numbers.
- Naming or mocking a real competitor. Fear-mongering.
- Hype words: "game-changer", "elevate", "dive in", "unlock".
