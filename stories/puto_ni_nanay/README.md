# Puto ni Nanay — Tagalog Pinoy Clip

User-supplied transcript (`SCRIPT.md`, verbatim) → 720×1280 · 30 fps CFR · **3:10.5 (190.5 s, 5,715 frames)** · 102 shots.

> Longer than the default 60–130 s band because the transcript was kept word-for-word (610 words).

## Voice
- ElevenLabs **"Gendesu - Story Narrator"** (Filipino, male) · voice id `BeHDt5BaqoX4jcnUGeDF`
- `eleven_v4`, speed 1.15, then pitch-preserving `atempo=1.10` → `voice/puto_ni_nanay/voice.wav` + `words.json`
- Raw TTS take & alignment kept as `words_raw_tts.json` / `raw_alignment.json`

## Rebuild
```bash
# (only if re-voicing — costs ElevenLabs credits)
ELEVENLABS_VOICE_ID=BeHDt5BaqoX4jcnUGeDF python3 templates/scripts/gen_voice_v4.py \
  --script stories/puto_ni_nanay/SCRIPT.md --out-dir voice/puto_ni_nanay --model eleven_v4 --speed 1.15 --force
# then atempo 1.10 into voice.wav and divide words.json timestamps by 1.10

python3 templates/scripts/puto_words_ts.py voice/puto_ni_nanay/words.json src/scenes/putoWords.ts  # captions + lip-sync speakers
npm run timeline:puto      # out/puto_ni_nanay/timeline.json (esbuild-evaluated story)
npm run audio:puto         # audio/puto_ni_nanay/mix.wav  (-14 LUFS / -1.2 dBTP)
npm run render:puto        # out/puto_ni_nanay/puto-ni-nanay-720p.mp4 (resumable per-shot chunks)
```

## Story map
| Time | Act | Sets |
|---|---|---|
| 0:00 | Hook — Kuya wants half; the bilao thrown in the kanal | office_day, kitchen_dawn, street_dawn |
| 0:12 | Nanay dies, Ate Liza moves in | kitchen_memory, sala |
| 0:21 | Dawn kitchen: Liza shuts the stove, "Umalis ka na!", Kuya doesn't get up | kitchen_dawn, sala |
| 0:44 | Leaves with the old bilao, Nanay's recipe notebook, ₱200 | street_dawn |
| 0:53 | Six years: karinderya bench, dishwashing, borrowed stove, hawking at the terminal | karinderya_night, stall_day |
| 1:11 | Kuya only messages for handaan (live Messenger chat) | sala_night, karinderya_night |
| 1:21 | The rise: viral video, queue to the kanto, 15 stores, plant | stall_day, office_day |
| 1:38 | TV feature → Kuya's call → "Anim na taon po kayong walang paramdam." | sala_night, office_night |
| 1:54 | Plant confrontation → the bilao on the wall → boundaries | office_day + flashbacks |
| 2:49 | Moral | office_day, stall_day, kitchen_memory |
