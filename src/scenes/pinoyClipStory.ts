// Complete 2:05 (126.0 s, 3,780 frames @ 30fps, 66 shots, ~1.91 s/shot) Tagalog Pinoy Clip story schedule.
// Implements the 33-beat viral Filipino family drama formula from report.html:
//   - 6 Filipino 3D PBR sets (sala, window, kitchen, desk, stairs_router, street)
//   - 5 armless 2D cutout characters with floating props & subtle 8 fps outline boil
//   - 4 live code-animated 3D screens (dashboard, Mga Bayarin PAID, phone buffering, Mama's live SMS)
//   - Micro-flash shock cuts (0.1–0.3 s), escalation jump-cuts, shake/wipe/zoom/flash transitions
//   - 33 Pinoy drama SFX cues (pops, dings, clicks, rare dramatic whooshes, router LEDs, phone buzz, typing)
import { CharacterAppearance, DialogueBeat, WordTiming } from "../characters/types";
import { CaptionBeat } from "../overlays/OverlayLayer";
import { DirectorShot } from "./cameraDirector";

export const FPS = 30;
export const WIDTH = 720;
export const HEIGHT = 1280;
export const DURATION_S = 126;
export const TOTAL_FRAMES = FPS * DURATION_S; // 3,780 frames (2:06 max / 2:05.9 active)

export const PINOY_CAST: Record<
  "protagonist" | "tatay" | "kuya" | "aling_susan" | "mama",
  CharacterAppearance
> = {
  protagonist: {
    id: "protagonist",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.5,
    outfit: "long_sleeve_casual",
    outfitColor: "#244d82",
    outfitSecondary: "#1c2433",
    hair: "bowl_cut",
    hairColor: "#1b1d24",
    heightMeters: 1.72,
  },
  tatay: {
    id: "tatay",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.55,
    thickBrows: true,
    outfit: "sando_tank",
    outfitColor: "#f7f5f0",
    outfitSecondary: "#333947",
    hair: "short_crop_thick",
    hairColor: "#1a1b20",
    heightMeters: 1.78,
  },
  kuya: {
    id: "kuya",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.5,
    outfit: "casual_tshirt",
    outfitColor: "#e86e24",
    outfitSecondary: "#2c3445",
    outfitAccent: "#ffd26e",
    hair: "short_crop_thick",
    hairColor: "#1d1e24",
    heightMeters: 1.76,
  },
  aling_susan: {
    id: "aling_susan",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.55,
    outfit: "daster_blouse",
    outfitColor: "#de6c94",
    outfitSecondary: "#b03d68",
    outfitAccent: "#ffd1e0",
    hair: "short_bob_grey",
    hairColor: "#a6acb8",
    heightMeters: 1.66,
  },
  mama: {
    id: "mama",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.45,
    outfit: "dress_apron",
    outfitColor: "#8f6eb8",
    outfitSecondary: "#e8dac0",
    hair: "short_bob_mama",
    hairColor: "#5c3d2e",
    heightMeters: 1.66,
  },
};

