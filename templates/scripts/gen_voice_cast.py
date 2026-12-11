#!/usr/bin/env python3
"""Multi-speaker ElevenLabs voiceover for Tagalog Pinoy Clip episodes.

Two steps:
  1. synth    — one /with-timestamps call per line (per-speaker voice_id from cast_lines.json),
                trimmed of leading/trailing silence, cached in <out-dir>/lines/<ID>.wav + <ID>.json.
                Already-cached lines are skipped (no credits spent) unless --force.
  2. assemble — places every line at its start time from a layout JSON ({"J01": 0.12, ...}) and
                writes <out-dir>/voice.wav (48 kHz mono 16-bit) + words.json (word timings with
                speaker) + lines.json (per-line s/e) for the story file and mix.py.

Usage:
  python3 templates/scripts/gen_voice_cast.py synth --cast episodes/<ep>/cast_lines.json --out-dir out/<ep>/voice
  python3 templates/scripts/gen_voice_cast.py durations --out-dir out/<ep>/voice
  python3 templates/scripts/gen_voice_cast.py assemble --cast ... --layout episodes/<ep>/layout.json --out-dir out/<ep>/voice --duration 126

Requires ELEVENLABS_API_KEY in the environment (never printed).
"""
import argparse
import base64
import json
import os
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from gen_voice_v4 import SR, call_elevenlabs, decode_to_pcm48k, group_words  # noqa: E402

FMT = "mp3_44100_192"


def write_wav(path, x):
    pcm = np.clip(np.round(x), -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def read_wav(path):
    with wave.open(path, "rb") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64)


def trim(x, words, thresh_db=-42.0, pad_in=0.03, pad_out=0.08):
    win = int(SR * 0.01)
    n = len(x) // win
    rms = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-9) / 32768.0
    loud = np.flatnonzero(20 * np.log10(rms) > thresh_db)
    if not len(loud):
        return x, words, 0.0
    a = max(0, loud[0] * win - int(pad_in * SR))
    b = min(len(x), (loud[-1] + 1) * win + int(pad_out * SR))
    off = a / SR
    y = x[a:b].copy()
    fade = int(0.008 * SR)
    y[:fade] *= np.linspace(0, 1, fade)
    y[-fade:] *= np.linspace(1, 0, fade)
    dur = len(y) / SR
    out = []
    for w in words:
        s = min(max(0.0, w["s"] - off), dur)
        e = min(max(s + 0.02, w["e"] - off), dur)
        out.append({"w": w["w"], "s": round(s, 3), "e": round(e, 3)})
    return y, out, off


