# TAGALOG_DRAMA_FORMULA.md — Viral Tagalog Pinoy Clip Storytelling & Editing Playbook

Distilled from forensic breakdown of high-retention first-person Filipino family drama clips (`2:05` / `66 shots` / `1.9 s` average cut). Reuse this exact **structural rhythm, prop callback discipline, lighting temperature shift, and sound pacing** with fresh stories, characters, and Tagalog twists.

---

## 1. The 9-Act / 33-Beat Viral Structure (`60–130 s`, default `2:05`)

| Window | Shots | Narrative Job | Visual & Prop Execution |
|---|---|---|---|
| **0:00–0:05** | `#1–#3` | **Direct-to-Camera Conflict Hook** | Wide sala -> medium blank stare -> punch-in jump-cut frown naming the core wound/label (`"palamunin"`). Voice starts on frame 1–3, zero intro logo. |
| **0:05–0:18** | `#4–#13` | **Domestic World & Favoritism Contrast** | Establish 8 PM wall clock, framed `"ENGINEER"` diploma, Tatay seated under AC with floating TV remote, Kuya sprawled on red-brown sofa eating chicharon. |
| **0:18–0:40** | `#14–#23` | **Double Standard + Prop Foreshadowing** | Verbal comparison -> **1.5 s foreshadowing glimpse** of the computer dashboard (Shot `#17`) -> Kuya gets instant flying cash (`#21`) vs protagonist's 3 silent years. |
| **0:40–0:53** | `#24–#31` | **Barangay / Marites Social Pressure** | Neighbor (`Aling Susan`) peeking over beige jalousie window sill with subtle handheld shake (`#25`), quick doorframe flash (`#29`), camera tracks out to night street passer-by (`#31`). |
| **0:53–1:05** | `#32–#37` | **Confrontation Peak + Silent Witness** | **Shake transition** (`#32`) into Dad yelling with bared teeth -> dramatic pink-purple dusk sky isolation beat (`#33`) -> quiet warm kitchen cut to **Mama** looking down beside her floating wooden `sandok` (`#34–#36`). |
| **1:05–1:19** | `#38–#42` | **Hidden Sacrifice Twist (Same-Prop Payoff)** | Return to the **exact computer from `#17`** -> slow push-in on live 3D `"Mga Bayarin"` screen revealing every bill marked bright green **`✓ PAID`** (aircon electric, bunso's tuition, Mama's meds) -> `0.5 s` **wipe** (`#42`) into quiet dignity (*ayaw ng utang na loob*). |
| **1:19–1:36** | `#43–#49` | **Calm Exit & Mocking** | Frown softens into peaceful **eyes-closed relief smile** (`#43`) -> single duffel bag at top of stairs -> high-angle descent -> long mocking holds on Kuya (`4.2 s`) & Aling Susan texting (`3.8 s`). |
| **1:36–1:48** | `#50–#56` | **Petty-Satisfying Micro-Payback Climax** | Stops at wall outlet -> **music drops out** -> tactile **unplug click** (`#52`) -> 4 Wi-Fi router LEDs die one by one (`#53`) -> Kuya jumps off sofa -> crisp 3D smartphone **buffering spinner** (`#56`). |
| **1:48–2:06** | `#57–#66` | **Night Street Cliffhanger + Series CTA** | Exits without looking back -> night barangay street corner -> phone buzzes -> cool-blue 3D SMS types out from **Mama** -> **zoom transition** + `0.2 s` huge text flash (`#62`) -> `0.3 s` wide-eyed shock (`#63`) -> `5.0 s` three-dot typing suspense (`#64`) -> `0.1 s` **flash cut** whip-away (`#65`) -> **`FOLLOW FOR PART 2`** sign (`#66`). |

---

## 2. Visual & Lighting Laws
- **Armless 2D Cutouts + Floating Props (`armMode: "armless_floating"`):** Round white heads (`1.12:1`), dot/expressive faces, thick `#141418` outlines with **8 fps subtle hand-drawn outline boil** (`outlineBoilFps: 8`), zero-neck pill torsos, thin `#18181C` legs, and floating character props (`tv_remote`, `chicharon_bag`, `wooden_ladle`, `smartphone`, `duffel_bag`, `part2_sign`). Keep `stick_ik` available when manual gestures/props are needed.
- **Strict Visual Split:** ZERO black cartoon outlines on 3D rooms, furniture, walls, streets, or devices. Use clean stylized PBR wood grain, ceramic tiles, matte cream/beige plaster, and razor-sharp unlit `CanvasTexture` signage/screens (`src/screens/diegeticScreens.ts`) so text never garbles across angles.
- **Color-Temperature Arc:**
  - **~83% Warm Orange Domestic Interior** (cozy tungsten sala, kitchen, stairs -> emotional contrast against family coldness).
  - **~11% Neutral Tone** (quiet close-ups & `"Mga Bayarin"` desk monitor reveal).
  - **~6% Cool Night Blue** (smartphone SMS glow on dark barangay street corner).

---

## 3. Pacing, Transitions & Audio Discipline
- **Shot Rhythm:** Target **`~1.9 s` average cut** (`52–72` shots per 2-minute episode). Pair smooth continuous push-ins (~89% of shots) with intentional:
  - **Micro-impact flashes (`0.1–0.3 s`)** for shocks, doorframes, and whip-aways.
  - **Punch-in jump-cut escalations** on the same speaker to ratchet tension.
  - **Climax reading holds (`3.7–5.0 s`)** on readable 3D screens and typing cliffhangers.
- **Selective Cut-SFX (Never Blanket Whooshes):** Reserve `whoosh` for only 3–5 major scene sweeps per episode. Punctuate cuts and UI beats primarily with crisp **`pop` (~45%)**, bright **`ding` / `paid_stamp` (~30%)**, and tactile **`click` / `unplug_click` (~10%)**.
- **Score (`templates/audio/music.py`):** F major, `89.1 / 178.2 BPM`, emotive chords (`F → C/E → Dm → Bb`), drop the score completely for 3–4 seconds during the petty payback climax (`UNPLUG_CLICK`), then build into double-time cliffhanger urgency ending cleanly with the final frame (`-14.0 LUFS` / `-1.2 dBTP`).
