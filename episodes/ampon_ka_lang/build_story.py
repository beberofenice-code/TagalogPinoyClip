#!/usr/bin/env python3
"""Build src/scenes/amponStory.ts for "Ampon Ka Lang" from the 66-shot script + per-act voice timing.

The script's shot list is authored in SCRIPT time (act windows from the shot list). Each act is
remapped onto the act window the voiceover actually occupies (voice/<slug>/act_timing.json):
fixed-length beats (1.5 s foreshadow, 0.2 s impact flash, 5 s cliffhanger hold) keep their length,
the other shots in that act scale to fill. Camera blocking per shot lives here as literal numbers,
so export_timeline.mjs can parse the emitted TypeScript.

Usage: python3 episodes/ampon_ka_lang/build_story.py
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
VOICE = os.path.join(ROOT, "voice", "ampon_ka_lang")
OUT = os.path.join(ROOT, "src", "scenes", "amponStory.ts")
FPS = 30
TOTAL = 3780

# Script act windows (seconds, from the shot list) and their shot ranges
SCRIPT_ACTS = {
    1: (0.0, 5.0, range(1, 4)),
    2: (5.0, 18.0, range(4, 11)),
    3: (18.0, 40.0, range(11, 22)),
    4: (40.0, 53.0, range(22, 29)),
    5: (53.0, 65.0, range(29, 36)),
    6: (65.0, 79.0, range(36, 44)),
    7: (79.0, 96.0, range(44, 53)),
    8: (96.0, 108.0, range(53, 59)),
    9: (108.0, 122.6, range(59, 66)),
}
FIXED = {17: 1.5, 62: 0.2, 64: 3.0, 65: 0.45}

# ---------------------------------------------------------------------------------------------
# World anchors (meters). Characters are camera-facing 2D cards; heads ~1.40 m for 1.72 m height.
CARLO = (-1.55, 0.0, 0.35)          # sala, dim corner left of the memorial coffee table
CARLO_H = (-1.55, 1.40, 0.35)
TITO_H = (1.35, 1.38, -1.05)         # seated in Lola's chair under the AC
PAOLO_H = (0.45, 1.47, -0.85)        # standing beside the chair
PHOTO = (-0.35, 0.62, 0.12)          # Lola's framed photo on coffee table
DESK_CARLO_H = (-0.78, 1.30, -0.12)  # seated at the desk side, facing the monitor (+x)
DESK_TITO_H = (-1.42, 1.42, 0.48)    # leaning in behind him
MON = (0.0, 1.24, -0.76)
REMY_H = (0.0, 1.58, -0.28)
NENA_H = (0.0, 1.37, -0.35)
GATE_PANEL = (1.72, 1.36, -1.86)


def row_y(i):
    """World y of hospital-portal row i on the 1.1 x 0.66 m monitor (canvas 1024x640)."""
    cy = 158 + i * 96 + 43
    return round(MON[1] + 0.33 - cy / 640 * 0.66, 3)


def v(*a):
    return [round(x, 3) for x in a]


def front(target, d0, d1, dx=0.0, dy=0.02, dx1=None):
    """Camera straight in front (+z) of target, pushing from distance d0 to d1."""
    tx, ty, tz = target
    dx1 = dx if dx1 is None else dx1
    return dict(posFrom=v(tx + dx, ty + dy, tz + d0), posTo=v(tx + dx1, ty + dy, tz + d1),
                lookFrom=v(*target), lookTo=v(*target), focusPoint=v(*target))


# ---------------------------------------------------------------------------------------------
# id: (script_start, script_dur, scene, angleType, camera dict, extras)
S = {}


def shot(i, t, d, scene, angle, cam, **kw):
    S[i] = dict(t=t, d=d, scene=scene, angleType=angle, **cam, **kw)


# ACT 1 — Direct-to-camera wound hook
shot(1, 0.0, 1.6, "sala", "closeup_reaction", front(CARLO_H, 2.0, 1.6, dx=0.3, dx1=0.22), fov=34, bokehStrength=14.5, label="hook_ecu_carlo_wounded")
shot(2, 1.6, 1.6, "sala", "low_dutch", dict(posFrom=v(1.0, 1.08, 0.85), posTo=v(1.08, 1.14, 0.5), lookFrom=v(1.35, 1.42, -1.05), lookTo=v(1.35, 1.44, -1.05), focusPoint=v(*TITO_H)),
     fov=34, dutchDeg=5.0, bokehStrength=13.0, transition="wipe", transitionFrames=6, cutSfx="whoosh", label="tito_points_ampon")
shot(3, 3.2, 1.8, "sala", "push_in_escalation", front(CARLO_H, 1.5, 1.36, dx=0.18, dx1=0.16), fov=32, bokehStrength=15.0, transition="jump_cut", label="carlo_holds_stare")

# ACT 2 — Domestic world & favoritism
shot(4, 5.0, 2.0, "sala", "wide_establish", dict(posFrom=v(-1.15, 1.62, 3.7), posTo=v(-0.8, 1.58, 3.3), lookFrom=v(-0.35, 1.35, -1.2), lookTo=v(-0.25, 1.35, -1.2), focusPoint=v(-0.35, 0.9, 0.1)),
     fov=43, bokehStrength=6.5, cutSfx="pop", label="pasiyam_wide_840pm")
shot(5, 7.0, 1.8, "sala", "medium_action", dict(posFrom=v(0.95, 1.56, 1.55), posTo=v(1.12, 1.5, 0.95), lookFrom=v(1.35, 1.45, -1.1), lookTo=v(1.35, 1.42, -1.1), focusPoint=v(*TITO_H)),
     fov=39, bokehStrength=11.0, label="tito_in_lolas_chair")
shot(6, 8.8, 1.8, "sala", "medium_action", front(PAOLO_H, 2.3, 1.95, dx=-0.22, dx1=-0.16, dy=-0.04), fov=37, bokehStrength=12.0, cutSfx="pop", label="paolo_enters_car_key")
shot(7, 10.6, 1.6, "sala", "two_shot", dict(posFrom=v(0.98, 1.44, 1.45), posTo=v(0.92, 1.42, 1.15), lookFrom=v(0.88, 1.32, -1.0), lookTo=v(0.9, 1.32, -1.0), focusPoint=v(0.9, 1.35, -0.95)),
     fov=40, bokehStrength=10.5, label="tito_beams_at_paolo")
shot(8, 12.2, 1.8, "sala", "foreground_ots", dict(posFrom=v(-2.55, 1.38, 1.75), posTo=v(-2.45, 1.38, 1.55), lookFrom=v(-1.45, 1.18, 0.3), lookTo=v(-1.42, 1.16, 0.3), focusPoint=v(-1.55, 1.25, 0.35)),
     fov=38, bokehStrength=11.0, label="carlo_edge_glass_tray")
shot(9, 14.0, 2.0, "sala", "two_shot", dict(posFrom=v(-1.85, 1.62, 1.35), posTo=v(-1.7, 1.6, 1.12), lookFrom=v(0.55, 1.32, -0.85), lookTo=v(0.6, 1.32, -0.85), focusPoint=v(0.45, 1.35, -0.85)),
     fov=40, bokehStrength=9.5, label="relatives_turned_to_paolo")
shot(10, 16.0, 2.0, "sala", "closeup_reaction", front(CARLO_H, 1.95, 1.7, dx=0.42, dx1=0.36), fov=34, bokehStrength=14.0, label="carlo_looks_at_lolas_photo")

# ACT 3 — Double standard + 1.5 s prop foreshadowing
shot(11, 18.0, 2.2, "sala", "medium_action", dict(posFrom=v(0.82, 1.46, 0.98), posTo=v(0.9, 1.45, 0.72), lookFrom=v(1.05, 1.36, -1.0), lookTo=v(1.08, 1.36, -1.0), focusPoint=v(*TITO_H)),
     fov=38, bokehStrength=11.5, label="tito_sayo_na_kwarto")
shot(12, 20.2, 1.8, "sala", "prop_insert", dict(posFrom=v(0.9, 1.3, 0.75), posTo=v(0.88, 1.3, 0.5), lookFrom=v(0.9, 1.25, -0.95), lookTo=v(0.86, 1.25, -0.95), focusPoint=v(0.9, 1.25, -0.95)),
     fov=38, bokehStrength=9.0, cutSfx="click", label="peso_bills_float_to_paolo")
shot(13, 22.0, 1.6, "sala", "closeup_reaction", front(PAOLO_H, 1.65, 1.42, dx=0.08, dy=0.0), fov=33, bokehStrength=14.0, label="paolo_pockets_winks")
shot(14, 23.6, 2.2, "memory", "prop_insert", dict(posFrom=v(15.1, 1.45, 1.85), posTo=v(15.0, 1.4, 1.55), lookFrom=v(14.15, 0.42, -0.45), lookTo=v(14.15, 0.4, -0.45), focusPoint=v(14.3, 0.3, -0.35)),
     fov=40, bokehStrength=7.0, transition="flash_cut", transitionFrames=3, label="memory_banig_iv_pole")
shot(15, 25.8, 2.0, "sala", "push_in_escalation", front(CARLO_H, 1.55, 1.38, dx=0.18), fov=33, bokehStrength=14.5, label="carlo_swallows")
shot(16, 27.8, 1.6, "desk", "wide_establish", dict(posFrom=v(-0.15, 1.48, 2.35), posTo=v(-0.2, 1.45, 2.05), lookFrom=v(-0.4, 1.12, -0.5), lookTo=v(-0.42, 1.12, -0.5), focusPoint=v(-0.6, 1.15, -0.3)),
     fov=42, bokehStrength=6.5, label="desk_dark_study_corner")
shot(17, 29.4, 1.5, "desk", "screen_insert", dict(posFrom=v(0.04, 1.25, 1.95), posTo=v(0.02, 1.25, 1.8), lookFrom=v(*MON), lookTo=v(*MON), focusPoint=v(0.0, 1.24, -0.4)),
     fov=40, bokehStrength=6.0, cutSfx="ding", label="foreshadow_portal_blurred")
shot(18, 30.9, 2.0, "desk", "foreground_ots", dict(posFrom=v(-2.75, 1.7, 2.45), posTo=v(-2.6, 1.68, 2.2), lookFrom=v(-0.55, 1.22, -0.55), lookTo=v(-0.5, 1.22, -0.6), focusPoint=v(-0.78, 1.25, -0.2)),
     fov=40, bokehStrength=10.0, label="tito_peeks_from_behind")
shot(19, 32.9, 2.6, "desk", "closeup_reaction", front(DESK_TITO_H, 1.8, 1.52, dx=0.32, dx1=0.28), fov=34, bokehStrength=13.5, label="tito_naglalaro_na_naman")
shot(20, 35.5, 2.2, "desk", "closeup_reaction", dict(posFrom=v(-0.12, 1.3, 1.5), posTo=v(-0.18, 1.3, 1.22), lookFrom=v(*DESK_CARLO_H), lookTo=v(*DESK_CARLO_H), focusPoint=v(*DESK_CARLO_H)),
     fov=34, bokehStrength=13.5, label="carlo_monitor_glow_silent")
shot(21, 37.7, 2.3, "desk", "push_in_escalation", dict(posFrom=v(0.0, 1.26, 2.1), posTo=v(0.0, 1.25, 1.55), lookFrom=v(*MON), lookTo=v(*MON), focusPoint=v(0.0, 1.24, -0.3)),
     fov=40, bokehStrength=7.0, label="push_to_unexplained_screen")

# ACT 4 — Barangay / Marites / family GC pressure (morning)
shot(22, 40.0, 1.8, "window", "wide_establish", dict(posFrom=v(0.55, 1.62, 3.3), posTo=v(0.35, 1.6, 2.9), lookFrom=v(0.0, 1.55, -0.6), lookTo=v(0.0, 1.55, -0.6), focusPoint=v(0.0, 1.5, 0.0)),
     fov=42, bokehStrength=6.0, cutSfx="pop", label="kinabukasan_jalousie_morning")
shot(23, 41.8, 2.0, "window", "screen_insert", dict(posFrom=v(0.0, 1.41, 2.95), posTo=v(0.0, 1.41, 2.8), lookFrom=v(0.0, 1.38, 1.3), lookTo=v(0.0, 1.38, 1.3), focusPoint=v(0.0, 1.45, 1.31)),
     fov=34, bokehStrength=9.0, cutSfx="ding", label="family_gc_ampon_pala")
shot(24, 43.8, 1.8, "window", "peek_window", dict(posFrom=v(0.0, 1.62, 1.25), posTo=v(0.0, 1.62, 1.02), lookFrom=v(*REMY_H), lookTo=v(*REMY_H), focusPoint=v(*REMY_H)),
     fov=33, handheldAmp=0.03, bokehStrength=13.5, label="remy_eyes_between_slats")
shot(25, 45.6, 1.8, "window", "medium_action", dict(posFrom=v(0.35, 1.52, 1.95), posTo=v(0.25, 1.52, 1.65), lookFrom=v(0.0, 1.45, -0.28), lookTo=v(0.0, 1.45, -0.28), focusPoint=v(*REMY_H)),
     fov=37, bokehStrength=12.0, cutSfx="whoosh", label="remy_whispers_phone")
shot(26, 47.4, 1.8, "window", "wide_establish", dict(posFrom=v(0.05, 1.58, 1.35), posTo=v(-0.15, 1.62, -0.6), lookFrom=v(0.0, 1.55, -2.5), lookTo=v(-0.4, 1.4, -6.5), focusPoint=v(-0.5, 1.2, -6.2)),
     fov=40, bokehStrength=7.5, label="tricycle_neighbors_glance")
shot(27, 49.2, 2.0, "window", "medium_action", dict(posFrom=v(1.05, 1.45, 3.05), posTo=v(0.95, 1.44, 2.75), lookFrom=v(0.6, 1.25, 0.9), lookTo=v(0.6, 1.25, 0.9), focusPoint=v(0.6, 1.3, 0.9)),
     fov=40, bokehStrength=10.0, label="carlo_passes_with_tray")
shot(28, 51.2, 1.8, "window", "screen_insert", dict(posFrom=v(0.0, 1.41, 2.95), posTo=v(0.0, 1.41, 2.75), lookFrom=v(0.0, 1.38, 1.3), lookTo=v(0.0, 1.38, 1.3), focusPoint=v(0.0, 1.45, 1.31)),
     fov=34, bokehStrength=9.0, cutSfx="ding", label="badge_47")

# ACT 5 — Confrontation peak + silent witness
shot(29, 53.0, 1.4, "sala", "wide_establish", dict(posFrom=v(-2.3, 1.62, 3.45), posTo=v(-2.0, 1.6, 3.15), lookFrom=v(0.0, 1.3, -0.6), lookTo=v(0.1, 1.3, -0.6), focusPoint=v(-1.0, 1.2, 0.0)),
     fov=43, bokehStrength=6.5, label="sala_night_carlo_reenters")
shot(30, 54.4, 2.0, "sala", "low_dutch", dict(posFrom=v(1.22, 1.16, 0.75), posTo=v(1.3, 1.28, 0.32), lookFrom=v(1.35, 1.4, -1.05), lookTo=v(1.35, 1.43, -1.05), focusPoint=v(*TITO_H)),
     fov=35, dutchDeg=4.5, bokehStrength=13.0, transition="shake_transition", transitionFrames=8, label="tito_wala_kang_dugo")
shot(31, 56.4, 1.8, "sala", "push_in_escalation", dict(posFrom=v(1.3, 1.33, 0.4), posTo=v(1.33, 1.36, 0.22), lookFrom=v(1.35, 1.39, -1.05), lookTo=v(1.35, 1.39, -1.05), focusPoint=v(*TITO_H)),
     fov=31, dutchDeg=-3.5, bokehStrength=15.0, transition="jump_cut", label="tito_lumayas_ka_ecu")
shot(32, 58.2, 1.4, "sala", "closeup_reaction", front(CARLO_H, 1.8, 1.6, dx=0.26), fov=34, bokehStrength=14.0, label="carlo_unmoving")
shot(33, 59.6, 2.0, "kitchen", "medium_action", dict(posFrom=v(0.28, 1.36, 2.38), posTo=v(0.14, 1.36, 2.02), lookFrom=v(0.0, 1.28, -0.35), lookTo=v(0.0, 1.28, -0.35), focusPoint=v(0.0, 1.28, -0.35)),
     fov=38, bokehStrength=11.5, label="nena_kitchen_ladle_stops")
shot(34, 61.6, 1.8, "kitchen", "closeup_reaction", front(NENA_H, 1.8, 1.6, dx=0.04, dx1=0.0), fov=33, bokehStrength=14.0, label="nena_eyes_wet")
shot(35, 63.4, 1.6, "kitchen", "wide_establish", dict(posFrom=v(0.06, 1.38, 1.3), posTo=v(0.22, 1.42, 2.4), lookFrom=v(0.0, 1.34, -0.35), lookTo=v(-0.1, 1.3, -0.5), focusPoint=v(0.0, 1.32, -0.35)),
     fov=36, bokehStrength=11.0, label="nena_pull_back_steam")

# ACT 6 — Hidden-sacrifice receipt twist (neutral)
shot(36, 65.0, 1.6, "desk", "wide_establish", dict(posFrom=v(-0.15, 1.48, 2.35), posTo=v(-0.2, 1.45, 2.05), lookFrom=v(-0.4, 1.12, -0.5), lookTo=v(-0.42, 1.12, -0.5), focusPoint=v(-0.6, 1.15, -0.3)),
     fov=42, bokehStrength=6.5, transition="wipe", transitionFrames=10, label="desk_same_framing_resolved")
shot(37, 66.6, 2.0, "desk", "screen_insert", dict(posFrom=v(0.0, 1.27, 1.95), posTo=v(0.0, 1.27, 1.72), lookFrom=v(0.0, 1.27, -0.76), lookTo=v(0.0, 1.27, -0.76), focusPoint=v(0.0, 1.27, -0.74)),
     fov=40, bokehStrength=3.0, cutSfx="whoosh", label="rack_focus_portal_sharp")
for k, (sid, t0) in enumerate([(38, 68.6), (39, 70.4), (40, 72.0), (41, 73.6)]):
    y = row_y(k)
    d = 1.8 if sid == 38 else 1.6
    shot(sid, t0, d, "desk", "prop_insert", dict(posFrom=v(0.26, y, 0.66), posTo=v(0.27, y, 0.54), lookFrom=v(0.26, y, -0.76), lookTo=v(0.27, y, -0.76), focusPoint=v(0.26, y, -0.73)),
         fov=38, bokehStrength=2.5, label=f"portal_row_{k + 1}_paid")
shot(42, 75.2, 1.8, "desk", "screen_insert", dict(posFrom=v(0.0, 1.24, 1.5), posTo=v(0.0, 1.24, 2.0), lookFrom=v(0.0, 1.22, -0.76), lookTo=v(0.0, 1.22, -0.76), focusPoint=v(0.0, 1.22, -0.74)),
     fov=40, bokehStrength=3.0, label="full_ledger_total")
shot(43, 77.0, 2.0, "desk", "closeup_reaction", dict(posFrom=v(-0.14, 1.3, 1.45), posTo=v(-0.2, 1.3, 1.2), lookFrom=v(*DESK_CARLO_H), lookTo=v(*DESK_CARLO_H), focusPoint=v(*DESK_CARLO_H)),
     fov=33, bokehStrength=14.0, label="carlo_quiet_dignity")

# ACT 7 — Calm exit & mocking
shot(44, 79.0, 2.0, "sala", "closeup_reaction", front(CARLO_H, 1.75, 1.48, dx=0.26), fov=33, bokehStrength=14.5, cutSfx="pop", label="carlo_relief_smile")
shot(45, 81.0, 1.8, "sala", "medium_action", front(CARLO_H, 2.6, 2.25, dx=0.34, dy=-0.18), fov=37, bokehStrength=11.0, label="duffel_floats_zip")
shot(46, 82.8, 1.8, "sala", "wide_establish", dict(posFrom=v(-2.6, 1.5, 2.3), posTo=v(-2.45, 1.48, 2.05), lookFrom=v(-0.9, 0.95, 0.2), lookTo=v(-0.9, 0.95, 0.2), focusPoint=v(-1.0, 1.0, 0.25)),
     fov=41, bokehStrength=8.0, label="carlo_bows_to_lola")
shot(47, 84.6, 2.0, "stairs", "high_angle", dict(posFrom=v(-2.2, 3.05, 1.25), posTo=v(-1.9, 2.8, 1.15), lookFrom=v(-2.0, 2.2, -1.05), lookTo=v(-1.4, 1.75, -1.05), focusPoint=v(-1.8, 2.1, -1.05)),
     fov=42, bokehStrength=9.0, label="top_of_stairs_descent")
shot(48, 86.6, 2.0, "stairs", "low_dutch", dict(posFrom=v(0.35, 0.72, 1.35), posTo=v(0.28, 0.8, 1.08), lookFrom=v(-0.35, 1.55, -0.85), lookTo=v(-0.4, 1.6, -0.85), focusPoint=v(-0.2, 1.45, -0.75)),
     fov=40, dutchDeg=-4.0, bokehStrength=11.0, cutSfx="pop", label="paolo_salamat_sa_serbisyo")
shot(49, 88.6, 1.6, "sala", "closeup_reaction", front(TITO_H, 1.9, 1.68, dx=-0.08), fov=34, bokehStrength=13.5, label="tito_laughs_waves_cash")
shot(50, 90.2, 1.8, "window", "peek_window", dict(posFrom=v(0.06, 1.56, 1.55), posTo=v(0.0, 1.58, 1.2), lookFrom=v(*REMY_H), lookTo=v(*REMY_H), focusPoint=v(*REMY_H)),
     fov=35, handheldAmp=0.028, bokehStrength=13.0, cutSfx="ding", label="remy_typing_furiously")
shot(51, 92.0, 1.8, "stairs", "medium_action", dict(posFrom=v(1.2, 1.42, 1.05), posTo=v(1.38, 1.42, 0.7), lookFrom=v(2.05, 1.25, -1.5), lookTo=v(2.08, 1.25, -1.5), focusPoint=v(2.05, 1.3, -1.4)),
     fov=40, bokehStrength=10.0, label="carlo_reaches_front_door")
shot(52, 93.8, 2.2, "stairs", "closeup_reaction", dict(posFrom=v(1.42, 1.48, 0.3), posTo=v(1.5, 1.47, 0.02), lookFrom=v(1.92, 1.38, -1.55), lookTo=v(1.9, 1.38, -1.6), focusPoint=v(2.05, 1.4, -1.4)),
     fov=36, bokehStrength=11.5, label="carlo_glances_gate_panel")

# ACT 8 — Petty-satisfying micro-payback
shot(53, 96.0, 2.0, "stairs", "screen_insert", dict(posFrom=v(1.9, 1.27, 0.82), posTo=v(1.9, 1.27, 0.62), lookFrom=v(1.9, 1.23, -0.85), lookTo=v(1.9, 1.23, -0.85), focusPoint=v(1.9, 1.3, -0.84)),
     fov=36, bokehStrength=9.0, label="smartgate_app_floats_up")
shot(54, 98.0, 1.8, "stairs", "prop_insert", dict(posFrom=v(1.9, 1.12, 0.3), posTo=v(1.9, 1.12, 0.16), lookFrom=v(1.9, 1.12, -0.85), lookTo=v(1.9, 1.12, -0.85), focusPoint=v(1.9, 1.12, -0.84)),
     fov=36, bokehStrength=6.0, label="revoke_tap")
shot(55, 99.8, 1.6, "stairs", "prop_insert", dict(posFrom=v(1.72, 1.4, -0.78), posTo=v(1.72, 1.39, -0.92), lookFrom=v(*GATE_PANEL), lookTo=v(*GATE_PANEL), focusPoint=v(1.72, 1.36, -1.84)),
     fov=36, bokehStrength=6.0, label="gate_leds_green_to_red")
shot(56, 101.4, 2.2, "street", "wide_establish", dict(posFrom=v(-1.6, 2.1, 4.6), posTo=v(-2.1, 1.95, 4.1), lookFrom=v(-5.3, 1.0, -1.2), lookTo=v(-5.4, 1.05, -1.4), focusPoint=v(-5.5, 1.0, -0.6)),
     fov=42, bokehStrength=6.0, shakeFrames=None, label="fortuner_stuck_at_gate")
shot(57, 103.6, 2.2, "sala", "closeup_reaction", front(TITO_H, 1.85, 1.62, dx=0.12), fov=34, bokehStrength=13.5, handheldAmp=0.03, label="tito_panic_access_revoked")
shot(58, 105.8, 2.2, "sala", "screen_insert", dict(posFrom=v(1.0, 1.31, 1.5), posTo=v(1.0, 1.31, 1.32), lookFrom=v(1.0, 1.28, -0.1), lookTo=v(1.0, 1.28, -0.1), focusPoint=v(1.0, 1.35, -0.09)),
     fov=34, bokehStrength=9.0, cutSfx="click", label="tito_phone_access_revoked")

# ACT 9 — Night street silent-witness SMS cliffhanger (cool)
shot(59, 108.0, 2.2, "street", "wide_establish", dict(posFrom=v(-0.3, 1.48, 3.7), posTo=v(-0.16, 1.45, 3.25), lookFrom=v(0.0, 1.28, -0.45), lookTo=v(0.0, 1.28, -0.45), focusPoint=v(0.0, 1.25, -0.2)),
     fov=41, bokehStrength=9.0, label="night_corner_meralco_pole")
shot(60, 110.2, 1.6, "street", "screen_insert", dict(posFrom=v(0.0, 1.36, 3.0), posTo=v(0.0, 1.36, 2.82), lookFrom=v(0.0, 1.32, 1.35), lookTo=v(0.0, 1.32, 1.35), focusPoint=v(0.0, 1.38, 1.36)),
     fov=34, bokehStrength=9.0, label="phone_buzz_tita_nena")
shot(61, 111.8, 2.4, "street", "screen_insert", dict(posFrom=v(0.0, 1.36, 2.92), posTo=v(0.0, 1.38, 2.7), lookFrom=v(0.0, 1.32, 1.35), lookTo=v(0.0, 1.34, 1.35), focusPoint=v(0.0, 1.42, 1.36)),
     fov=32, bokehStrength=9.5, label="sms_types_in")
shot(62, 114.2, 0.2, "street", "micro_flash", dict(posFrom=v(0.0, 1.4, 2.5), posTo=v(0.0, 1.4, 2.44), lookFrom=v(0.0, 1.4, 1.35), lookTo=v(0.0, 1.4, 1.35), focusPoint=v(0.0, 1.42, 1.36)),
     fov=28, bokehStrength=10.0, transition="flash_cut", transitionFrames=2, label="impact_tunay_na_ina")
shot(63, 114.4, 1.6, "street", "closeup_reaction", dict(posFrom=v(0.0, 1.48, 1.12), posTo=v(0.0, 1.48, 0.98), lookFrom=v(0.0, 1.44, -0.2), lookTo=v(0.0, 1.44, -0.2), focusPoint=v(0.0, 1.44, -0.2)),
     fov=32, bokehStrength=14.5, shakeAt=0.0, label="carlo_eyes_widen")
shot(64, 116.0, 5.0, "street", "long_hold", dict(posFrom=v(0.0, 1.36, 2.98), posTo=v(0.0, 1.35, 2.62), lookFrom=v(0.0, 1.32, 1.35), lookTo=v(0.0, 1.31, 1.35), focusPoint=v(0.0, 1.34, 1.36)),
     fov=33, bokehStrength=10.0, label="tita_nena_is_typing_hold")
shot(65, 121.0, 1.6, "street", "medium_action", dict(posFrom=v(0.0, 1.36, 2.62), posTo=v(0.08, 1.36, 2.55), lookFrom=v(0.0, 1.32, 1.35), lookTo=v(2.6, 1.3, 1.1), focusPoint=v(0.0, 1.36, 1.36)),
     fov=34, bokehStrength=12.0, cutSfx="whoosh", label="whip_pan_away")
# End card (fixed tail after the act windows)
END_CARD = dict(id=66, scene="street", angleType="long_hold", posFrom=v(0.0, 1.36, 2.28), posTo=v(0.0, 1.36, 1.98), lookFrom=v(0.0, 1.24, -0.2), lookTo=v(0.0, 1.26, -0.2),
                fov=36, bokehStrength=12.0, focusPoint=v(0.0, 1.26, -0.2), transition="flash_cut", transitionFrames=3, cutSfx="ding", label="follow_for_part_2")


# Word anchors: (act, word prefix, occurrence within act, offset s) -> the shot starts there.
ANCHORS = {
    2: (1, None, 0, 2.5),               # absolute time inside act 1 (Tito on screen before "Ampon")
    3: (1, '"Wala', 0, -0.12),
    5: (2, "Nakaupo", 0, -0.1),
    6: (2, "Si", 0, -0.1),
    8: (2, "Ako?", 0, -0.1),
    12: (3, "sabay", 0, -0.1),
    14: (3, "Tatlong", 0, -0.1),
    15: (3, "Gabi-gabi", 0, -0.1),
    18: (3, "Sumilip", 0, -0.1),
    19: (3, '"Naglalaro', 0, -0.12),
    23: (4, "Sa", 0, -0.1),
    30: (5, '"Wala', 0, -0.12),
    31: (5, "Lumayas", 0, -0.12),
    37: (6, "Isandaan", 0, -0.1),
    39: (6, "ICU", 0, -0.1),
    40: (6, "Burol", 0, -0.1),
    41: (6, "Pati", 0, -0.1),
    42: (6, "Ako", 0, -0.1),
    43: (6, "Para", 0, -0.1),
    45: (7, "Isang", 0, -0.1),
    47: (7, "Pagbaba", 0, -0.1),
    48: (7, '"Salamat', 0, -0.12),
    54: (8, "'Yung", 0, -0.1),
    55: (8, "Revoke.", 0, 0.35),
    56: (8, "Busina", 0, -0.1),
    58: (8, "Ayaw", 0, -0.1),
    60: (9, "nag-vibrate", 0, -0.1),
    61: (9, "Si", 0, -0.1),
    62: (9, "tunay", 0, -0.02),
    64: (9, "Nagta-type", 0, -0.55),
}
ACT9_END = 123.4   # end card runs 123.4 -> 126.0


def anchor_times():
    words = json.load(open(os.path.join(VOICE, "words.json"), encoding="utf-8"))
    timing = {a["id"]: a for a in json.load(open(os.path.join(VOICE, "act_timing.json")))}
    out = {}
    for sid, (act, prefix, occ, off) in ANCHORS.items():
        if prefix is None:
            out[sid] = timing[act]["start"] + off
            continue
        def norm(x):
            return x.rstrip(',.!?:;"”')
        hits = [w for w in words if w["act"] == act and norm(w["w"]) == norm(prefix)]
        if len(hits) <= occ:
            raise SystemExit(f"anchor for shot {sid}: word {prefix!r} #{occ} not found in act {act}")
        out[sid] = hits[occ]["s"] + off
    return out


def retime():
    timing = {a["id"]: a for a in json.load(open(os.path.join(VOICE, "act_timing.json")))}
    anchors = anchor_times()
    starts = {}
    for act, (_s0, _s1, ids) in SCRIPT_ACTS.items():
        ids = list(ids)
        n0 = timing[act]["start"]
        n1 = ACT9_END if act == 9 else timing[act]["end"]
        # breakpoints: first shot at act start, anchored shots at their words, act end
        bps = [(0, n0)] + [(k, anchors[i]) for k, i in enumerate(ids) if i in anchors and k > 0] + [(len(ids), n1)]
        for (k0, t0), (k1, t1) in zip(bps, bps[1:]):
            seg = ids[k0:k1]
            fixed = sum(FIXED.get(i, 0) for i in seg)
            flex = sum(S[i]["d"] for i in seg if i not in FIXED)
            scale = ((t1 - t0) - fixed) / flex if flex else 1.0
            t = t0
            for i in seg:
                starts[i] = t
                t += FIXED.get(i, S[i]["d"] * scale)
    frames = {}
    order = sorted(starts)
    for k, i in enumerate(order):
        a = int(round(starts[i] * FPS))
        frames[i] = [a, None]
    for k, i in enumerate(order):
        frames[i][1] = frames[order[k + 1]][0] if k + 1 < len(order) else int(round(ACT9_END * FPS))
    for i, dur in FIXED.items():
        if i == 64:
            continue  # the cliffhanger hold flexes to the VO ("Nagta-type pa siya.")
        b = frames[i][0] + int(round(dur * FPS))
        frames[i][1] = b
        if i + 1 in frames:
            frames[i + 1][0] = b
    frames[66] = [frames[65][1], TOTAL]
    return frames


def ts_val(x):
    if isinstance(x, str):
        return json.dumps(x)
    if isinstance(x, list):
        return "[" + ", ".join(ts_val(y) for y in x) + "]"
    if isinstance(x, float):
        return f"{x:g}"
    return str(x)


def main():
    frames = retime()
    shots = []
    for i in range(1, 66):
        s = dict(S[i])
        a, b = frames[i]
        row = dict(id=i, a=a, b=b, scene=s["scene"], angleType=s["angleType"])
        for k in ("transition", "transitionFrames", "cutSfx"):
            if s.get(k):
                row[k] = s[k]
        for k in ("posFrom", "posTo", "lookFrom", "lookTo", "fov", "dutchDeg", "handheldAmp", "bokehStrength", "focusPoint"):
            if s.get(k) is not None:
                row[k] = s[k]
        if i == 30:
            row["shakeFrames"] = [a, a + 22]
        if i == 31:
            row["shakeFrames"] = [a + 4]
        if i == 56:
            row["shakeFrames"] = [a + 12]
        if i == 63:
            row["shakeFrames"] = [a]
        row["label"] = s["label"]
        shots.append(row)
    ec = dict(END_CARD)
    ec["a"], ec["b"] = frames[66]
    order = ["id", "a", "b", "scene", "angleType", "transition", "transitionFrames", "cutSfx", "posFrom", "posTo", "lookFrom", "lookTo", "fov", "dutchDeg", "bokehStrength", "focusPoint", "label"]
    shots.append({k: ec[k] for k in order if k in ec})

    F = {r["id"]: (r["a"], r["b"]) for r in shots}

    def at(sid, u=0.0):
        a, b = F[sid]
        return int(round(a + (b - a) * u))

    # Selective SFX events (names map onto sfx.py categories)
    events = {
        "IMPACT_HOOK_DRONE": at(1, 0.0),
        "WHOOSH_AMPON_POINT": at(2, 0.0),
        "IMPACT_HEARTBEAT_THUD": at(3, 0.05),
        "CHIME_ROSARY_AMBIENCE": at(4, 0.1),
        "CLINK_KEY_JINGLE": at(6, 0.25),
        "CUP_GLASS_CLINK": at(8, 0.35),
        "CASH_FLICK": at(12, 0.15),
        "DING_MONITOR_BEEP_MEMORY": at(14, 0.3),
        "POP_UI_BLIP": at(17, 0.1),
        "CLICK_TSK": at(19, 0.75),
        "POP_ROOSTER_MORNING": at(22, 0.1),
        "TYPING_PING_GC_1": at(23, 0.25),
        "TYPING_PING_GC_2": at(23, 0.5),
        "TYPING_PING_GC_3": at(23, 0.75),
        "WHOOSH_WHISPER": at(25, 0.2),
        "POP_BADGE_47": at(28, 0.2),
        "IMPACT_TITO_EXPLODES": at(30, 0.0),
        "IMPACT_LUMAYAS_HIT": at(31, 0.08),
        "WHOOSH_KITCHEN_SILENCE": at(33, 0.0),
        "PAID_STAMP_DIALYSIS": at(38, 0.25),
        "PAID_STAMP_ICU": at(39, 0.25),
        "PAID_STAMP_BUROL": at(40, 0.25),
        "PAID_STAMP_AMILYAR": at(41, 0.25),
        "IMPACT_TOTAL_BOOM": at(42, 0.15),
        "CLICK_DUFFEL_ZIP": at(45, 0.35),
        "FOOTSTEP_STAIRS_1": at(47, 0.15),
        "FOOTSTEP_STAIRS_2": at(47, 0.45),
        "FOOTSTEP_STAIRS_3": at(47, 0.75),
        "POP_PAOLO_LAUGH": at(48, 0.55),
        "TYPING_REMY_1": at(50, 0.2),
        "TYPING_REMY_2": at(50, 0.45),
        "TYPING_REMY_3": at(50, 0.7),
        "UNPLUG_CLICK": at(54, 0.45),
        "ROUTER_LED_DIE_1": at(55, 0.12),
        "ROUTER_LED_DIE_2": at(55, 0.32),
        "ROUTER_LED_DIE_3": at(55, 0.52),
        "ROUTER_LED_DIE_4": at(55, 0.72),
        "HONK_LONG": at(56, 0.1),
        "HONK_2": at(57, 0.2),
        "HONK_3": at(57, 0.45),
        "HONK_4": at(57, 0.7),
        "IMPACT_ERROR_BUZZ": at(58, 0.1),
        "PHONE_BUZZ_TITA_NENA": at(60, 0.05),
        "PHONE_BUZZ_TITA_NENA_2": at(60, 0.55),
        "TYPING_SMS_1": at(61, 0.2),
        "TYPING_SMS_2": at(61, 0.45),
        "TYPING_SMS_3": at(61, 0.7),
        "IMPACT_TUNAY_NA_INA": at(62, 0.0),
        "FLASH_SUB_DROP": at(63, 0.0),
        "TYPING_LOOP_1": at(64, 0.2),
        "TYPING_LOOP_2": at(64, 0.5),
        "TYPING_LOOP_3": at(64, 0.8),
        "WHIP_AWAY_SWOOSH": at(65, 0.1),
        "CTA_PART2_DING": at(66, 0.08),
    }

    words = json.load(open(os.path.join(VOICE, "words.json"), encoding="utf-8"))
    lines = json.load(open(os.path.join(VOICE, "lines.json"), encoding="utf-8"))
    for w in words:
        w["stress"] = bool(w["w"].rstrip("\"”'’").endswith(("!", "?", ".")) or len(w["w"]) >= 8)

    out = []
    out.append("// AUTO-GENERATED by episodes/ampon_ka_lang/build_story.py — edit the builder, not this file.")
    out.append("// \"Ampon Ka Lang\" — 2:06 (126 s, 3,780 frames @ 30 fps, 66 shots, 720x1280) Tagalog Pinoy Clip.")
    out.append("// Pasiyam inheritance drama: hook -> favoritism -> blurred-monitor foreshadow -> marites/GC -> confrontation")
    out.append("// -> hospital-portal receipt twist -> calm exit -> smart-gate revoke -> Tita Nena SMS cliffhanger.")
    out.append('import { CharacterAppearance, DialogueBeat, WordTiming } from "../characters/types";')
    out.append('import { CaptionBeat } from "../overlays/OverlayLayer";')
    out.append('import { DirectorShot } from "./cameraDirector";')
    out.append("")
    out.append("export const FPS = 30;")
    out.append("export const WIDTH = 720;")
    out.append("export const HEIGHT = 1280;")
    out.append("export const DURATION_S = 126;")
    out.append("export const TOTAL_FRAMES = 3780;")
    out.append("")
    out.append(CAST_TS)
    out.append("// 66-shot schedule (script shot list retimed to the per-act voiceover windows)")
    out.append("export const AMPON_SHOTS: DirectorShot[] = [")
    for r in shots:
        body = ", ".join(f"{k}: {ts_val(val)}" for k, val in r.items())
        out.append(f"  {{ {body} }},")
    out.append("];")
    out.append("")
    out.append("// Standard export aliases for export_timeline.mjs compatibility")
    out.append("export const SHOTS = AMPON_SHOTS;")
    out.append(f"export const FLASH_FRAMES = [{F[62][0]}, {F[66][0]}];")
    out.append("")
    timing = {a["id"]: a for a in json.load(open(os.path.join(VOICE, "act_timing.json")))}
    secs = [
        ["hook", 0.0, timing[2]["start"]],
        ["setup", timing[2]["start"], timing[4]["start"]],
        ["conflict", timing[4]["start"], timing[6]["start"]],
        ["twist", timing[6]["start"], timing[7]["start"]],
        ["payback", timing[7]["start"], timing[9]["start"]],
        ["cliffhanger", timing[9]["start"], TOTAL / FPS],
    ]
    out.append("// Music section map (score engine follows the acts of this episode)")
    out.append("export const MUSIC_SECTIONS: Array<[string, number, number]> = " + json.dumps([[n, round(a, 2), round(b, 2)] for n, a, b in secs]) + ";")
    out.append(f"export const HEARTBEAT_FROM_S = {timing[3]['start']:.2f};")
    out.append("")
    out.append("export const SFX_EVENTS: Record<string, number> = {")
    for k, val in sorted(events.items(), key=lambda kv: kv[1]):
        out.append(f"  {k}: {val},")
    out.append("};")
    out.append("")
    out.append("export const AMPON_DIALOGUE_BEATS: Record<string, DialogueBeat[]> = {")
    beats = {
        "carlo": [(F[1][0], -4, 0, "dot_frown"), (F[10][0], 6, 1, "downcast_sad"), (F[32][0], 0, 0, "dot_blank"), (F[44][0], 5, -1, "eyes_closed_relief"), (F[63][0], -6, -4, "wide_shock")],
        "tito": [(F[2][0], -10, 6, "smug_grin"), (F[11][0], 8, 3, "warm_smile"), (F[19][0], 10, 4, "skeptical_smirk"), (F[30][0], -12, 8, "yell_teeth_bared"), (F[49][0], 10, -3, "mock_laugh"), (F[57][0], -6, 2, "worried_grimace")],
        "paolo": [(F[6][0], 8, 0, "smug_grin"), (F[13][0], -8, 2, "smug_grin"), (F[48][0], 12, -3, "mock_laugh")],
        "remy": [(F[24][0], 8, 3, "gossip_whisper"), (F[50][0], 10, -3, "mock_laugh")],
        "nena": [(F[33][0], -4, 1, "dot_blank"), (F[34][0], -10, 3, "downcast_sad")],
    }
    for who, bl in beats.items():
        out.append(f"  {who}: [")
        for fr, ht, tl, ex in bl:
            out.append(f'    {{ frame: {fr}, headTiltDeg: {ht}, torsoLeanDeg: {tl}, expression: "{ex}" }},')
        out.append("  ],")
    out.append("};")
    out.append("")
    out.append("// Caption lines straight from the placed voiceover (voice/ampon_ka_lang/lines.json)")
    out.append("export const AMPON_CAPTION_LINES: CaptionBeat[] = [")
    for ln in lines:
        txt = ln["text"].replace('"', "“", 1) if ln["text"].startswith('"') else ln["text"]
        txt = txt.replace('"', "”")
        out.append(f"  {{ s: {ln['s']}, e: {ln['e']}, text: {json.dumps(txt, ensure_ascii=False)}, accent: {'true' if ln['speaker'] != 'narrator' else 'false'} }},")
    out.append("];")
    out.append("")
    out.append("// Word timings (speaker-tagged: narrator / tito / paolo / gc) for lip-sync & brow bounces")
    out.append("export const AMPON_WORDS: WordTiming[] = " + json.dumps(
        [{"w": w["w"], "s": w["s"], "e": w["e"], "speaker": w["speaker"], "stress": w["stress"]} for w in words],
        ensure_ascii=False) + ";")
    out.append("")
    out.append("export const SHOT_FRAMES: Record<number, [number, number]> = " + json.dumps({str(k): list(vv) for k, vv in F.items()}) + ";")
    open(OUT, "w", encoding="utf-8").write("\n".join(out) + "\n")

    dur = [(r["b"] - r["a"]) / FPS for r in shots]
    print(f"[build_story] wrote {OUT}: {len(shots)} shots, avg {sum(dur) / len(dur):.2f}s, min {min(dur):.2f}s, max {max(dur):.2f}s")
    for r in shots:
        if r["b"] <= r["a"]:
            raise SystemExit(f"shot {r['id']} has non-positive length")


CAST_TS = '''export const AMPON_CAST: Record<"carlo" | "tito" | "paolo" | "nena" | "remy" | "relative1" | "relative2", CharacterAppearance> = {
  carlo: {
    id: "carlo",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.5,
    outfit: "casual_tshirt",
    outfitColor: "#1d1f25",
    outfitSecondary: "#2b3442",
    outfitAccent: "#1d1f25",
    hair: "bowl_cut",
    hairColor: "#17181d",
    heightMeters: 1.72,
  },
  tito: {
    id: "tito",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.55,
    thickBrows: true,
    outfit: "long_sleeve_casual",
    outfitColor: "#efe3c6",
    outfitSecondary: "#3a3a40",
    hair: "short_crop_thick",
    hairColor: "#2a2a30",
    facialHair: "mustache_chevron",
    facialHairColor: "#2a2a30",
    heightMeters: 1.76,
  },
  paolo: {
    id: "paolo",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.5,
    outfit: "collared_shirt",
    outfitColor: "#e8547a",
    outfitSecondary: "#24324a",
    hair: "short_crop_thick",
    hairColor: "#141519",
    eyewear: "forehead_sunglasses",
    sunglassTint: "#1b2633",
    heightMeters: 1.78,
  },
  nena: {
    id: "nena",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.45,
    outfit: "dress_apron",
    outfitColor: "#24242a",
    outfitSecondary: "#4a4a52",
    hair: "bun",
    hairColor: "#2d211b",
    heightMeters: 1.64,
  },
  remy: {
    id: "remy",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.55,
    outfit: "daster_blouse",
    outfitColor: "#e0a03a",
    outfitSecondary: "#b86f1c",
    outfitAccent: "#fff1cf",
    hair: "short_bob_grey",
    hairColor: "#8c7a6e",
    heightMeters: 1.6,
  },
  relative1: {
    id: "relative1",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outfit: "dress_apron",
    outfitColor: "#3a3340",
    outfitSecondary: "#5a5260",
    hair: "short_bob_mama",
    hairColor: "#3b2a22",
    heightMeters: 1.62,
  },
  relative2: {
    id: "relative2",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outfit: "sando_tank",
    outfitColor: "#d9d6cf",
    outfitSecondary: "#2f3440",
    hair: "short_crop_thick",
    hairColor: "#24252b",
    heightMeters: 1.7,
  },
};
'''

if __name__ == "__main__":
    main()