// Exact 66-shot schedule calibrated to report.html (avg 1.91s/shot, 5 micro-flashes, 4 climax holds, 6 scenes)
export const PINOY_SHOTS: DirectorShot[] = [
  // 0:00.0 - 0:05.4 · HOOK (Protagonist direct to camera: "palamunin")
  { id: 1, a: 0, b: 24, scene: "sala", angleType: "wide_establish", posFrom: [0.32, 1.38, 3.65], posTo: [0.22, 1.38, 3.32], lookFrom: [0.28, 1.18, 0.2], lookTo: [0.28, 1.2, 0.2], fov: 40, bokehStrength: 8.5, focusPoint: [0.28, 1.2, 0.45], label: "hook_sala_wide" },
  { id: 2, a: 24, b: 113, scene: "sala", angleType: "closeup_reaction", posFrom: [0.28, 1.4, 2.18], posTo: [0.28, 1.42, 1.95], lookFrom: [0.28, 1.38, 0.45], lookTo: [0.28, 1.38, 0.45], fov: 35, bokehStrength: 13.5, focusPoint: [0.28, 1.38, 0.45], label: "hook_protagonist_blank" },
  { id: 3, a: 113, b: 163, scene: "sala", angleType: "push_in_escalation", transition: "jump_cut", posFrom: [0.28, 1.44, 1.72], posTo: [0.28, 1.45, 1.46], lookFrom: [0.28, 1.42, 0.45], lookTo: [0.28, 1.42, 0.45], fov: 33, bokehStrength: 14.5, focusPoint: [0.28, 1.42, 0.45], label: "hook_palamunin_frown" },

  // 0:05.4 - 0:18.5 · SET THE SCENE (8 PM sala, Tatay under AC with remote, Kuya sprawled on sofa)
  { id: 4, a: 163, b: 229, scene: "sala", angleType: "wide_establish", cutSfx: "pop", posFrom: [-2.15, 1.56, 3.1], posTo: [-1.42, 1.54, 2.75], lookFrom: [-0.72, 1.45, -1.55], lookTo: [-0.55, 1.42, -1.55], fov: 42, bokehStrength: 7.0, focusPoint: [-0.8, 1.4, -1.4], label: "sala_8pm_clock_cert" },
  { id: 5, a: 229, b: 248, scene: "sala", angleType: "medium_action", cutSfx: "pop", posFrom: [1.18, 1.52, 2.35], posTo: [1.22, 1.52, 2.08], lookFrom: [1.32, 1.32, -1.18], lookTo: [1.32, 1.35, -1.18], fov: 40, bokehStrength: 9.0, focusPoint: [1.32, 1.3, -1.1], label: "tatay_under_ac_wide" },
  { id: 6, a: 248, b: 283, scene: "sala", angleType: "medium_action", posFrom: [1.22, 1.32, 1.12], posTo: [1.24, 1.33, 0.88], lookFrom: [1.32, 1.24, -1.05], lookTo: [1.32, 1.24, -1.05], fov: 37, bokehStrength: 12.0, focusPoint: [1.32, 1.22, -1.05], label: "tatay_sando_remote" },
  { id: 7, a: 283, b: 334, scene: "sala", angleType: "push_in_escalation", posFrom: [1.32, 1.52, 1.28], posTo: [1.34, 1.58, 0.92], lookFrom: [1.36, 1.65, -1.25], lookTo: [1.36, 1.72, -1.25], fov: 39, bokehStrength: 11.0, focusPoint: [1.35, 1.45, -1.1], label: "tatay_chair_aircon" },
  { id: 8, a: 334, b: 373, scene: "sala", angleType: "closeup_reaction", cutSfx: "pop", posFrom: [1.28, 1.42, 0.56], posTo: [1.3, 1.43, 0.34], lookFrom: [1.35, 1.38, -1.05], lookTo: [1.35, 1.38, -1.05], fov: 34, bokehStrength: 14.0, focusPoint: [1.35, 1.38, -1.05], label: "tatay_frowning_cu" },
  { id: 9, a: 373, b: 376, scene: "sala", angleType: "micro_flash", posFrom: [1.3, 1.43, 0.16], posTo: [1.3, 1.43, 0.12], lookFrom: [1.35, 1.4, -1.05], lookTo: [1.35, 1.4, -1.05], fov: 31, dutchDeg: 4.0, bokehStrength: 15.0, focusPoint: [1.35, 1.4, -1.05], label: "tatay_micro_flash" },
  { id: 10, a: 376, b: 402, scene: "sala", angleType: "prop_insert", cutSfx: "click", posFrom: [1.18, 1.15, 0.52], posTo: [1.18, 1.14, 0.34], lookFrom: [1.18, 1.12, -0.35], lookTo: [1.18, 1.12, -0.35], fov: 32, bokehStrength: 14.0, focusPoint: [1.18, 1.12, -0.35], label: "remote_prop_cu" },
  { id: 11, a: 402, b: 425, scene: "sala", angleType: "two_shot", posFrom: [0.85, 1.38, 1.48], posTo: [0.42, 1.36, 1.85], lookFrom: [0.35, 1.2, -1.15], lookTo: [-0.35, 1.15, -1.2], fov: 39, bokehStrength: 11.0, focusPoint: [0.2, 1.2, -1.15], label: "tatay_to_kuya_pull" },
  { id: 12, a: 425, b: 507, scene: "sala", angleType: "medium_action", posFrom: [-1.18, 1.34, 1.65], posTo: [-1.18, 1.32, 1.32], lookFrom: [-1.22, 1.18, -1.25], lookTo: [-1.22, 1.22, -1.25], fov: 38, bokehStrength: 11.0, focusPoint: [-1.22, 1.1, -1.15], label: "kuya_sofa_chicharon" },
  { id: 13, a: 507, b: 555, scene: "sala", angleType: "push_in_escalation", cutSfx: "whoosh", posFrom: [-1.18, 1.3, 1.28], posTo: [-1.18, 1.28, 1.1], lookFrom: [-1.22, 1.15, -1.15], lookTo: [-1.22, 1.15, -1.15], fov: 36, fovTo: 33, bokehStrength: 12.0, focusPoint: [-1.22, 1.1, -1.15], label: "kuya_sprawled_zoom" },

  // 0:18.5 - 0:40.0 · DOUBLE STANDARD & FORESHADOWING
  { id: 14, a: 555, b: 639, scene: "sala", angleType: "two_shot", posFrom: [1.55, 1.42, 2.38], posTo: [0.52, 1.4, 2.32], lookFrom: [0.78, 1.25, -0.45], lookTo: [0.48, 1.26, -0.35], fov: 39, bokehStrength: 10.5, focusPoint: [0.75, 1.25, -0.4], label: "dad_points_to_kuya" },
  { id: 15, a: 639, b: 705, scene: "sala", angleType: "prop_insert", cutSfx: "ding", posFrom: [-1.18, 2.08, -0.68], posTo: [-1.18, 1.72, -0.38], lookFrom: [-1.18, 2.08, -2.2], lookTo: [-1.2, 1.32, -1.45], fov: 34, bokehStrength: 9.0, focusPoint: [-1.18, 1.95, -2.18], label: "engineer_cert_to_kuya" },
  { id: 16, a: 705, b: 782, scene: "sala", angleType: "wide_establish", posFrom: [0.12, 1.45, 3.68], posTo: [0.06, 1.42, 3.25], lookFrom: [0.02, 1.18, -0.6], lookTo: [0.05, 1.2, -0.5], fov: 42, bokehStrength: 8.5, focusPoint: [0.25, 1.2, 0.3], label: "three_person_comparison" },
  { id: 17, a: 782, b: 829, scene: "desk", angleType: "screen_insert", cutSfx: "ding", posFrom: [0.06, 1.28, 1.85], posTo: [0.0, 1.26, 1.56], lookFrom: [0.0, 1.24, -0.76], lookTo: [0.0, 1.24, -0.76], fov: 40, bokehStrength: 4.5, focusPoint: [0.0, 1.24, -0.74], label: "computer_dashboard_foreshadow" },
  { id: 18, a: 829, b: 870, scene: "sala", angleType: "closeup_reaction", posFrom: [0.28, 1.42, 2.05], posTo: [0.28, 1.42, 1.85], lookFrom: [0.28, 1.38, 0.45], lookTo: [0.28, 1.38, 0.45], fov: 35, bokehStrength: 13.5, focusPoint: [0.28, 1.38, 0.45], label: "protagonist_reply_cu" },
  { id: 19, a: 870, b: 925, scene: "sala", angleType: "push_in_escalation", transition: "jump_cut", cutSfx: "pop", posFrom: [0.28, 1.44, 1.66], posTo: [0.28, 1.44, 1.42], lookFrom: [0.28, 1.4, 0.45], lookTo: [0.28, 1.4, 0.45], fov: 33, bokehStrength: 14.5, focusPoint: [0.28, 1.4, 0.45], label: "sanay_na_ako_cu" },
  { id: 20, a: 925, b: 991, scene: "sala", angleType: "medium_action", posFrom: [-1.15, 1.32, 1.18], posTo: [-1.24, 1.3, 1.02], lookFrom: [-1.22, 1.18, -1.15], lookTo: [-1.22, 1.18, -1.15], fov: 35, fovTo: 33, bokehStrength: 12.5, focusPoint: [-1.22, 1.14, -1.15], label: "kuya_asks_load_money" },
  { id: 21, a: 991, b: 1087, scene: "sala", angleType: "wide_establish", cutSfx: "pop", posFrom: [0.1, 1.42, 3.15], posTo: [-0.22, 1.38, 2.75], lookFrom: [0.05, 1.12, -1.05], lookTo: [-0.35, 1.12, -1.12], fov: 41, bokehStrength: 8.5, focusPoint: [0.0, 1.15, -1.05], label: "green_cash_flies_to_kuya" },
  { id: 22, a: 1087, b: 1140, scene: "sala", angleType: "closeup_reaction", posFrom: [0.3, 1.42, 1.98], posTo: [0.28, 1.42, 1.78], lookFrom: [0.28, 1.38, 0.45], lookTo: [0.28, 1.38, 0.45], fov: 35, bokehStrength: 13.5, focusPoint: [0.28, 1.38, 0.45], label: "three_years_protagonist" },
  { id: 23, a: 1140, b: 1201, scene: "sala", angleType: "push_in_escalation", transition: "jump_cut", posFrom: [0.28, 1.44, 1.62], posTo: [0.28, 1.44, 1.38], lookFrom: [0.28, 1.42, 0.45], lookTo: [0.28, 1.42, 0.45], fov: 33, bokehStrength: 14.5, focusPoint: [0.28, 1.42, 0.45], label: "never_heard_thank_you" },

  // 0:40.0 - 0:52.9 · MARITES NEIGHBOR AT THE WINDOW (Aling Susan)
  { id: 24, a: 1201, b: 1220, scene: "window", angleType: "peek_window", posFrom: [0.25, 1.56, 2.45], posTo: [0.14, 1.56, 2.22], lookFrom: [0.0, 1.54, -0.25], lookTo: [0.0, 1.54, -0.25], fov: 38, bokehStrength: 10.5, focusPoint: [0.0, 1.55, -0.28], label: "window_susan_appears" },
  { id: 25, a: 1220, b: 1283, scene: "window", angleType: "peek_window", posFrom: [0.08, 1.55, 1.88], posTo: [0.02, 1.55, 1.65], lookFrom: [0.0, 1.56, -0.28], lookTo: [0.0, 1.56, -0.28], fov: 36, handheldAmp: 0.036, bokehStrength: 12.0, focusPoint: [0.0, 1.56, -0.28], label: "aling_susan_handheld" },
  { id: 26, a: 1283, b: 1327, scene: "window", angleType: "closeup_reaction", posFrom: [0.0, 1.58, 1.36], posTo: [0.0, 1.58, 1.18], lookFrom: [0.0, 1.58, -0.28], lookTo: [0.0, 1.58, -0.28], fov: 34, bokehStrength: 13.5, focusPoint: [0.0, 1.58, -0.28], label: "aling_susan_cu" },
  { id: 27, a: 1327, b: 1383, scene: "window", angleType: "push_in_escalation", posFrom: [0.0, 1.59, 1.14], posTo: [0.0, 1.6, 0.94], lookFrom: [0.0, 1.6, -0.28], lookTo: [0.0, 1.6, -0.28], fov: 32, bokehStrength: 14.5, focusPoint: [0.0, 1.6, -0.28], label: "gossip_never_rests" },
  { id: 28, a: 1383, b: 1426, scene: "sala", angleType: "closeup_reaction", posFrom: [0.34, 1.42, 1.92], posTo: [0.28, 1.42, 1.68], lookFrom: [0.28, 1.4, 0.45], lookTo: [0.28, 1.4, 0.45], fov: 35, bokehStrength: 13.5, focusPoint: [0.28, 1.4, 0.45], label: "protagonist_flash_glare" },
  { id: 29, a: 1426, b: 1431, scene: "window", angleType: "micro_flash", posFrom: [1.75, 1.58, 2.55], posTo: [1.85, 1.58, 2.38], lookFrom: [2.15, 1.56, 1.3], lookTo: [2.15, 1.56, 1.3], fov: 36, bokehStrength: 10.0, focusPoint: [2.05, 1.56, 1.3], label: "doorframe_micro_flash" },
  { id: 30, a: 1431, b: 1509, scene: "window", angleType: "closeup_reaction", cutSfx: "whoosh", posFrom: [-0.08, 1.58, 1.24], posTo: [0.0, 1.59, 0.96], lookFrom: [0.0, 1.59, -0.28], lookTo: [0.0, 1.59, -0.28], fov: 33, bokehStrength: 13.5, focusPoint: [0.0, 1.59, -0.28], label: "susan_whispering" },
  { id: 31, a: 1509, b: 1587, scene: "window", angleType: "wide_establish", cutSfx: "pop", posFrom: [0.05, 1.58, 1.35], posTo: [-0.15, 1.62, -0.65], lookFrom: [0.0, 1.55, -2.5], lookTo: [-0.45, 1.48, -6.5], fov: 40, bokehStrength: 8.0, focusPoint: [-0.5, 1.45, -5.8], label: "whisper_reaches_street" },

  // 0:52.9 - 1:05.5 · CONFRONTATION PEAK & MAMA'S SILENCE
  { id: 32, a: 1587, b: 1682, scene: "sala", angleType: "low_dutch", transition: "shake_transition", transitionFrames: 8, posFrom: [1.28, 1.22, 0.78], posTo: [1.32, 1.32, 0.34], lookFrom: [1.35, 1.38, -1.05], lookTo: [1.35, 1.42, -1.05], fov: 35, dutchDeg: 4.5, shakeFrames: [1587, 1630], bokehStrength: 13.0, focusPoint: [1.35, 1.38, -1.05], label: "dad_yelling_teeth_bared" },
  { id: 33, a: 1682, b: 1751, scene: "sala", angleType: "low_dutch", posFrom: [1.32, 1.26, 0.65], posTo: [1.34, 1.34, 0.38], lookFrom: [1.35, 1.42, -1.05], lookTo: [1.35, 1.45, -1.05], fov: 34, dutchDeg: -3.5, bokehStrength: 12.0, focusPoint: [1.35, 1.4, -1.05], label: "dad_dusk_sky_isolation" },
  { id: 34, a: 1751, b: 1824, scene: "kitchen", angleType: "medium_action", cutSfx: "whoosh", posFrom: [0.28, 1.36, 2.38], posTo: [0.14, 1.36, 2.02], lookFrom: [0.0, 1.28, -0.35], lookTo: [0.0, 1.28, -0.35], fov: 38, bokehStrength: 11.5, focusPoint: [0.0, 1.28, -0.35], label: "mama_kitchen_sandok" },
  { id: 35, a: 1824, b: 1864, scene: "kitchen", angleType: "closeup_reaction", posFrom: [0.04, 1.38, 1.44], posTo: [0.0, 1.38, 1.24], lookFrom: [0.0, 1.36, -0.35], lookTo: [0.0, 1.36, -0.35], fov: 34, bokehStrength: 14.0, focusPoint: [0.0, 1.36, -0.35], label: "mama_looking_down" },
  { id: 36, a: 1864, b: 1917, scene: "kitchen", angleType: "push_in_escalation", transition: "jump_cut", posFrom: [0.0, 1.38, 1.15], posTo: [0.0, 1.39, 0.92], lookFrom: [0.0, 1.37, -0.35], lookTo: [0.0, 1.37, -0.35], fov: 32, bokehStrength: 15.0, focusPoint: [0.0, 1.37, -0.35], label: "mama_cant_look_cu" },
  { id: 37, a: 1917, b: 1966, scene: "sala", angleType: "closeup_reaction", posFrom: [1.3, 1.4, 0.64], posTo: [1.33, 1.4, 0.42], lookFrom: [1.35, 1.38, -1.05], lookTo: [1.35, 1.38, -1.05], fov: 34, bokehStrength: 14.0, focusPoint: [1.35, 1.38, -1.05], label: "what_dad_didnt_know" },

  // 1:05.5 - 1:18.9 · THE TWIST REVEAL ('Mga Bayarin' — EVERY BILL MARKED GREEN PAID!)
  { id: 38, a: 1966, b: 2076, scene: "desk", angleType: "long_hold", posFrom: [0.22, 1.32, 2.28], posTo: [0.04, 1.28, 1.92], lookFrom: [0.0, 1.24, -0.76], lookTo: [0.0, 1.24, -0.76], fov: 42, bokehStrength: 5.0, focusPoint: [0.0, 1.24, -0.74], label: "desk_mga_bayarin_wide" },
  { id: 39, a: 2076, b: 2150, scene: "desk", angleType: "screen_insert", posFrom: [0.0, 1.26, 1.88], posTo: [0.0, 1.24, 1.66], lookFrom: [0.0, 1.24, -0.76], lookTo: [0.0, 1.22, -0.76], fov: 40, bokehStrength: 3.0, focusPoint: [0.0, 1.24, -0.74], label: "bills_green_paid_cu" },
  { id: 40, a: 2150, b: 2208, scene: "desk", angleType: "screen_insert", posFrom: [-0.36, 1.24, 1.76], posTo: [-0.14, 1.2, 1.56], lookFrom: [0.05, 1.2, -0.76], lookTo: [0.08, 1.18, -0.76], fov: 40, dutchDeg: -2.0, bokehStrength: 3.5, focusPoint: [0.06, 1.2, -0.74], label: "bills_mama_meds_paid" },
  { id: 41, a: 2208, b: 2287, scene: "sala", angleType: "closeup_reaction", posFrom: [0.28, 1.42, 1.92], posTo: [0.28, 1.42, 1.72], lookFrom: [0.28, 1.38, 0.45], lookTo: [0.28, 1.38, 0.45], fov: 35, bokehStrength: 13.5, focusPoint: [0.28, 1.38, 0.45], label: "never_wanted_utang_na_loob" },
  { id: 42, a: 2287, b: 2366, scene: "sala", angleType: "push_in_escalation", transition: "wipe", transitionFrames: 15, posFrom: [0.28, 1.44, 1.62], posTo: [0.28, 1.44, 1.36], lookFrom: [0.28, 1.4, 0.45], lookTo: [0.28, 1.4, 0.45], fov: 33, bokehStrength: 14.5, focusPoint: [0.28, 1.4, 0.45], label: "own_family_wipe_cu" },

  // 1:18.9 - 1:36.2 · CALM DEPARTURE, ONE BAG & MOCKING
  { id: 43, a: 2366, b: 2453, scene: "sala", angleType: "closeup_reaction", cutSfx: "pop", posFrom: [0.28, 1.44, 1.56], posTo: [0.28, 1.45, 1.3], lookFrom: [0.28, 1.42, 0.45], lookTo: [0.28, 1.42, 0.45], fov: 33, bokehStrength: 14.5, focusPoint: [0.28, 1.42, 0.45], label: "tonight_im_tired_smile" },
  { id: 44, a: 2453, b: 2556, scene: "sala", angleType: "wide_establish", posFrom: [-0.85, 1.44, 3.65], posTo: [0.45, 1.42, 3.45], lookFrom: [0.15, 1.2, -0.35], lookTo: [0.4, 1.2, -0.2], fov: 41, bokehStrength: 8.5, focusPoint: [0.28, 1.2, 0.4], label: "sige_po_tay_aalis_na" },
  { id: 45, a: 2556, b: 2581, scene: "stairs_router", angleType: "medium_action", posFrom: [-2.15, 2.85, 1.45], posTo: [-2.2, 2.85, 1.24], lookFrom: [-2.35, 2.75, -1.05], lookTo: [-2.35, 2.75, -1.05], fov: 38, bokehStrength: 10.5, focusPoint: [-2.35, 2.75, -1.05], label: "top_of_stairs_one_bag" },
  { id: 46, a: 2581, b: 2611, scene: "stairs_router", angleType: "push_in_escalation", transition: "jump_cut", posFrom: [-2.22, 2.86, 0.92], posTo: [-2.25, 2.86, 0.66], lookFrom: [-2.35, 2.78, -1.05], lookTo: [-2.35, 2.78, -1.05], fov: 34, bokehStrength: 12.5, focusPoint: [-2.35, 2.78, -1.05], label: "one_bag_closer" },
  { id: 47, a: 2611, b: 2643, scene: "stairs_router", angleType: "high_angle", posFrom: [-2.45, 3.25, 0.72], posTo: [-1.85, 2.75, 0.95], lookFrom: [-1.15, 1.45, -1.05], lookTo: [-0.65, 1.05, -1.05], fov: 42, bokehStrength: 9.0, focusPoint: [-0.95, 1.35, -1.05], label: "walking_down_stairs" },
  { id: 48, a: 2643, b: 2770, scene: "sala", angleType: "long_hold", cutSfx: "pop", posFrom: [-1.15, 1.34, 1.55], posTo: [-1.22, 1.32, 1.24], lookFrom: [-1.22, 1.18, -1.15], lookTo: [-1.22, 1.18, -1.15], fov: 37, fovTo: 34, bokehStrength: 11.5, focusPoint: [-1.22, 1.16, -1.15], label: "kuya_mocks_bye_palamunin" },
  { id: 49, a: 2770, b: 2885, scene: "window", angleType: "long_hold", cutSfx: "ding", posFrom: [0.05, 1.56, 1.52], posTo: [0.0, 1.58, 1.16], lookFrom: [0.0, 1.58, -0.28], lookTo: [0.0, 1.58, -0.28], fov: 35, bokehStrength: 13.0, focusPoint: [0.0, 1.58, -0.28], label: "aling_susan_texting_barangay" },

  // 1:36.2 - 1:47.6 · PETTY-YET-SATISFYING PAYBACK: UNPLUGGING THE WI-FI ROUTER!
  { id: 50, a: 2885, b: 2929, scene: "stairs_router", angleType: "medium_action", posFrom: [0.95, 1.28, 1.15], posTo: [1.12, 1.22, 0.65], lookFrom: [1.18, 1.1, -1.65], lookTo: [1.22, 1.02, -1.78], fov: 38, bokehStrength: 10.0, focusPoint: [1.18, 1.1, -1.55], label: "walks_to_wall_socket" },
  { id: 51, a: 2929, b: 2977, scene: "stairs_router", angleType: "push_in_escalation", posFrom: [1.16, 1.12, 0.35], posTo: [1.22, 1.04, -0.18], lookFrom: [1.24, 0.92, -1.84], lookTo: [1.25, 0.88, -1.86], fov: 36, bokehStrength: 11.5, focusPoint: [1.25, 0.9, -1.75], label: "stops_at_socket" },
  { id: 52, a: 2977, b: 3028, scene: "stairs_router", angleType: "prop_insert", posFrom: [1.32, 0.72, -0.92], posTo: [1.26, 0.66, -1.16], lookFrom: [1.25, 0.62, -1.86], lookTo: [1.25, 0.62, -1.86], fov: 33, bokehStrength: 7.5, focusPoint: [1.25, 0.6, -1.82], label: "unplug_router_cu" },
  { id: 53, a: 3028, b: 3089, scene: "stairs_router", angleType: "prop_insert", posFrom: [1.25, 1.06, -0.96], posTo: [1.25, 1.03, -1.18], lookFrom: [1.25, 0.99, -1.76], lookTo: [1.25, 0.99, -1.76], fov: 31, bokehStrength: 7.0, focusPoint: [1.25, 0.99, -1.72], label: "router_leds_die_1by1" },
  { id: 54, a: 3089, b: 3146, scene: "sala", angleType: "wide_establish", cutSfx: "ding", posFrom: [-0.45, 1.38, 2.75], posTo: [-0.82, 1.36, 2.28], lookFrom: [-1.15, 1.24, -1.15], lookTo: [-1.18, 1.3, -1.15], fov: 40, shakeFrames: [3092], bokehStrength: 9.5, focusPoint: [-1.18, 1.25, -1.15], label: "kuya_jumps_up_yelling" },
  { id: 55, a: 3146, b: 3177, scene: "sala", angleType: "closeup_reaction", cutSfx: "click", posFrom: [-1.12, 1.44, 0.86], posTo: [-1.16, 1.44, 0.56], lookFrom: [-1.2, 1.4, -1.12], lookTo: [-1.2, 1.4, -1.12], fov: 34, bokehStrength: 13.5, focusPoint: [-1.2, 1.4, -1.12], label: "kuya_holding_phone" },
  { id: 56, a: 3177, b: 3229, scene: "street", angleType: "screen_insert", posFrom: [0.0, 1.38, 2.55], posTo: [0.0, 1.38, 2.28], lookFrom: [0.0, 1.38, 1.35], lookTo: [0.0, 1.38, 1.35], fov: 34, bokehStrength: 8.0, focusPoint: [0.0, 1.38, 1.36], label: "phone_buffering_spinner" },

  // 1:47.6 - 2:06.0 · NIGHT STREET CORNER, MAMA'S SMS CLIFFHANGER & FOLLOW FOR PART 2
  { id: 57, a: 3229, b: 3276, scene: "stairs_router", angleType: "medium_action", posFrom: [2.15, 1.38, 0.55], posTo: [2.35, 1.42, 1.05], lookFrom: [2.42, 1.22, -1.45], lookTo: [2.48, 1.24, -1.55], fov: 39, bokehStrength: 10.0, focusPoint: [2.42, 1.22, -1.4], label: "walks_out_never_looks_back" },
  { id: 58, a: 3276, b: 3311, scene: "street", angleType: "wide_establish", posFrom: [-0.25, 1.46, 3.68], posTo: [-0.14, 1.44, 3.25], lookFrom: [0.0, 1.28, -0.45], lookTo: [0.0, 1.28, -0.45], fov: 41, bokehStrength: 9.0, focusPoint: [0.0, 1.25, -0.2], label: "night_street_corner" },
  { id: 59, a: 3311, b: 3357, scene: "street", angleType: "closeup_reaction", posFrom: [0.02, 1.46, 1.56], posTo: [0.0, 1.46, 1.24], lookFrom: [0.0, 1.42, -0.2], lookTo: [0.0, 1.42, -0.2], fov: 35, shakeFrames: [3320], bokehStrength: 13.5, focusPoint: [0.0, 1.42, -0.2], label: "phone_buzzes_lights_up" },
  { id: 60, a: 3357, b: 3450, scene: "street", angleType: "screen_insert", cutSfx: "whoosh", posFrom: [0.0, 1.42, 2.52], posTo: [0.0, 1.4, 2.26], lookFrom: [0.0, 1.4, 1.35], lookTo: [0.0, 1.38, 1.35], fov: 34, bokehStrength: 9.0, focusPoint: [0.0, 1.38, 1.36], label: "mama_sms_typing_out" },
  { id: 61, a: 3450, b: 3543, scene: "street", angleType: "screen_insert", posFrom: [0.0, 1.4, 2.24], posTo: [0.0, 1.42, 1.96], lookFrom: [0.0, 1.4, 1.35], lookTo: [0.0, 1.42, 1.35], fov: 32, bokehStrength: 9.5, focusPoint: [0.0, 1.42, 1.36], label: "mama_secret_about_tatay" },
  { id: 62, a: 3543, b: 3549, scene: "street", angleType: "micro_flash", transition: "zoom_transition", transitionFrames: 5, posFrom: [0.0, 1.42, 1.88], posTo: [0.0, 1.42, 1.72], lookFrom: [0.0, 1.42, 1.35], lookTo: [0.0, 1.42, 1.35], fov: 28, bokehStrength: 10.0, focusPoint: [0.0, 1.42, 1.36], label: "huge_text_impact_flash" },
  { id: 63, a: 3549, b: 3558, scene: "street", angleType: "micro_flash", posFrom: [0.0, 1.48, 1.18], posTo: [0.0, 1.48, 1.04], lookFrom: [0.0, 1.44, -0.2], lookTo: [0.0, 1.44, -0.2], fov: 33, bokehStrength: 14.5, focusPoint: [0.0, 1.44, -0.2], label: "protagonist_wide_shock" },
  { id: 64, a: 3558, b: 3707, scene: "street", angleType: "long_hold", posFrom: [0.0, 1.36, 2.34], posTo: [0.0, 1.34, 2.02], lookFrom: [0.0, 1.34, 1.35], lookTo: [0.0, 1.32, 1.35], fov: 33, bokehStrength: 10.0, focusPoint: [0.0, 1.34, 1.36], label: "chat_three_dots_cliffhanger" },
  { id: 65, a: 3707, b: 3711, scene: "street", angleType: "micro_flash", transition: "flash_cut", transitionFrames: 3, cutSfx: "ding", posFrom: [0.0, 1.36, 2.1], posTo: [0.0, 1.36, 2.04], lookFrom: [0.0, 1.36, 1.35], lookTo: [0.0, 1.36, 1.35], fov: 34, bokehStrength: 10.0, focusPoint: [0.0, 1.36, 1.36], label: "text_bubble_whip_away" },
  { id: 66, a: 3711, b: 3780, scene: "street", angleType: "medium_action", posFrom: [0.0, 1.36, 2.28], posTo: [0.0, 1.36, 1.98], lookFrom: [0.0, 1.24, -0.2], lookTo: [0.0, 1.26, -0.2], fov: 36, bokehStrength: 12.0, focusPoint: [0.0, 1.26, -0.2], label: "follow_for_part_2_sign" },
];

