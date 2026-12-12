#!/usr/bin/env python3
"""Procedural original Pinoy Drama score engine driven by timeline.json sections and events.

Calibrated to report.html forensic musical signature:
  - Key: F major (F - C/E - Dm - Bb emotive Filipino family drama progression)
  - Pulse: ~89.1 BPM half-time / 178.2 BPM double-time subdivision (step = 0.3367s eighth / 0.6734s quarter)
  - Dynamic narrative sections (hook -> domestic setup -> escalation -> hidden sacrifice twist ->
    router-unplug tension drop -> Mama's SMS cliffhanger swell) ending cleanly with the video!
"""
import numpy as np
from dsp import SR, ns, rng, pan, place, make_ir, convolve_st, lp, fades
from instruments import m2f, pad, pluck, musicbox, vibes, timpani, brush

MUSIC_TARGET = {
    "hook": -10.4,
    "setup": -11.0,
    "conflict": -10.2,
    "twist": -10.0,
    "payback": -11.4,
    "cliffhanger": -9.6,
    "body": -10.6,
    "payoff": -10.0,
}


def build_sections(tl):
    dur = float(tl["duration_s"])
    if tl.get("music_sections"):
        # Story-supplied score arc (e.g. Puto ni Nanay 7-section arc) from timeline.json["music_sections"]
        return [(str(n), float(a), min(float(b), dur)) for n, a, b in tl["music_sections"]]
    if dur >= 90.0:
        # 6-section Pinoy Drama emotional score arc (matching 2:05 reference structure)
        return [
            ("hook", 0.0, min(5.4, dur)),
            ("setup", min(5.4, dur), min(40.0, dur)),
            ("conflict", min(40.0, dur), min(64.0, dur)),
            ("twist", min(64.0, dur), min(96.0, dur)),
            ("payback", min(96.0, dur), min(109.0, dur)),
            ("cliffhanger", min(109.0, dur), dur),
        ]
    fps = tl["fps"]
    shots = {s["id"]: s for s in tl["shots"]}
    if len(shots) >= 2:
        t1 = shots[1]["a"] / fps
        t2 = shots[2]["a"] / fps
        return [
            ("hook", t1, t2),
            ("body", t2, max(t2, dur - 4.0)),
            ("payoff", max(t2, dur - 4.0), dur),
        ]
    return [("hook", 0.0, dur)]


def render_music(tl):
    r = rng(4242)
    dur = float(tl["duration_s"])
    fps = tl["fps"]
    ev = tl.get("events", {})
    N = ns(dur)
    dry = np.zeros((2, N))
    wet = np.zeros((2, N))

    def add(sig, t_s, gain=1.0, p=0.0, rev=0.30):
        if t_s < 0 or t_s >= dur - 0.02:
            return
        st_sig = pan(sig, p) if sig.ndim == 1 else sig
        place(dry, st_sig, t_s, gain)
        if rev > 0:
            place(wet, st_sig, t_s, gain * rev)

    # Detect router unplug silence beat (brief dramatic hush so plug pull & LED deaths pop!)
    unplug_t = ev.get("UNPLUG_CLICK", -1) / fps if "UNPLUG_CLICK" in ev else -10.0
    custom = bool(tl.get("music_sections"))
    secs = build_sections(tl)

    def sec_at(t):
        for name, a, b in secs:
            if a <= t < b:
                return name
        return secs[-1][0] if secs else "body"

    # F major Pinoy drama chord progression (F -> C/E -> Dm -> Bb) at 89.1 BPM quarter (178.2 BPM eighth)
    q_step = 60.0 / 89.1  # ~0.6734s
    chords = [
        ([53, 57, 60, 65], 41),  # F major
        ([52, 55, 60, 64], 40),  # C/E
        ([50, 53, 57, 62], 38),  # Dm
        ([46, 53, 58, 62], 34),  # Bb
    ]
    melody = [65, 69, 72, 69, 67, 65, 64, 60, 62, 65, 69, 65, 62, 65, 67, 69]

    bar_len = q_step * 4.0
    t_bar = 0.0
    bar_idx = 0
    while t_bar < dur - 0.25:
        notes, bass_m = chords[bar_idx % len(chords)]
        in_unplug_hush = unplug_t > 0 and (unplug_t - 0.4 <= t_bar <= unplug_t + 3.8)
        if custom:
            in_cliffhanger = sec_at(t_bar) == "cliffhanger"
            in_twist = sec_at(t_bar) in ("twist", "payoff", "hook")
        else:
            in_cliffhanger = dur >= 90.0 and t_bar >= dur - 17.0
            in_twist = dur >= 90.0 and (64.0 <= t_bar < 96.0)

        if not in_unplug_hush:
            seg_len = min(bar_len + 0.15, max(0.3, dur - t_bar - 0.05))
            pad_gain = 0.36 if in_twist else (0.42 if in_cliffhanger else 0.28)
            warm_hz = 1150 if in_cliffhanger else 820
            add(pad([m2f(n) for n in notes], seg_len, 0.48, r, att=0.22, rel=0.35, warm=warm_hz), t_bar, pad_gain, 0.0, 0.38)

        # Beat-level emotive pluck + rhythmic tension pulse
        for beat in range(4):
            bt = t_bar + beat * q_step
            if bt >= dur - 0.18:
                break
            if unplug_t > 0 and (unplug_t - 0.25 <= bt <= unplug_t + 3.6):
                continue

            m_note = melody[(bar_idx * 4 + beat) % len(melody)]
            # Soft reflective musicbox/vibes during emotional hook & twist; tighter pulse on conflict/cliffhanger
            if (bt < 5.2 and not custom) or in_twist:
                add(vibes(m2f(m_note + 12), 0.44, r, dur=0.95), bt, 0.26, 0.18 if beat % 2 else -0.18, 0.45)
            else:
                add(pluck(m2f(m_note), 0.52, r, dur=0.42), bt, 0.36, -0.16 if beat % 2 == 0 else 0.16, 0.26)

            # Half-time heartbeat timpani + brush on dramatic sections (starts ~18s like report.html!)
            if bt >= 18.0 or dur < 80.0:
                if beat in (0, 2):
                    add(timpani(m2f(bass_m), 0.36 if not in_cliffhanger else 0.48, r, dur=0.46), bt, 0.28, 0.0, 0.20)
                else:
                    add(brush(0.28, r, dur=0.13), bt, 0.18, 0.12, 0.14)

                # Double-time 178 BPM urgency subdivision during climax cliffhanger!
                if in_cliffhanger and bt + q_step * 0.5 < dur - 0.2:
                    add(pluck(m2f(notes[beat % len(notes)] + 12), 0.40, r, dur=0.26), bt + q_step * 0.5, 0.24, 0.12, 0.24)

        t_bar += bar_len
        bar_idx += 1

    # Crisp emotional resolution / Part-2 chime right before video end (ends_with_video)
    add(musicbox(m2f(77), 0.55, r, dur=min(1.6, dur * 0.1)), max(0.0, dur - 2.1), 0.38, 0.0, 0.48)

    ir = make_ir(0.95, seed=17, pre=0.012, hf=1.0, density_lp=5200)
    out = dry + convolve_st(wet, ir) * 0.34
    return fades(lp(out, 14000), 0.02, 0.22)
