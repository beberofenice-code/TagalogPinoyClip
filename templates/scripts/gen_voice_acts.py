#!/usr/bin/env python3
"""Per-act ElevenLabs voiceover for long-form (2:00+) Tagalog Pinoy Clips.

A single-take narration of ~250 words lasts ~75 s, far shorter than a 126 s episode, so this
renders ONE take per act and pins it to that act's start time. Inside an act the sentences are
split apart on their timestamps and the spare time is spread between them as breath pauses, so
the voice stays in lockstep with the shot list.

Input JSON (--acts):
  {"acts": [{"id": 1, "start": 0.0, "end": 5.0, "text": "...",
             "speakers": [["Ampon ka lang", "tito"], ...]}, ...]}
  `speakers` (optional) tags every word inside a quoted span that starts with that prefix.

Writes into --out-dir:
  voice.wav       48 kHz mono 16-bit, full episode length, voice placed at absolute times
  words.json      [{w, s, e, speaker, act}] absolute seconds
  lines.json      [{s, e, text, speaker, act}] caption lines (one per sentence / quote)
  acts/act_NN.json  raw per-act alignment cache (reused unless --force)
"""
import argparse
import base64
import json
import os
import re
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from gen_voice_v4 import SR, call_elevenlabs, decode_to_pcm48k, group_words  # noqa: E402

QUOTE_CHARS = "\"“”"


def split_sentences(words):
    """Group word dicts into sentence-ish units ending on . ! ? (quotes stay attached)."""
    units, cur = [], []
    for w in words:
        cur.append(w)
        bare = w["w"].rstrip(QUOTE_CHARS + "’'")
        if re.search(r"[.!?…]$", bare):
            units.append(cur)
            cur = []
    if cur:
        units.append(cur)
    return units


def tag_speakers(words, speakers):
    """Mark words inside quotes; a quote whose text starts with a known prefix gets that speaker."""
    in_q = False
    cur_spk = "narrator"
    for i, w in enumerate(words):
        t = w["w"]
        body = t
        if not in_q and t[0] in QUOTE_CHARS:
            in_q = True
            body = t[1:]
            rest = " ".join(x["w"] for x in words[i:i + 8]).lstrip(QUOTE_CHARS)
            cur_spk = "quote"
            for prefix, spk in speakers:
                if rest.startswith(prefix):
                    cur_spk = spk
                    break
        w["speaker"] = cur_spk if in_q else "narrator"
        if in_q and any(c in body for c in QUOTE_CHARS):
            in_q = False
    return words