// Standard export aliases for export_timeline.mjs compatibility
export const SHOTS = PINOY_SHOTS;
export const FLASH_FRAMES = [3543, 3707];

// 33 Pinoy Drama SFX Events directly mapped to report.html sound timings & actions
export const SFX_EVENTS: Record<string, number> = {
  POP_SCENE_8PM: 165,
  POP_CLOCK_BEAT: 180,
  POP_TATAY_SEAT: 195,
  POP_CHAIR_BEAT: 210,
  POP_AIRCON_ON: 225,
  POP_TATAY_FROWN: 333,
  CLICK_TV_REMOTE: 369,
  WHOOSH_KUYA_ZOOM: 495,
  CRUNCH_CHICHARON_1: 522,
  CRUNCH_CHICHARON_2: 537,
  DING_LOOK_AT_KUYA: 588,
  DING_CERT_GLINT: 642,
  DING_COMPARE_BEAT: 717,
  DING_DASHBOARD_REVEAL: 786,
  POP_SANAY_NA_AKO: 876,
  POP_CASH_FLY: 1029,
  DING_CASH_LAND: 1065,
  WHOOSH_SUSAN_WHISPER: 1485,
  POP_STREET_WHISPER: 1533,
  IMPACT_TATAY_SHOUT: 1587,
  WHOOSH_MAMA_KITCHEN: 1755,
  PAID_STAMP_KURYENTE: 2010,
  PAID_STAMP_TUITION: 2088,
  PAID_STAMP_GAMOT: 2160,
  POP_TONIGHT_TIRED: 2418,
  POP_BYE_PALAMUNIN: 2649,
  DING_SUSAN_TEXT: 2784,
  UNPLUG_CLICK: 2986,
  ROUTER_LED_DIE_1: 3032,
  ROUTER_LED_DIE_2: 3045,
  ROUTER_LED_DIE_3: 3058,
  ROUTER_LED_DIE_4: 3072,
  DING_KUYA_SHOCK: 3090,
  CLICK_PHONE_CHECK: 3150,
  BUFFER_PING: 3171,
  PHONE_BUZZ_STREET: 3320,
  WHOOSH_MAMA_SMS: 3414,
  TYPING_POP_1: 3579,
  TYPING_POP_2: 3618,
  POP_TYPING_SUSPENSE: 3660,
  TYPING_POP_3: 3690,
  WHIP_AWAY_SWOOSH: 3705,
  CTA_PART2_DING: 3714,
};

