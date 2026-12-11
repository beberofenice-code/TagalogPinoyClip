# Binenta ni Mama ang Motor Ko… Para sa Debut ng Pinsan Ko (v3)

- **Script:** `SCRIPT_v3_binenta_motor.md` · **VO:** `VO_v3_binenta_motor.txt` (narrator: Jomar)
- **Runtime:** 1:53.5 (113.5 s, 3,405 frames @ 30 fps CFR), 58 shots (~1.96 s/cut), 720×1280
- **Composition:** `BinentaMotorShort` (`src/scenes/BinentaMotorShort.tsx`, story in `src/scenes/binentaMotorStory.ts`)

## Cast & ElevenLabs voices (`cast_lines.json`, model `eleven_v4`)
| Character | Voice | Set |
|---|---|---|
| Jomar (narrator) | Gendesu – Story Narrator | sala, stairs, street |
| Tita Weng | Manang Inday – Energetic | sala armchair under the aircon |
| Princess | Bea – Cute, Sweet | sala sofa |
| Aling Bebeng | Avelina Gonzales – Breathy and Rough | jalousie window |
| Mama | (silent) | kitchen |

## Rebuild
```bash
npm run voice:binenta      # per-line TTS (cached lines are skipped — no credits) + assemble with layout.json
npm run timeline:binenta   # out/binenta_motor/timeline.json
npm run audio:binenta      # -14 LUFS / -1.2 dBTP mix -> out/binenta_motor/audio/mix.wav
npm run stills:binenta     # mid-shot QA stills
npm run render:binenta     # out/binenta_motor/binenta-motor-720p.mp4
```
`layout.json` sets each line's start second; shot frames in `binentaMotorStory.ts` are cut to it.
