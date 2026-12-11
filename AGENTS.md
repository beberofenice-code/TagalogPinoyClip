# AGENTS.md — Agent Execution Guide for TagalogPinoyClip (Three.js + Remotion 2D-in-3D Pipeline)

## Environment Bootstrap
1. Run `bash env-setup.sh` (verifies Node.js 18+, installs npm packages, verifies Chrome/Chromium, FFmpeg, and Python 3.10+ with `numpy`/`scipy`/`pillow`).
2. Run `npm run typecheck` to verify TypeScript strict compilation (`tsc --noEmit`).
3. Render the 6 canonical Tagalog Pinoy Clip verification stills anytime with `npm run stills:verify` (`node templates/scripts/render.mjs verify-stills --rebundle`).

## Default Delivery Specs (`pipeline.config.json`)
- **Renderer:** Fast **Three.js + Remotion** (`@remotion/three`, `@react-three/fiber`, `@react-three/postprocessing@3.0.4`, `postprocessing`)
- **Resolution:** `720×1280` (9:16 vertical)
- **Duration:** Flexible **`60–130 seconds`** (default **`2:05` / `126 s` / `3,780` frames** for full 3-act Tagalog family drama + micro-payback + Part 2 cliffhanger; `~175–290` spoken words)
- **Frame Rate:** `30 FPS` constant frame rate (`CFR`, enforced via FFmpeg `-fps_mode cfr`)
- **Post-Processing:** Two-pass Thin-Lens Bokeh Depth of Field + Selective HDR Bloom (`threshold >= 1.18`) + ACES Filmic tone mapping
- **Audio:** `-14.0 LUFS` integrated / `-1.2 dBTP` true peak (`48 kHz` stereo -> `256 kbps` AAC), mixing Tagalog voiceover (`eleven_v4`) + F-major `89.1/178.2 BPM` emotional score + selective frame-synced Pinoy SFX (pops, dings, clicks, `PAID` stamps, router LED power-down, phone buzz, rare dramatic whooshes)
- **Captions & Transitions (`src/overlays/OverlayLayer.tsx`):** Line-by-line Tagalog storytelling captions (`mode="line"`, speaker accent `#ffe678`) or rapid 1–2 word `mode="pop"` beats + `TransitionOverlay` (`wipe`, `flash_cut`, `zoom_transition`) + `ImpactTextFlash`

## Mandatory Architectural Guardrails
1. **Dual-Mode High-DPI 2D Characters in 3D Space (`src/characters/`):** Render characters via `CharacterRig2D` (`900×1350` 2D vector canvas on camera-facing cards with real 3D shadow casters). Default to `armMode: "armless_floating"` with floating props (`tv_remote`, `chicharon_bag`, `wooden_ladle`, `smartphone`, `duffel_bag`, `part2_sign`) and `outlineBoilFps: 8` subtle hand-drawn outline wobble for Tagalog Pinoy Clips; keep `armMode: "stick_ik"` available for articulated gestures. Keep `1.12:1` white oval heads (`#141418` outline `~7.5%` of head radius), zero-neck pill torsos, thin `#18181C` legs, and `35–45°` L-bend feet.
2. **Strict Visual Split (`src/scenes/`):** Bold `#141418` 2D outlines belong strictly to characters and small character props. 3D Filipino rooms, sofas, cabinets, streets, desks, monitors, routers, and phones must **NEVER** have black cartoon outlines.
3. **Clean Stylized PBR Worlds, Color-Temp Arc & Live 3D Screens (`src/scenes/environments/`, `src/screens/`):** Use clean procedural PBR wood/tile/plaster maps, warm domestic orange lighting (~83% of shots), neutral realization lighting (~11%), and cool night phone glow (~6%). Map readable signage (`ENGINEER` diploma, 8 PM clock) and dynamic UI (`WorkDashboard`, `Mga Bayarin` PAID list, `PhoneBuffering`, `PhoneChatSms`) directly onto 3D surfaces using unlit `CanvasTexture` (`src/screens/diegeticScreens.ts`) so text never garbles.
4. **Pinoy Drama Camera Director (`src/scenes/cameraDirector.ts` & `TAGALOG_DRAMA_FORMULA.md`):** Target `~1.9 s` average shot length (`52–72` shots per 2-minute episode). Combine continuous smooth push-ins (~89% of shots) with intentional `0.1–0.3 s` `micro_flash` shock beats, `jump_cut` / `push_in_escalation` punch-ins, `3.7–5.0 s` screen/cliffhanger holds, and `shake_transition` / `wipe` / `zoom_transition` / `flash_cut` transitions. Use selective `cutSfx` (pops/dings/clicks) rather than blanket every-cut whooshes.
5. **Security & Git Hygiene:** Never log/echo API keys or key prefixes; verify `git remote -v` targets only `beberofenice-code/TagalogPinoyClip` (never upstream `mromidev/claude-animated-shorts`); never commit `node_modules/`, `.remotion-bundle/`, `out/`, or temporary frame directories.