export const PINOY_DIALOGUE_BEATS: Record<string, DialogueBeat[]> = {
  protagonist: [
    { frame: 24, headTiltDeg: -4, torsoLeanDeg: 0, expression: "dot_blank" },
    { frame: 113, headTiltDeg: 6, torsoLeanDeg: 2, expression: "dot_frown" },
    { frame: 829, headTiltDeg: -5, torsoLeanDeg: 1, expression: "dot_blank" },
    { frame: 1087, headTiltDeg: 9, torsoLeanDeg: -3, expression: "dot_frown" },
    { frame: 2366, headTiltDeg: -8, torsoLeanDeg: 2, expression: "dot_frown" },
    { frame: 2405, headTiltDeg: 4, torsoLeanDeg: -1, expression: "eyes_closed_relief" },
    { frame: 3549, headTiltDeg: -6, torsoLeanDeg: -4, expression: "wide_shock" },
    { frame: 3711, headTiltDeg: 5, torsoLeanDeg: 0, expression: "warm_smile" },
  ],
  tatay: [
    { frame: 248, headTiltDeg: -4, torsoLeanDeg: 2, expression: "dot_frown" },
    { frame: 555, headTiltDeg: 11, torsoLeanDeg: 5, expression: "angry_furrow" },
    { frame: 1587, headTiltDeg: -12, torsoLeanDeg: 8, expression: "yell_teeth_bared" },
    { frame: 1682, headTiltDeg: 8, torsoLeanDeg: 6, expression: "yell_teeth_bared" },
  ],
  kuya: [
    { frame: 425, headTiltDeg: 6, torsoLeanDeg: 0, expression: "smug_grin" },
    { frame: 925, headTiltDeg: -10, torsoLeanDeg: 2, expression: "smug_grin" },
    { frame: 2643, headTiltDeg: 12, torsoLeanDeg: -3, expression: "mock_laugh" },
    { frame: 3089, headTiltDeg: -14, torsoLeanDeg: 4, expression: "wide_shock" },
  ],
  aling_susan: [
    { frame: 1201, headTiltDeg: 8, torsoLeanDeg: 3, expression: "gossip_whisper" },
    { frame: 1431, headTiltDeg: -11, torsoLeanDeg: 5, expression: "gossip_whisper" },
    { frame: 2770, headTiltDeg: 10, torsoLeanDeg: -3, expression: "mock_laugh" },
  ],
  mama: [
    { frame: 1751, headTiltDeg: -6, torsoLeanDeg: 2, expression: "downcast_sad" },
    { frame: 1864, headTiltDeg: -10, torsoLeanDeg: 3, expression: "downcast_sad" },
  ],
};

