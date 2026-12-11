# TagalogPinoyClip

Fast **Three.js + Remotion** vertical (`720×1280`, flexible `60–130 s` / default `2:05` / `126 s` / `3,780` frames @ `30 fps` CFR) **Tagalog Pinoy Clip** animated storytelling pipeline built for the viral **"2D minimalist outlined cutout characters inside warm, realistically lit Filipino 3D PBR worlds"** aesthetic:

- **Dual-Mode High-DPI 2D Character Rig (`src/characters/`):**
  - Default **`armless_floating`** mode for Tagalog Pinoy Clips: `1.12:1` white oval heads with `#141418` outlines and **8 fps deterministic hand-drawn outline boil**, zero-neck pill torsos, thin `#18181C` legs, **floating character props** (`tv_remote`, `chicharon_bag`, `wooden_ladle`, `smartphone`, `smartphone_buffering`, `duffel_bag`, `peso_bills`, `part2_sign`), Filipino household wardrobe (`long_sleeve_casual`, `sando_tank`, `casual_tshirt`, `daster_blouse`, `dress_apron`), hairstyles (`bowl_cut`, `short_crop_thick`, `short_bob_grey`, `short_bob_mama`), expressive Tagalog drama faces (`dot_blank`, `dot_frown`, `smug_grin`, `yell_teeth_bared`, `downcast_sad`, `eyes_closed_relief`, `wide_shock`, `gossip_whisper`, `mock_laugh`), poses (`lying_sofa`, `window_peek`, `jump_shock`, `hold_sign`), and **real 3D cast shadows**.
  - Full backward compatibility with **`stick_ik`** (2-bone IK stick arms + small round black ball hands) for general animated shorts.
- **6 Canonical Filipino 3D PBR Sets (`src/scenes/environments/`):**
  - `FilipinoLivingRoomEnv.ts` (`S1`: warm orange sala, red-brown sofa, armchair under split-type AC, 8 PM wall clock, framed `"ENGINEER Kuya, B.S."` diploma, flying peso cash, pink-purple dusk emotional backdrop)
  - `BarangayWindowEnv.ts` (`S2`: beige wall, jalousie window sill for neighbor Aling Susan, doorframe flash, night street passer-by)
  - `FilipinoKitchenEnv.ts` (`S3`: wood-grain cabinets, tile backsplash, stovetop pot for Mama)
  - `DeskComputerEnv.ts` (`S4`: study desk + glowing 3D monitor)
  - `StairsRouterEnv.ts` (`S5`: wooden staircase, doorway, wall power outlet with animated plug pull & Wi-Fi router with 4 sequential LEDs)
  - `BarangayStreetEnv.ts` (`S6`: night barangay street corner, Meralco pole & warm sodium lamp, hero 3D smartphone)
  - **Strict Visual Split:** ZERO black cartoon outlines on 3D environments; Thin-Lens Bokeh DOF + Selective HDR Bloom + ACES Filmic.
- **Live Code-Animated 3D Screen UIs (`src/screens/diegeticScreens.ts`):** Crisp, never-garbled 3D-mapped `CanvasTexture` screens for `WorkDashboard`, `Mga Bayarin` (green `✓ PAID` badges), `PhoneBuffering` spinner, and `PhoneChatSms` (live typing + 3-dot typing indicator + whip-away).
- **Pinoy Drama Camera Director, Transitions & Audio (`src/scenes/cameraDirector.ts`, `src/overlays/OverlayLayer.tsx`, `templates/audio/`):**
  - Rapid `~1.9 s` average cut rhythm (`66 shots` per `2:05` episode) supporting `0.1–0.3 s` micro shock flashes, punch-in jump-cut escalations, `3.7–5.0 s` screen/cliffhanger holds, and `cut` / `jump_cut` / `shake_transition` / `wipe` / `zoom_transition` / `flash_cut` transitions.
  - Dual-mode Tagalog captions (`mode="line"` line-by-line storytelling captions + `mode="pop"` 1–2 word beats) and `ImpactTextFlash`.
  - **ElevenLabs `eleven_v4`** Tagalog narration + **F-major `89.1/178.2 BPM`** Pinoy drama score + **16-sound Pinoy SFX bank** (selective cut pops/dings/clicks, rare dramatic whooshes, `PAID` stamps, router LED shutdown, phone buzz, typing pops) mastered to **`-14.0 LUFS` / `-1.2 dBTP`**.

