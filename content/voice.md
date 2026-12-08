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

## Voiceover (LOCKED - Logan: "keep this EXACT audio style for all my future projects", Dec 8 2026)
Reference: `roblox/assets/audio/reference-final-voice.mp3`. Match it every time.
- Voice: Kokoro `am_adam`, raised 7 semitones with the formants (Roblox/chipmunk sound), tempo 1.12.
  Never time-stretch the voice (it causes echo); `roblox/tools/voice.py` does it the right way.
- Huss: always Logan's own clip `roblox/assets/audio/huss.wav` (one "Huss Huss Huss", background music removed). In lines.json write a line
  starting with "Huss" and voice.py drops the clip in, matched to the voice's loudness. Never synthesize a huss.
- Flow: ~0.22 s between sentences, ~0.14 s before the huss, ~0.18 s after it. Tiny fades on every cut.
- No ElevenLabs needed. Model files: `kokoro-v1.0.onnx` and `voices-v1.0.bin` from
  github.com/thewh1teagle/kokoro-onnx releases (model-files-v1.0), in `$HOME/tts` (tools/setup.sh does this).
No music or sound effects in voice tests; music/SFX only get added when the full video is made.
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