// Authentic Tagalog / Taglish first-person viral family drama script (33 narrative beats -> line-by-line captions!)
const PINOY_SCRIPT_LINES: Array<{ s: number; e: number; speaker: string; text: string }> = [
  { s: 0.1, e: 2.3, speaker: "narrator", text: "Pinalayas ako ng tatay ko kagabi." },
  { s: 2.3, e: 3.8, speaker: "narrator", text: "Wala raw akong silbi sa bahay..." },
  { s: 3.8, e: 5.4, speaker: "narrator", text: "Palamunin lang daw ako." },
  { s: 5.4, e: 7.6, speaker: "narrator", text: "Alas-otso ng gabi, buong pamilya nasa sala." },
  { s: 7.6, e: 11.1, speaker: "narrator", text: "Si Tatay nasa paborito niyang upuan, sa tapat ng aircon." },
  { s: 11.1, e: 13.4, speaker: "narrator", text: "Hawak-hawak ang remote, parang hari ng bahay." },
  { s: 13.4, e: 16.9, speaker: "narrator", text: "Sa tabi niya si Kuya, nakahiga habang kumakain ng chicharon." },
  { s: 16.9, e: 18.5, speaker: "narrator", text: "Komportableng-komportable." },
  { s: 18.5, e: 21.3, speaker: "tatay", text: "“Tingnan mo nga ’yang Kuya mo!”" },
  { s: 21.3, e: 23.5, speaker: "narrator", text: "Engineer si Kuya, may maipagmamalaki raw." },
  { s: 23.5, e: 26.1, speaker: "tatay", text: "“Eh ikaw? Maghapong nakaharap sa kompyuter!”" },
  { s: 26.1, e: 27.6, speaker: "narrator", text: "Akala niya naglalaro lang ako." },
  { s: 27.6, e: 30.8, speaker: "narrator", text: "Hindi na ako sumagot. Sanay na ako." },
  { s: 30.8, e: 33.0, speaker: "kuya", text: "“Tay, pahingi nga ng pang-load.”" },
  { s: 33.0, e: 36.2, speaker: "narrator", text: "Isang sabi lang ni Kuya, abot agad ang pera." },
  { s: 36.2, e: 40.0, speaker: "narrator", text: "Ako? Tatlong taon na... kahit isang ‘salamat’, wala." },
  { s: 40.0, e: 44.2, speaker: "narrator", text: "Sumilip pa si Aling Susan sa bintana, ang kapitbahay namin." },
  { s: 44.2, e: 46.1, speaker: "narrator", text: "Walang day-off ang tsismis sa barangay." },
  { s: 46.1, e: 50.3, speaker: "aling_susan", text: "“Ay, siya pala ’yung anak na laging naka-kompyuter...”" },
  { s: 50.3, e: 52.9, speaker: "narrator", text: "Bulong daw, pero dinig hanggang kabilang kanto." },
  { s: 52.9, e: 56.1, speaker: "tatay", text: "“Wala kang kwenta rito! Umalis ka!”" },
  { s: 56.1, e: 58.4, speaker: "tatay", text: "“Pasalamat ka may bubong ka pang tinutuluyan!”" },
  { s: 58.4, e: 60.8, speaker: "narrator", text: "Nakita ko si Mama, nakatayo lang sa kusina." },
  { s: 60.8, e: 63.9, speaker: "narrator", text: "Hawak ang sandok... hindi makatingin sa akin." },
  { s: 63.9, e: 65.5, speaker: "narrator", text: "Pero ang hindi alam ni Tatay..." },
  { s: 65.5, e: 69.2, speaker: "narrator", text: "Sa kompyuter na ’yon binabayaran lahat ng bayarin sa bahay." },
  { s: 69.2, e: 71.7, speaker: "narrator", text: "Kuryente ng aircon niya, tuition ni Bunso..." },
  { s: 71.7, e: 73.6, speaker: "narrator", text: "At ang gamot sa highblood ni Mama." },
  { s: 73.6, e: 78.9, speaker: "narrator", text: "Hindi ko sinabi kahit kailan. Ayokong maramdaman ng sarili kong pamilya na may utang na loob sila." },
  { s: 78.9, e: 81.8, speaker: "narrator", text: "Pero ngayong gabi... pagod na ako." },
  { s: 81.8, e: 85.2, speaker: "narrator", text: "“Sige po, Tay. Aalis na ako.”" },
  { s: 85.2, e: 88.1, speaker: "narrator", text: "Isang bag lang ang dala ko habang pababa ng hagdan." },
  { s: 88.1, e: 92.3, speaker: "kuya", text: "“Bye, palamunin! Ingat sa labas!”" },
  { s: 92.3, e: 96.2, speaker: "narrator", text: "Si Aling Susan, tina-type na agad sa buong barangay." },
  { s: 96.2, e: 99.2, speaker: "narrator", text: "Huminto muna ako sa may saksakan sa tabi ng pinto." },
  { s: 99.2, e: 103.0, speaker: "narrator", text: "Hinugot ko ang router. Isa-isang namatay ang mga ilaw." },
  { s: 103.0, e: 104.9, speaker: "kuya", text: "“Hoy! Anong nangyari sa Wi-Fi?!”" },
  { s: 104.9, e: 107.6, speaker: "narrator", text: "Biglang nag-buffering ang cellphone ni Kuya." },
  { s: 107.6, e: 110.4, speaker: "narrator", text: "Hindi na ako lumingon. Pagdating ko sa kanto..." },
  { s: 110.4, e: 115.0, speaker: "narrator", text: "Biglang nag-vibrate ang cellphone ko. Text galing kay Mama." },
  { s: 115.0, e: 118.6, speaker: "mama", text: "“Anak, huwag kang lalayo. May hindi ka pa alam tungkol sa tatay mo.”" },
  { s: 118.6, e: 123.6, speaker: "narrator", text: "Napatigil ako... at biglang nag-type ulit si Mama." },
  { s: 123.6, e: 126.0, speaker: "narrator", text: "Follow for Part 2!" },
];

export const PINOY_CAPTION_LINES: CaptionBeat[] = PINOY_SCRIPT_LINES.map((ln) => ({
  text: ln.text,
  s: ln.s,
  e: ln.e,
  accent: ln.speaker !== "narrator",
}));

export const PINOY_WORDS: WordTiming[] = (() => {
  const out: WordTiming[] = [];
  for (const line of PINOY_SCRIPT_LINES) {
    const words = line.text.split(/\s+/).filter(Boolean);
    const span = Math.max(0.4, line.e - line.s - 0.04);
    const step = span / words.length;
    for (let i = 0; i < words.length; i++) {
      out.push({
        w: words[i],
        s: Number((line.s + i * step).toFixed(3)),
        e: Number((line.s + (i + 1) * step - 0.015).toFixed(3)),
        speaker: line.speaker,
        stress: /[!?.]$/.test(words[i]) || words[i].length >= 8,
      });
    }
  }
  return out;
})();