def cmd_synth(args):
    cast = json.load(open(args.cast, encoding="utf-8"))
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        sys.exit("Missing ELEVENLABS_API_KEY in environment.")
    headers = {"xi-api-key": key}
    ldir = os.path.join(args.out_dir, "lines")
    os.makedirs(ldir, exist_ok=True)
    only = set(args.only.split(",")) if args.only else None
    for ln in cast["lines"]:
        if only and ln["id"] not in only:
            continue
        wav_p = os.path.join(ldir, f"{ln['id']}.wav")
        js_p = os.path.join(ldir, f"{ln['id']}.json")
        if os.path.exists(wav_p) and os.path.exists(js_p) and not args.force:
            print(f"[synth] cached {ln['id']}")
            continue
        v = cast["voices"][ln["speaker"]]
        res = call_elevenlabs(ln["text"], v["voice_id"], headers, cast.get("model_id", "eleven_v4"), FMT, v.get("speed", 1.0))
        audio = decode_to_pcm48k(base64.b64decode(res["audio_base64"]), FMT)
        al = res.get("normalized_alignment") or res.get("alignment")
        words = group_words(al)
        y, words, _ = trim(audio, words)
        write_wav(wav_p, y)
        json.dump({"id": ln["id"], "speaker": ln["speaker"], "text": ln["text"], "dur": round(len(y) / SR, 3), "words": words},
                  open(js_p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"[synth] {ln['id']} {ln['speaker']:<13} {len(y) / SR:5.2f}s  {ln['text']}")


def cmd_durations(args):
    ldir = os.path.join(args.out_dir, "lines")
    tot = 0.0
    for f in sorted(os.listdir(ldir)):
        if f.endswith(".json"):
            d = json.load(open(os.path.join(ldir, f), encoding="utf-8"))
            tot += d["dur"]
            print(f"{d['id']}\t{d['dur']:.2f}\t{d['text']}")
    print(f"total speech {tot:.2f}s")


def cmd_assemble(args):
    cast = json.load(open(args.cast, encoding="utf-8"))
    layout = json.load(open(args.layout, encoding="utf-8"))
    ldir = os.path.join(args.out_dir, "lines")
    N = int(args.duration * SR)
    out = np.zeros(N)
    words, lines = [], []
    prev_end, prev_id = -1.0, None
    for ln in cast["lines"]:
        d = json.load(open(os.path.join(ldir, f"{ln['id']}.json"), encoding="utf-8"))
        x = read_wav(os.path.join(ldir, f"{ln['id']}.wav"))
        t0 = float(layout[ln["id"]])
        if t0 < prev_end - 1e-3:
            print(f"WARNING: {ln['id']} at {t0:.2f}s overlaps {prev_id} ending {prev_end:.2f}s")
        a = int(round(t0 * SR))
        b = min(N, a + len(x))
        out[a:b] += x[: b - a]
        prev_end, prev_id = t0 + d["dur"], ln["id"]
        lines.append({"id": ln["id"], "speaker": ln["speaker"], "text": ln["text"], "s": round(t0, 3), "e": round(t0 + d["dur"], 3)})
        for w in d["words"]:
            words.append({"w": w["w"], "s": round(t0 + w["s"], 3), "e": round(t0 + w["e"], 3), "speaker": ln["speaker"], "line": ln["id"]})
    write_wav(os.path.join(args.out_dir, "voice.wav"), out)
    json.dump(words, open(os.path.join(args.out_dir, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(lines, open(os.path.join(args.out_dir, "lines.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if args.ts_out:
        with open(args.ts_out, "w", encoding="utf-8") as f:
            f.write("// AUTO-GENERATED by templates/scripts/gen_voice_cast.py assemble — do not edit by hand.\n")
            f.write("// Real ElevenLabs line + word timings (seconds) for the assembled multi-speaker voice track.\n")
            f.write("export interface VoiceLine { id: string; speaker: string; text: string; s: number; e: number }\n")
            f.write("export interface VoiceWord { w: string; s: number; e: number; speaker: string; line: string }\n")
            f.write("export const VOICE_LINES: VoiceLine[] = " + json.dumps(lines, ensure_ascii=False, indent=1) + ";\n")
            f.write("export const VOICE_WORDS: VoiceWord[] = " + json.dumps(words, ensure_ascii=False) + ";\n")
        print(f"[assemble] wrote {args.ts_out}")
    print(f"[assemble] {len(lines)} lines, {len(words)} words -> {args.out_dir}/voice.wav ({args.duration:.2f}s)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=["synth", "durations", "assemble"])
    ap.add_argument("--cast", default="episodes/binenta_motor/cast_lines.json")
    ap.add_argument("--out-dir", default="out/binenta_motor/voice")
    ap.add_argument("--layout", default="episodes/binenta_motor/layout.json")
    ap.add_argument("--duration", type=float, default=126.0)
    ap.add_argument("--ts-out", default="", help="optional TypeScript module with VOICE_LINES / VOICE_WORDS")
    ap.add_argument("--only", default="", help="comma-separated line ids to (re)synthesize")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    {"synth": cmd_synth, "durations": cmd_durations, "assemble": cmd_assemble}[args.mode](args)


if __name__ == "__main__":
    main()