def atempo(samples, tempo):
    """Pitch-preserving speed-up via ffmpeg atempo (48 kHz mono float64 in/out)."""
    import subprocess
    pcm = np.clip(np.round(samples), -32768, 32767).astype(np.int16).tobytes()
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
         "-filter:a", f"atempo={tempo:.4f}", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-"],
        input=pcm, capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.int16).astype(np.float64)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--acts", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--duration", type=float, default=126.0)
    ap.add_argument("--model", default=os.environ.get("ELEVENLABS_MODEL_ID", "eleven_v4"))
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--lead", type=float, default=0.12, help="seconds after act start before first word")
    ap.add_argument("--tail", type=float, default=0.35, help="seconds kept free before act end")
    ap.add_argument("--max-pause", type=float, default=1.1, help="cap on added pause between sentences")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--redo", default="", help="comma-separated act ids to regenerate")
    args = ap.parse_args()
    redo = {int(x) for x in args.redo.split(",") if x.strip()}

    spec = json.load(open(args.acts, encoding="utf-8"))
    acts = spec["acts"]
    os.makedirs(os.path.join(args.out_dir, "acts"), exist_ok=True)

    api_key = os.environ.get("ELEVENLABS_API_KEY")
    bearer_key = os.environ.get("ELEVEN_API_KEY")
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID")
    auth = {"xi-api-key": api_key} if api_key else {"Authorization": f"Bearer {bearer_key}"}

    total_n = int(round(args.duration * SR))
    canvas = np.zeros(total_n)
    all_words, all_lines = [], []

    loaded = []
    for act in acts:
        cache = os.path.join(args.out_dir, "acts", f"act_{act['id']:02d}.json")
        if os.path.exists(cache) and not args.force and act["id"] not in redo:
            res = json.load(open(cache, encoding="utf-8"))
        else:
            if not (api_key or bearer_key) or not voice_id:
                sys.exit("Missing ELEVENLABS_API_KEY / ELEVENLABS_VOICE_ID in environment.")
            res, fmt = None, None
            for fmt in ("pcm_48000", "mp3_44100_192"):
                try:
                    res = call_elevenlabs(act["text"], voice_id, auth, args.model, fmt, act.get("speed", args.speed))
                    break
                except RuntimeError as e:
                    print(f"[voice] act {act['id']} format {fmt} failed: {e}")
            if res is None:
                sys.exit(f"[voice] act {act['id']}: all formats failed")
            res = {"format": fmt, "audio_base64": res["audio_base64"],
                   "alignment": res.get("alignment") or res.get("normalized_alignment")}
            json.dump(res, open(cache, "w", encoding="utf-8"), ensure_ascii=False)
            print(f"[voice] act {act['id']}: generated ({fmt})")

        samples = decode_to_pcm48k(base64.b64decode(res["audio_base64"]), res["format"])
        words = group_words(res["alignment"])
        tempo = float(act.get("tempo", 1.0))
        if abs(tempo - 1.0) > 1e-3:
            samples = atempo(samples, tempo)
            for w in words:
                w["s"] /= tempo
                w["e"] /= tempo
        words = tag_speakers(words, act.get("speakers", []))
        units = split_sentences(words)

        # Cut each sentence out with a little air on both sides
        clips = []
        for k, u in enumerate(units):
            a = u[0]["s"] - 0.04
            b = u[-1]["e"] + 0.10
            if k > 0:
                a = max(a, 0.5 * (units[k - 1][-1]["e"] + u[0]["s"]))
            if k + 1 < len(units):
                b = min(b, 0.5 * (u[-1]["e"] + units[k + 1][0]["s"]))
            a = max(0.0, a)
            b = min(len(samples) / SR, b)
            clips.append((a, b, u))
        speech = sum(b - a for a, b, _ in clips) + 0.18 * max(0, len(clips) - 1)
        loaded.append((act, samples, clips, speech))

    # Elastic act windows: every act gets lead + speech + tail, the rest of the episode's time is
    # shared out in proportion to the planned act lengths (so the script's pacing shape survives).
    t0 = acts[0]["start"]
    t1 = acts[-1]["end"]
    need = [args.lead + sp + args.tail for _, _, _, sp in loaded]
    planned = [a["end"] - a["start"] for a in acts]
    spare = (t1 - t0) - sum(need)
    if spare < 0:
        print(f"[voice] WARNING: total speech overruns {t1 - t0:.1f}s by {-spare:.2f}s")
        spare = 0.0
    cursor = t0
    timing = []
    for (act, _, _, _), nd, pl in zip(loaded, need, planned):
        length = nd + spare * pl / sum(planned)
        act["start"], act["end"] = round(cursor, 3), round(cursor + length, 3)
        timing.append({"id": act["id"], "start": act["start"], "end": act["end"],
                       "planned_start": None, "speech": round(nd - args.lead - args.tail, 3)})
        cursor += length

    for act, samples, clips, speech in loaded:
        window = (act["end"] - act["start"]) - args.lead - args.tail
        slack = window - speech
        extra = 0.0
        if len(clips) > 1 and slack > 0:
            extra = min(args.max_pause, slack / (len(clips) - 1))

        t = act["start"] + args.lead
        for k, (a, b, u) in enumerate(clips):
            i0, i1 = int(a * SR), int(b * SR)
            chunk = samples[i0:i1].copy()
            fade = min(int(0.012 * SR), len(chunk) // 2)
            if fade > 1:
                chunk[:fade] *= np.linspace(0, 1, fade)
                chunk[-fade:] *= np.linspace(1, 0, fade)
            p0 = int(round(t * SR))
            p1 = min(total_n, p0 + len(chunk))
            canvas[p0:p1] += chunk[: p1 - p0]
            off = t - a
            for w in u:
                all_words.append({
                    "w": w["w"], "s": round(w["s"] + off, 3), "e": round(w["e"] + off, 3),
                    "speaker": w.get("speaker", "narrator"), "act": act["id"],
                })
            # Caption lines: split the sentence where the speaker changes (narration vs quote)
            seg = []
            for w in u:
                if seg and seg[-1].get("speaker") != w.get("speaker"):
                    all_lines.append(seg)
                    seg = []
                seg.append({**w, "s": w["s"] + off, "e": w["e"] + off, "act": act["id"]})
            if seg:
                all_lines.append(seg)
            t += (b - a) + 0.18 + extra
        print(f"[voice] act {act['id']}: {act['start']:6.2f}-{act['end']:6.2f}s, {len(clips)} sentences, speech {speech:.2f}s, +{extra:.2f}s pauses, voice ends {t - 0.18 - extra:.2f}s")
    json.dump(timing, open(os.path.join(args.out_dir, "act_timing.json"), "w"), indent=1)

    lines_out = []
    for seg in all_lines:
        lines_out.append({
            "s": round(seg[0]["s"] - 0.05, 3),
            "e": round(seg[-1]["e"] + 0.12, 3),
            "text": " ".join(w["w"] for w in seg),
            "speaker": seg[0].get("speaker", "narrator"),
            "act": seg[0]["act"],
        })
    # Hold each caption until just before the next one, but not more than 0.9 s past its last word
    for i, ln in enumerate(lines_out):
        nxt = lines_out[i + 1]["s"] if i + 1 < len(lines_out) else args.duration
        ln["e"] = round(min(nxt - 0.02, ln["e"] + 0.9), 3)

    pk = np.abs(canvas).max()
    if pk > 32000:
        canvas *= 32000 / pk
    with wave.open(os.path.join(args.out_dir, "voice.wav"), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(np.clip(np.round(canvas), -32768, 32767).astype(np.int16).tobytes())
    json.dump(all_words, open(os.path.join(args.out_dir, "words.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    json.dump(lines_out, open(os.path.join(args.out_dir, "lines.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"[voice] wrote {args.out_dir}/voice.wav ({args.duration:.1f}s), {len(all_words)} words, {len(lines_out)} caption lines")


if __name__ == "__main__":
    main()
