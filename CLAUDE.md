# CLAUDE.md — TagalogPinoyClip Three.js + Remotion 2D-in-3D Pipeline Rules

## Default Output Specifications (`pipeline.config.json`)
- **Renderer:** Fast **Three.js + Remotion** (`@remotion/three`, `@react-three/fiber`, `@react-three/postprocessing@3.0.4`, `postprocessing`)
- **Resolution:** **`720×1280`** (9:16 vertical 720p)
- **Duration:** Flexible **`60–130 seconds`** (default **`2:05` / `126 s` / `3,780` frames**, `~52–72` shots, `~1.9 s` average cut)
- **Frame Rate:** **`30 FPS`** constant frame rate (`CFR`, enforced via FFmpeg `-fps_mode cfr`)
- **Post-Processing:** Two-pass **Thin-Lens Bokeh Depth of Field** + **Selective HDR Bloom** (`luminanceThreshold >= 1.18`) + **ACES Filmic** tone mapping (`src/scenes/postfx.tsx`)
- **Audio Mix:** **`-14.0 LUFS`** integrated / **`-1.2 dBTP`** true peak, `48 kHz` stereo -> `256 kbps` AAC (`templates/audio/mix.py`, F-major `89.1/178.2 BPM` `music.py`, 16-sound selective `sfx.py`)
- **Overlays (`src/overlays/OverlayLayer.tsx`):** Line-by-line Tagalog storytelling captions (`mode="line"`, white `#ffffff` narrator + `#ffe678` quoted dialogue) or `1–2` word `mode="pop"` beats + `TransitionOverlay` (`wipe`, `flash_cut`, `zoom_transition`) + `ImpactTextFlash`

## Strict Visual Split — "2D Outlined Cutout Characters Inside Warm Filipino 3D PBR Worlds"
- **ZERO OUTLINES ON THE 3D ENVIRONMENT:** Never apply black cartoon outlines, inverted hulls, or screen-space ink passes to 3D Filipino rooms, sofas, kitchen cabinets, stairs, routers, phones, or barangay streets.
- **Dual-Mode High-DPI 2D Character Rig (`src/characters/`):**
  - Crisp `900×1350` 2D vector canvas rigs on upright camera-facing cards (`CharacterRig2D.ts`) casting **real 3D shadows**.
  - **Tagalog Pinoy Clip Default (`armMode: "armless_floating"` + `outlineBoilFps: 8`):** Armless cutout torsos, floating character props (`tv_remote`, `chicharon_bag`, `wooden_ladle`, `smartphone`, `duffel_bag`, `part2_sign`), subtle 8 fps hand-drawn outline wobble, Filipino household outfits (`long_sleeve_casual`, `sando_tank`, `casual_tshirt`, `daster_blouse`, `dress_apron`), hair (`bowl_cut`, `short_crop_thick`, `short_bob_grey`, `short_bob_mama`), and Tagalog drama faces (`dot_blank`, `dot_frown`, `smug_grin`, `yell_teeth_bared`, `downcast_sad`, `eyes_closed_relief`, `wide_shock`, `gossip_whisper`, `mock_laugh`).
  - **Backward-Compatible (`armMode: "stick_ik"`):** Thin `#18181C` 2-bone IK stick arms + small round black ball hands.
- **Live Code-Animated 3D Screens (`src/screens/diegeticScreens.ts`):** Always render readable wall diplomas, 8 PM clocks, work dashboards, `"Mga Bayarin"` green `PAID` trackers, phone buffering spinners, and live-typing SMS chats via crisp `CanvasTexture` surfaces mapped onto 3D meshes.

## Pinoy Drama Camera Director (`src/scenes/cameraDirector.ts` & `TAGALOG_DRAMA_FORMULA.md`)
- Target `~1.9 s` average cut cadence with continuous push-ins, intentional `0.1–0.3 s` `micro_flash` shock beats, `jump_cut` escalations, `3.7–5.0 s` screen/cliffhanger holds, and `shake_transition` / `wipe` / `zoom_transition` / `flash_cut`.
- Use selective `cutSfx` (`pop`, `ding`, `click`, rare `whoosh`) rather than blanket every-cut whooshes.
- **Topic Brainstorming (`templates/prompts/TOPIC_GENERATOR_PROMPT.md`):** Use the built-in viral Tagalog topic generator prompt to ideate fresh 9-act episodes mapped directly to the 6 PBR Filipino sets, floating props, and live 3D screens.

## Repo & Security Rules
- Push **ONLY** to `beberofenice-code/TagalogPinoyClip` (verify `git remote -v`; never push or open PRs to upstream `mromidev/claude-animated-shorts`).
- Keep `node_modules/`, `.remotion-bundle/`, `out/`, and temporary frame directories gitignored.
- Never print, echo, or log API keys (`$ELEVENLABS_API_KEY`, etc.) or key prefixes.
