# Monarc Roblox-style animation pipeline

Blender models it. three.js animates and renders it. Remotion captions it.

```
tools/setup.sh                  # once per fresh session: Blender (bpy), voice, three.js, Remotion deps
tools/make_reel.sh EPISODE      # script -> finished, captioned, voiced MP4 in renders/EPISODE/
```

## The pieces

| Step | Tool | Where |
| --- | --- | --- |
| 1. 3D models | **Blender 5.3** (as the `bpy` Python module, no screen needed) | `blender/build_assets.py` -> `web/assets/*.glb` |
| 2. Characters, animation, camera, lighting, lens blur | **three.js 0.170** in headless Chrome | `web/engine.js`, `web/episodes/EPISODE.js` |
| 3. Voice | Kokoro, voice **am_adam** (free, commercial use OK) | `tools/voice.py`; "Huss!" lines become quick 0.3 s bursts |
| 4. Sound effects | Web Audio sound kit, rendered offline | `sound/scores/EPISODE.js`, `tools/mix.py` (-14 LUFS) |
| 5. Captions | **Remotion 4** + `@remotion/captions` (viral style: ALL CAPS, heavy white, black outline, spoken word yellow) | `captions/` |

## Assets (Blender)

- `character.glb`: R6-style blocky body with rounded bevels and joints `Hip_L/R`, `Shoulder_L/R`, `Neck`, `HatSocket`, plus a `FaceDecal` card that three.js swaps faces on.
- `accessories.glb`: beanie with pompom, cap, short hair, long hair, scarf.
- `house.glb`: siding walls, modelled shingle courses with tab cuts, fascia, gutter, downspout, door, shuttered windows, porch, chimney. Empties `EaveLine` and `RoofEdgeFront` mark where lights, staples and clips go.
- `props.glb`: ladder, staple gun, staple, clip, bulb, mug, bucket, flashlight, swim ring, duck, pine, bush, mailbox, fence.
- `attic.glb`: plank walls, rafters, ridge beam, insulation batts.

Materials are named (`Shirt`, `Pants`, `Skin`, `Siding`, `Roof`, `Door`, `Hat`...) so episodes recolour them freely. To add a model, add it to `build_assets.py` and re-run it.

## Writing an episode

`web/episodes/NAME.js` default-exports `{ duration, async setup(S, VO) { ...build...; return (t) => { ...pose everything for time t... } } }`.
`S` gives you `house()`, `attic()`, `prop(name)`, `lights(house)`, `street()`, `character({shirt, pants, hat, hatColor, hair, scarf})`,
`setLook('day'|'golden'|'storm'|'night'|'interior')`, `look(cameraPos, target, aperture)`, `moves.walk/run/wave/crossArms/point/cheer/reachUp/sit/shrug/idle`.
Characters have `.face('neutral'|'smile'|'happy'|'smug'|'determined'|'sad'|'cry'|'shock'|'blink')`, `.pose({...})`, `.place(x,y,z,rotY)`, `.hold(prop,'R')`.
Everything must be a function of `t` only, so any frame can be rendered on its own. The script lives in `renders/NAME/lines.json` (copy from `web/episodes/NAME.lines.json`).

See `web/episodes/demo.js` for a complete example.

## Speed (this machine, no GPU)

About 1.2 s per frame for three.js, so a 20 s reel is about 12 minutes; Remotion captions add about 1 minute. Run long renders in the background and poll; frames are saved as they go, so an interrupted render resumes.

Remotion is free for individuals and companies of up to 3 people (remotion.dev/license).
