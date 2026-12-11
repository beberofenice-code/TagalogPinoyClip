---
name: tagalog-pinoy-clip
description: Make 60-130s (default 2:05 / 126s / 3,780 frames @ 30fps CFR, ~66 rapid cuts) vertical 720x1280 Tagalog Pinoy Clip animated family drama & revenge/twist shorts in Three.js + Remotion with armless 2D outlined cutout characters + floating props + 8fps subtle outline boil (or stick-IK mode), 6 clean stylized PBR Filipino household & barangay 3D sets (ZERO world outlines), live code-animated 3D screen UIs (WorkDashboard, Mga Bayarin green PAID tracker, phone buffering, Mama's live typing SMS), micro-flash & jump-cut escalation camera grammar, shake/wipe/zoom/flash transitions, ElevenLabs eleven_v4 Tagalog voiceover, F-major 89/178 BPM drama score, 16-sound selective Pinoy SFX bank (-14 LUFS), and line-by-line Tagalog captions.
---

# TagalogPinoyClip — Three.js + Remotion Viral Tagalog 2D-in-3D Pipeline

Fast **Three.js + Remotion** vertical storytelling pipeline engineered specifically for viral **Tagalog / Taglish Filipino family drama & twist shorts** (`720×1280`, flexible `60–130 s`, default `2:05` / `126 s` / `3,780` frames @ `30 fps` CFR), pairing **armless 2D outlined cutout characters + floating props + 8 fps subtle outline boil** (with `stick_ik` also supported) inside **6 clean stylized PBR Filipino 3D household & barangay worlds**, **live code-animated 3D monitor/smartphone UIs**, **ElevenLabs `eleven_v4`** Tagalog narration, and **BS.1770-4 (`-14.0 LUFS`)** F-major drama score & selective Pinoy SFX.

## Core Specs (`pipeline.config.json`)
- **Resolution & FPS:** `720×1280` (9:16 vertical), `30 FPS` strict CFR (`-fps_mode cfr`)
- **Duration & Pacing:** `60–130 s` flexible band (default `126 s` / `2:05`, `~52–72` shots, `~1.9 s` avg cut, supporting `0.1–0.3 s` `micro_flash` shock beats, `jump_cut` punch-ins, and `3.7–5.0 s` screen/cliffhanger holds)
- **Strict Visual Split:** `#141418` 2D outlines ONLY on characters & small character props; ZERO outlines on 3D rooms, furniture, appliances, streets, or devices; Two-pass Thin-Lens Bokeh DOF + Selective HDR Bloom (`>= 1.18`) + ACES Filmic
- **Color-Temp Arc:** ~83% warm orange domestic interior (`sala`, `window`, `kitchen`, `stairs_router`), ~11% neutral realization (`desk`, close-ups), ~6% cool night blue (`street` SMS cliffhanger) + emotional pink-purple dusk backdrop option

## Key Modules
1. **Dual-Mode 2D Character Rig (`src/characters/`):** `armMode: "armless_floating"` (default for Pinoy Clips) + `"stick_ik"`, `outlineBoilFps: 8`, Filipino outfits (`long_sleeve_casual`, `sando_tank`, `casual_tshirt`, `daster_blouse`, `dress_apron`), hair (`bowl_cut`, `short_crop_thick`, `short_bob_grey`, `short_bob_mama`), faces (`dot_blank`, `dot_frown`, `smug_grin`, `yell_teeth_bared`, `downcast_sad`, `eyes_closed_relief`, `wide_shock`, `gossip_whisper`, `mock_laugh`), poses (`lying_sofa`, `window_peek`, `jump_shock`, `hold_sign`), floating props (`tv_remote`, `chicharon_bag`, `wooden_ladle`, `smartphone`, `smartphone_buffering`, `duffel_bag`, `peso_bills`, `part2_sign`), and Tagalog phoneme lip-sync.
2. **Live Code-Animated 3D Screens (`src/screens/diegeticScreens.ts`):** `createWallCertificateTexture`, `createWallClockTexture`, `ComputerScreenSurface` (`dashboard` & `Mga Bayarin` green `PAID` rows), and `PhoneScreenSurface` (`buffering` spinner & `chat` live typing + 3-dot indicator + whip-away).
3. **6 Filipino 3D PBR Sets (`src/scenes/environments/`):** `FilipinoLivingRoomEnv`, `BarangayWindowEnv`, `FilipinoKitchenEnv`, `DeskComputerEnv`, `StairsRouterEnv`, `BarangayStreetEnv`.
4. **Transitions & Captions (`src/scenes/cameraDirector.ts`, `src/overlays/OverlayLayer.tsx`):** `cut`, `jump_cut`, `shake_transition`, `wipe`, `zoom_transition`, `flash_cut`, `ImpactTextFlash`, and dual-mode `PopCaptions` (`mode="line"` / `"pop"`).
5. **Audio Engine (`templates/audio/`):** F-major `89.1/178.2 BPM` emotional score with router-unplug silence drop (`music.py`) + 16-sound selective Pinoy SFX bank (`sfx.py`: pops, dings, clicks, `PAID` stamps, router LED deaths, phone buzz, rare whooshes) -> `-14.0 LUFS` / `-1.2 dBTP` (`mix.py`).

## Production Pipeline
1. **Bootstrap:** `bash env-setup.sh` && `npm run typecheck`
2. **Story & Formula:** Follow `TAGALOG_DRAMA_FORMULA.md` (33-beat viral structure) and write Tagalog `SCRIPT.md`.
3. **Voiceover:** `python3 templates/scripts/gen_voice_v4.py --script SCRIPT.md --out-dir voice --model eleven_v4 --speed 1.15`
4. **Timeline Export:** `npm run timeline:pinoy` (or `--story src/scenes/<yourStory>.ts --out out/<slug>/timeline.json`)
5. **Visual Stills Gate:** `npm run stills:verify` (renders all 6 Filipino showcase frames into `test_renders/`)
6. **Audio Mix (`-14.0 LUFS`):** `npm run audio:pinoy`
7. **Render & QA:** `npm run render:pinoy` && `python3 templates/scripts/short_qa.py out/pinoy_clip/pinoy-clip-720p.mp4 out/pinoy_clip/qa out/pinoy_clip/shots_qa.json`