## Verification Stills (TagalogPinoyClip v3, 720×1280)
| S1: Warm Sala & Cast | S2: Aling Susan Window Peek | S3: Mama in Kitchen |
| :---: | :---: | :---: |
| ![Sala](test_renders/pinoy_01_sala_family.jpg) | ![Window](test_renders/pinoy_02_window_susan.jpg) | ![Kitchen](test_renders/pinoy_03_kitchen_mama.jpg) |

| S4: `Mga Bayarin` PAID Screen | S5: Router Unplug & LEDs | S6: Night Street & Part 2 CTA |
| :---: | :---: | :---: |
| ![Desk](test_renders/pinoy_04_desk_bayarin.jpg) | ![Router](test_renders/pinoy_05_router_unplug.jpg) | ![Street](test_renders/pinoy_06_street_part2.jpg) |

## Repository Structure
| Path | What it is |
|---|---|
| `src/characters/` | Dual-mode (`armless_floating` + `stick_ik`) high-DPI 2D character rig with 8 fps outline boil, Filipino wardrobe/hair/expressions/poses/floating props, Tagalog lip-sync |
| `src/screens/` | Live code-animated 3D screen & wall sign `CanvasTexture` modules (`diegeticScreens.ts`) |
| `src/scenes/environments/` | 6 Filipino PBR 3D sets (`FilipinoLivingRoomEnv`, `BarangayWindowEnv`, `FilipinoKitchenEnv`, `DeskComputerEnv`, `StairsRouterEnv`, `BarangayStreetEnv`) + legacy sets |
| `src/scenes/` | `PinoyClipShort.tsx`, `pinoyClipStory.ts` (66 shots / 2:05), `PinoyVerificationShowcase.tsx` (6 stills), `cameraDirector.ts`, `pbrTextures.ts`, `postfx.tsx`, `StarterShort.tsx` |
| `src/overlays/` | Dual-mode `PopCaptions` (`line` / `pop`), `TransitionOverlay` (`wipe` / `flash_cut` / `zoom_transition`), `ImpactTextFlash`, `CameraHUD` |
| `templates/audio/` | BS.1770-4 `-14.0 LUFS` mixer (`mix.py`), F-major 89/178 BPM Pinoy drama score (`music.py`), 16-sound Pinoy SFX bank (`sfx.py`) |
| `templates/scripts/` | `render.mjs`, `export_timeline.mjs`, `stitch_2k.py`, `short_qa.py`, `gen_voice_v4.py`, `make_review_grid.py` |
| `TAGALOG_DRAMA_FORMULA.md` | Reusable 33-beat viral Tagalog family drama story, lighting, transition, and SFX playbook |

## Quick Start
```bash
# 1. Verify Node/Remotion, Chrome, FFmpeg, and Python audio/QA dependencies
bash env-setup.sh

# 2. Typecheck & render all 6 canonical 720x1280 Tagalog Pinoy Clip verification stills
npm run typecheck
npm run stills:verify

# 3. Export 66-shot (2:05) timeline & synthesize -14.0 LUFS F-major Pinoy drama audio mix
npm run timeline:pinoy
npm run audio:pinoy

# 4. (Optional) Generate ElevenLabs eleven_v4 Tagalog voiceover
python3 templates/scripts/gen_voice_v4.py --script templates/starter/SCRIPT.md --out-dir voice --model eleven_v4 --speed 1.15

# 5. Render per-shot chunks & stitch 720x1280 30fps CFR MP4 + run QA gate
npm run render:pinoy
python3 templates/scripts/short_qa.py out/pinoy_clip/pinoy-clip-720p.mp4 out/pinoy_clip/qa out/pinoy_clip/shots_qa.json
```

## License
Code and docs are MIT (`LICENSE`).
