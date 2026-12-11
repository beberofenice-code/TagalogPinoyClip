#!/usr/bin/env python3
"""Procedural frame-synced Pinoy Drama SFX & room-tone engine driven by timeline.json events.

Matches the report.html forensic SFX distribution (16 distinct sounds across pops, dings, clicks,
selective dramatic whooshes, plus story foley — never firing fatiguing whooshes on every cut):
  - Room tone bed
  - Crisp pops (UI/caption/cut/typing pops)
  - Bright dings (certificate glint, cash land, SMS notification, CTA reveal)
  - Tactile clicks (TV remote, phone check, power plug unplug)
  - PAID green badge double-stamp chime
  - Sequential Wi-Fi router LED power-down tones
  - Smartphone buzz / vibrate & buffering ping
  - Chicharon crunch, cash swoosh, dramatic whip-away & impact thumps
"""
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, pan, place, fades, smooth_noise, modal, make_ir, convolve_st


def sfx_room_tone(dur, r):
    """Subtle warm-low room tone + air floor so silent gaps never feel digitally dead."""
    n = ns(dur)
    nz = r.standard_normal(n)
    low = lp(nz, 175, 2) * 0.13
    air = bp(nz, 260, 1300, 2) * (0.55 + 0.45 * smooth_noise(n, r, 0.7)) * 0.07
    return fades(low + air, 0.15, 0.25)


def sfx_pop(r, pitch=520.0):
    """Snappy clean bubble/beat pop (dominant viral Tagalog clip punctuation SFX)."""
    dur = 0.095
    t = tt(dur)
    f_sweep = pitch * (0.65 + 1.15 * np.exp(-t / 0.018))
    body = np.sin(TAU * f_sweep * t) * np.exp(-t / 0.022)
    click = bp(r.standard_normal(len(t)), 1200, 4500, 2) * np.exp(-t / 0.008) * 0.18
    return fades((body * 0.72 + click), 0.002, 0.02)


def sfx_ding(r, f0=1318.5):
    """Bright notification / certificate / highlight ding."""
    dur = 0.72
    y = modal(dur, [(f0, 1.0, 0.42), (f0 * 2.0, 0.42, 0.24), (f0 * 3.0, 0.18, 0.14)], r)
    return fades(y * 0.44, 0.002, 0.08)


def sfx_click(r, heavy=False):
    """Crisp tactile switch/remote/unplug click."""
    dur = 0.13 if heavy else 0.065
    t = tt(dur)
    f0 = 190.0 if heavy else 820.0
    thud = np.sin(TAU * f0 * np.exp(-t / 0.014) * t) * np.exp(-t / (0.028 if heavy else 0.012)) * (0.78 if heavy else 0.42)
    snap = bp(r.standard_normal(len(t)), 1400, 6200, 2) * np.exp(-t / 0.011) * (0.65 if heavy else 0.55)
    return fades(thud + snap, 0.001, 0.018)


def sfx_whoosh(r, dur=0.34):
    """Selective scene-sweep / dramatic cut whoosh."""
    t = tt(dur)
    nz = bp(r.standard_normal(len(t)), 300, 3400, 2)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return fades(nz * env * 0.46, 0.015, 0.06)


def sfx_whip_away(r):
    """Fast tight swipe-away swoosh (Shot #65 text bubble whip-away)."""
    dur = 0.18
    t = tt(dur)
    nz = bp(r.standard_normal(len(t)), 700, 5800, 2)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.2
    return fades(nz * env * 0.58, 0.006, 0.03)


def sfx_paid_stamp(r):
    """Crisp green PAID bill badge confirmation (pop + bright ascending fifth ding)."""
    dur = 0.55
    n = ns(dur)
    out = np.zeros(n)
    p = sfx_pop(r, 640.0)
    d1 = modal(0.32, [(1046.5, 0.85, 0.18), (2093.0, 0.3, 0.1)], r) * 0.35
    d2 = modal(0.42, [(1568.0, 1.0, 0.28), (3136.0, 0.32, 0.16)], r) * 0.40
    out[: len(p)] += p * 0.65
    i1 = ns(0.03)
    out[i1 : i1 + len(d1)] += d1[: max(0, n - i1)]
    i2 = ns(0.09)
    out[i2 : i2 + len(d2)] += d2[: max(0, n - i2)]
    return fades(out, 0.002, 0.06)


def sfx_router_led_die(r, step_idx=0):
    """Descending electronic power-down beep as router LEDs die one by one."""
    dur = 0.24
    t = tt(dur)
    base_f = max(240.0, 740.0 - step_idx * 135.0)
    f_curve = base_f * np.exp(-t / 0.14)
    tone = np.sin(TAU * f_curve * t) * np.exp(-t / 0.08) * 0.48
    return fades(tone, 0.002, 0.04)


def sfx_phone_buzz(r):
    """Realistic double smartphone vibration buzz."""
    dur = 0.62
    t = tt(dur)
    env = ((t < 0.22) | ((t >= 0.32) & (t < 0.54))).astype(np.float64)
    carrier = np.sin(TAU * 145.0 * t) * 0.55 + np.sin(TAU * 290.0 * t) * 0.25
    grit = bp(r.standard_normal(len(t)), 180, 950, 2) * 0.22
    return fades((carrier + grit) * env * 0.48, 0.01, 0.04)


def sfx_crunch(r):
    """Crisp chicharon snack crunch burst."""
    dur = 0.18
    t = tt(dur)
    nz = bp(r.standard_normal(len(t)), 1200, 6800, 2)
    burst = (np.sin(TAU * 22.0 * t) ** 2) * np.exp(-t / 0.065)
    return fades(nz * burst * 0.52, 0.004, 0.03)


def sfx_buffer_ping(r):
    """Hollow network-stall buffering ping."""
    dur = 0.36
    y = modal(dur, [(587.3, 0.9, 0.18), (440.0, 0.65, 0.22)], r)
    return fades(y * 0.44, 0.004, 0.06)


def sfx_footstep(r, surface="concrete"):
    """Crisp single footstep tap."""
    dur = 0.14
    t = tt(dur)
    f0 = 135.0 if surface == "concrete" else 105.0
    thud = np.sin(TAU * f0 * np.exp(-t / 0.028) * t) * np.exp(-t / 0.032) * 0.55
    grit = bp(r.standard_normal(len(t)), 900, 4200, 2) * np.exp(-t / 0.018) * 0.35
    return fades(thud + grit, 0.002, 0.03)


def sfx_prop_clink(r, kind="metal"):
    """Frame-locked prop clink (ceramic mug, metal wrench/clipboard, gold coin sparkle)."""
    if kind == "gold":
        dur = 0.95
        y = modal(dur, [(2349.3, 1.0, 0.55), (3520.0, 0.65, 0.42), (4698.6, 0.45, 0.30)], r)
        return fades(y * 0.42, 0.003, 0.08)
    if kind == "ceramic":
        dur = 0.28
        y = modal(dur, [(1480.0, 0.85, 0.11), (2620.0, 0.55, 0.08), (3890.0, 0.3, 0.05)], r)
        return fades(y * 0.48, 0.002, 0.04)
    dur = 0.42
    y = modal(dur, [(1120.0, 0.9, 0.16), (2180.0, 0.55, 0.12), (3440.0, 0.3, 0.08)], r)
    return fades(y * 0.45, 0.002, 0.05)


def sfx_chime(r, f0=1046.5):
    dur = 1.1
    y = modal(dur, [(f0, 1.0, 0.72), (f0 * 1.5, 0.45, 0.58), (f0 * 2.0, 0.28, 0.44)], r)
    return fades(y * 0.44, 0.004, 0.10)


def sfx_thump(r):
    dur = 0.58
    t = tt(dur)
    body = np.sin(TAU * (115 * np.exp(-t / 0.055) + 42) * t) * np.exp(-t / 0.16)
    snap = hp(r.standard_normal(len(t)), 1400) * np.exp(-t / 0.02) * 0.32
    return fades(body * 0.86 + snap, 0.002, 0.07)


def sfx_honk(r, dur=0.55):
    """Car horn: two detuned buzzy tones (~350/440 Hz) with a fast attack and short tail."""
    n = ns(dur)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for f0 in (349.0, 440.0):
        ph = 2 * np.pi * f0 * t
        sig += np.tanh(2.6 * np.sin(ph)) * 0.5 + 0.18 * np.sin(2 * ph)
    env = np.minimum(1.0, t / 0.012) * np.clip((dur - t) / 0.08, 0.0, 1.0)
    return fades(sig * env * 0.42, 0.004, 0.05)


def render_sfx(tl):
    r = rng(901)
    dur = float(tl["duration_s"])
    fps = tl["fps"]
    ev = tl.get("events", {})
    shots = tl.get("shots", [])
    N = ns(dur)
    dry = np.zeros((2, N))
    wet = np.zeros((2, N))
    cues = []

    def add(sig, t_s, label, gain=1.0, p=0.0, rev=0.20):
        if t_s < 0 or t_s >= dur - 0.02:
            return
        st_sig = pan(sig, p) if sig.ndim == 1 else sig
        place(dry, st_sig, t_s, gain)
        if rev > 0:
            place(wet, st_sig, t_s, gain * rev)
        cues.append((t_s, label, gain, p))

    # Subtle continuous warm room tone bed
    add(sfx_room_tone(dur, r), 0.0, "room_tone_bed", 0.38, 0.0, 0.16)

    # Selective cut-synced SFX when shots specify cutSfx (report.html discipline: ~12-18 strategic hits, NOT every cut!)
    has_explicit_cut_sfx = any(s.get("cutSfx") for s in shots)
    for idx, s in enumerate(shots[1:], start=1):
        cut_kind = s.get("cutSfx")
        pan_dir = -0.15 if idx % 2 else 0.15
        t_cut = s["a"] / fps
        if has_explicit_cut_sfx:
            if not cut_kind or cut_kind == "none":
                continue
            if cut_kind == "pop":
                add(sfx_pop(r, 500.0 + (idx % 4) * 55.0), t_cut, f"cut_{s['id']}_pop", 0.52, pan_dir, 0.14)
            elif cut_kind == "ding":
                add(sfx_ding(r, 1174.7 if idx % 2 else 1396.9), t_cut, f"cut_{s['id']}_ding", 0.46, pan_dir, 0.28)
            elif cut_kind == "click":
                add(sfx_click(r, heavy=False), t_cut, f"cut_{s['id']}_click", 0.56, pan_dir, 0.10)
            elif cut_kind == "whoosh":
                add(sfx_whoosh(r), max(0.0, t_cut - 0.06), f"cut_{s['id']}_whoosh", 0.46, pan_dir, 0.24)
        else:
            # Backward compatibility for legacy StarterShort timelines
            add(sfx_whoosh(r), max(0.0, t_cut - 0.06), f"cut_{s['id']}_whoosh", 0.44, pan_dir, 0.22)

    # Frame-locked story SFX cues from timeline.json["events"]
    led_step = 0
    for idx, (name, frame) in enumerate(sorted(ev.items(), key=lambda kv: kv[1])):
        t_s = frame / fps
        up = name.upper()
        pan_pos = -0.12 if idx % 2 else 0.12

        if "UNPLUG" in up:
            add(sfx_click(r, heavy=True), t_s, name.lower(), 0.88, 0.0, 0.12)
        elif "ROUTER_LED" in up or "POWER_DOWN" in up:
            add(sfx_router_led_die(r, led_step), t_s, name.lower(), 0.62, 0.0, 0.18)
            led_step += 1
        elif "PAID_STAMP" in up:
            add(sfx_paid_stamp(r), t_s, name.lower(), 0.68, pan_pos, 0.24)
        elif "PHONE_BUZZ" in up or "VIBRATE" in up:
            add(sfx_phone_buzz(r), t_s, name.lower(), 0.72, 0.0, 0.14)
        elif "HONK" in up:
            add(sfx_honk(r, 0.9 if "LONG" in up else 0.38), t_s, name.lower(), 0.60, -0.2, 0.18)
        elif "BUFFER" in up:
            add(sfx_buffer_ping(r), t_s, name.lower(), 0.58, 0.0, 0.22)
        elif "WHIP_AWAY" in up:
            add(sfx_whip_away(r), t_s, name.lower(), 0.65, 0.1, 0.20)
        elif "CRUNCH" in up or "CHICHARON" in up:
            add(sfx_crunch(r), t_s, name.lower(), 0.55, -0.18, 0.12)
        elif "TYPING" in up or "POP" in up:
            pitch = 480.0 + (idx % 5) * 65.0
            add(sfx_pop(r, pitch), t_s, name.lower(), 0.58, pan_pos, 0.15)
        elif "CLICK" in up or "REMOTE" in up:
            add(sfx_click(r, heavy=False), t_s, name.lower(), 0.64, pan_pos, 0.12)
        elif "WHOOSH" in up or "CASH" in up:
            add(sfx_whoosh(r), max(0.0, t_s - 0.04), name.lower(), 0.56, pan_pos, 0.26)
        elif "DING" in up or "CTA" in up:
            f0 = 1396.9 if "CTA" in up else (1046.5 if idx % 2 == 0 else 1318.5)
            add(sfx_ding(r, f0), t_s, name.lower(), 0.56, pan_pos, 0.30)
        elif "FOOTSTEP" in up or "STEP" in up:
            add(sfx_footstep(r), t_s, name.lower(), 0.70, pan_pos, 0.16)
        elif "GOLD" in up or "SPARKLE" in up or "COIN" in up:
            add(sfx_prop_clink(r, "gold"), t_s, name.lower(), 0.64, 0.15, 0.34)
        elif "MUG" in up or "CUP" in up or "COFFEE" in up:
            add(sfx_prop_clink(r, "ceramic"), t_s, name.lower(), 0.60, 0.0, 0.22)
        elif "CLINK" in up or "WRENCH" in up or "CLIPBOARD" in up or "LANTERN" in up:
            add(sfx_prop_clink(r, "metal"), t_s, name.lower(), 0.60, pan_pos, 0.24)
        elif "FLASH" in up or "IMPACT" in up or "SNAP" in up or "SHOUT" in up:
            add(sfx_thump(r), t_s, name.lower(), 0.86, 0.0, 0.28)
        else:
            add(sfx_chime(r, 880.0 if idx % 2 == 0 else 1046.5), t_s, name.lower(), 0.48, 0.0, 0.35)

    ir = make_ir(0.85, seed=31, pre=0.012, hf=1.0, density_lp=5200)
    out = dry + convolve_st(wet, ir) * 0.28
    return fades(out, 0.01, 0.12), cues
