// "Puto ni Nanay" — Tagalog Pinoy Clip (user transcript, verbatim) narrated by ElevenLabs "Gendesu - Story Narrator".
// 3:10.5 (190.5 s, 5,715 frames @ 30 fps CFR, 720x1280), 102 shots (~1.87 s avg cut).
// Sets: street_dawn (kanal), kitchen_dawn / kitchen_memory, sala / sala_night (TV), karinderya_night,
//       stall_day (terminal + "Puto ni Nanay Pining" pwesto + queue), office_day / office_night (plant office + wall bilao).
// NOTE: this module must stay DOM/three-free (only `import type`) so export_timeline.mjs can evaluate it in Node.
import type { CharacterAppearance, ExpressionName, HeldPropKind, P2, PoseName } from "../characters/types";
import type { DirectorShot, CutSfxKind, ShotAngleType, TransitionType, V3 } from "./cameraDirector";
import { PUTO_CAPTIONS, PUTO_WORDS } from "./putoWords";

export { PUTO_CAPTIONS, PUTO_WORDS };

export const FPS = 30;
export const WIDTH = 720;
export const HEIGHT = 1280;
export const DURATION_S = 190.5;
export const TOTAL_FRAMES = 5715;

export type PutoCastId =
  | "nilo"
  | "kuya"
  | "liza"
  | "nanay"
  | "driver1"
  | "driver2"
  | "pasahero1"
  | "pasahero2"
  | "pasahero3"
  | "tita";

const base = { armMode: "armless_floating" as const, outlineBoilFps: 8, outlineBoilAmp: 1.5 };

export const PUTO_CAST: Record<PutoCastId, CharacterAppearance> = {
  nilo: { ...base, id: "nilo", outfit: "long_sleeve_casual", outfitColor: "#2f6b4f", outfitSecondary: "#1c2433", hair: "bowl_cut", hairColor: "#1b1d24", heightMeters: 1.7 },
  kuya: { ...base, id: "kuya", thickBrows: true, outfit: "sando_tank", outfitColor: "#d8d4cc", outfitSecondary: "#30384a", hair: "short_crop_thick", hairColor: "#1a1b20", facialHair: "mustache_chevron", facialHairColor: "#1a1b20", heightMeters: 1.78 },
  liza: { ...base, id: "liza", outfit: "daster_blouse", outfitColor: "#c9406e", outfitSecondary: "#8e2450", outfitAccent: "#ffc2d6", hair: "short_bob_mama", hairColor: "#2a1c18", heightMeters: 1.64 },
  nanay: { ...base, id: "nanay", outfit: "dress_apron", outfitColor: "#7d6aa8", outfitSecondary: "#efe3c8", hair: "short_bob_grey", hairColor: "#b8bcc6", heightMeters: 1.6 },
  driver1: { ...base, id: "driver1", outfit: "sando_tank", outfitColor: "#3b6fb6", outfitSecondary: "#2b2f38", hair: "short_crop_thick", hairColor: "#22232a", heightMeters: 1.74 },
  driver2: { ...base, id: "driver2", outfit: "casual_tshirt", outfitColor: "#e0a22c", outfitSecondary: "#2c3445", outfitAccent: "#fff1c4", hair: "dome_short", hairColor: "#26262c", heightMeters: 1.72 },
  pasahero1: { ...base, id: "pasahero1", outfit: "casual_tshirt", outfitColor: "#5aa36e", outfitSecondary: "#2c3445", outfitAccent: "#d9f5df", hair: "bowl_cut", hairColor: "#2a2420", heightMeters: 1.68 },
  pasahero2: { ...base, id: "pasahero2", outfit: "daster_blouse", outfitColor: "#4f8fd6", outfitSecondary: "#2d5f9c", outfitAccent: "#dbeaff", hair: "short_bob_mama", hairColor: "#3a2a22", heightMeters: 1.6 },
  pasahero3: { ...base, id: "pasahero3", outfit: "long_sleeve_casual", outfitColor: "#a04a3c", outfitSecondary: "#2b2f38", hair: "parted", hairColor: "#1c1c22", heightMeters: 1.74 },
  tita: { ...base, id: "tita", outfit: "dress_apron", outfitColor: "#e07b3c", outfitSecondary: "#f5e6cf", hair: "short_bob_grey", hairColor: "#9ea3ad", heightMeters: 1.58 },
};

/** Which voiceover speaker id drives each character's lip-sync (narration never moves Nilo's mouth). */
export const LIPSYNC_SPEAKER: Partial<Record<PutoCastId, string>> = { nilo: "nilo", kuya: "kuya", liza: "liza" };

export interface CastCue {
  id: PutoCastId;
  pos: V3;
  /** Optional end position for walks / slides across the shot. */
  to?: V3;
  pose?: PoseName;
  expr?: ExpressionName;
  /** Switch to this expression from `exprAt` seconds into the shot. */
  expr2?: ExpressionName;
  exprAt?: number;
  prop?: HeldPropKind;
  propOffset?: P2;
  propScale?: number;
  facing?: -1 | 0 | 1;
  lookX?: number;
  lookY?: number;
  tilt?: number;
  lean?: number;
  seat?: boolean;
  /** Lip-sync to this character's quoted lines. */
  talk?: boolean;
}

export interface PhoneFx {
  kind: "chat" | "call_incoming" | "call" | "call_silent" | "video";
  pos: V3;
  scale?: number;
  rotY?: number;
  rotZ?: number;
}

export interface ShotFx {
  flame?: "on" | "off" | "turn_off";
  steam?: number;
  counterBilao?: boolean;
  /** Bilao throw: fly over the shot, or already landed in the kanal. */
  bilao?: "fly" | "landed" | "none";
  phone?: PhoneFx;
  growth?: [number, number];
  spot?: [number, number];
  tv?: boolean;
  /** Big chapter/time card overlay text. */
  card?: string;
  /** Desaturated flashback grade overlay. */
  flashback?: boolean;
}

export interface PutoShot extends DirectorShot {
  cast: CastCue[];
  fx?: ShotFx;
}

// -------------------------------------------------------------------------------------------------
// Framing helpers (camera always looks down -Z at the subject unless overridden)
// -------------------------------------------------------------------------------------------------
type Frame = Pick<DirectorShot, "angleType" | "posFrom" | "posTo" | "lookFrom" | "lookTo" | "fov" | "fovTo" | "bokehStrength" | "focusPoint" | "dutchDeg" | "handheldAmp">;

const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];

/** Close-up on a face whose eye-line sits `eye` m above the anchor. */
function cu(p: V3, eye = 1.42, dx = 0, push = 0.22): Frame {
  return {
    angleType: "closeup_reaction",
    posFrom: add(p, [dx, eye + 0.04, 1.22]),
    posTo: add(p, [dx * 0.6, eye + 0.05, 1.22 - push]),
    lookFrom: add(p, [0, eye - 0.02, 0]),
    lookTo: add(p, [0, eye - 0.02, 0]),
    fov: 34,
    bokehStrength: 14,
    focusPoint: add(p, [0, eye, 0]),
  };
}
function mcu(p: V3, eye = 1.42, dx = 0, push = 0.25): Frame {
  return {
    angleType: "push_in_escalation",
    posFrom: add(p, [dx, eye + 0.02, 1.85]),
    posTo: add(p, [dx * 0.7, eye + 0.03, 1.85 - push]),
    lookFrom: add(p, [0, eye - 0.14, 0]),
    lookTo: add(p, [0, eye - 0.12, 0]),
    fov: 36,
    bokehStrength: 12.5,
    focusPoint: add(p, [0, eye - 0.1, 0]),
  };
}
function med(p: V3, h = 1.15, dx = 0, push = 0.3): Frame {
  return {
    angleType: "medium_action",
    posFrom: add(p, [dx, h + 0.22, 2.65]),
    posTo: add(p, [dx * 0.75, h + 0.2, 2.65 - push]),
    lookFrom: add(p, [0, h, 0]),
    lookTo: add(p, [0, h + 0.02, 0]),
    fov: 38,
    bokehStrength: 10.5,
    focusPoint: add(p, [0, h, 0]),
  };
}
function wide(p: V3, h = 1.05, dx = 0, push = 0.4): Frame {
  return {
    angleType: "wide_establish",
    posFrom: add(p, [dx, h + 0.45, 3.9]),
    posTo: add(p, [dx * 0.8, h + 0.42, 3.9 - push]),
    lookFrom: add(p, [0, h, 0]),
    lookTo: add(p, [0, h, 0]),
    fov: 42,
    bokehStrength: 7.5,
    focusPoint: add(p, [0, h, 0]),
  };
}
function lowDutch(p: V3, eye = 1.42, dutch = 4.5): Frame {
  return {
    angleType: "low_dutch",
    posFrom: add(p, [0.12, eye - 0.32, 1.45]),
    posTo: add(p, [0.06, eye - 0.22, 1.1]),
    lookFrom: add(p, [0, eye - 0.02, 0]),
    lookTo: add(p, [0, eye, 0]),
    fov: 35,
    dutchDeg: dutch,
    bokehStrength: 13,
    focusPoint: add(p, [0, eye, 0]),
  };
}
function insert(target: V3, from: V3, to: V3, fov = 34, angle: ShotAngleType = "prop_insert"): Frame {
  return {
    angleType: angle,
    posFrom: from,
    posTo: to,
    lookFrom: target,
    lookTo: target,
    fov,
    bokehStrength: angle === "screen_insert" ? 4 : 13,
    focusPoint: target,
  };
}
function track(from: V3, to: V3, lookFrom: V3, lookTo: V3, fov = 40, angle: ShotAngleType = "two_shot", bokeh = 9.5): Frame {
  return { angleType: angle, posFrom: from, posTo: to, lookFrom, lookTo, fov, bokehStrength: bokeh, focusPoint: lookTo };
}

interface ShotSpec {
  t: number;
  scene: string;
  frame: Frame;
  cast: CastCue[];
  fx?: ShotFx;
  transition?: TransitionType;
  transitionFrames?: number;
  cutSfx?: CutSfxKind;
  shake?: number[];
  label: string;
}

// -------------------------------------------------------------------------------------------------
// Set positions
// -------------------------------------------------------------------------------------------------
const SOFA_Y = 0.56;
const BENCH_Y = 0.48;
// kitchen
const K_NILO: V3 = [-0.3, 0, -0.55];
const K_LIZA: V3 = [0.8, 0, -0.4];
const K_NANAY: V3 = [-0.3, 0, -0.6];
const K_BILAO: V3 = [0.62, 0.97, -1.28];
const K_STOVE: V3 = [-0.68, 1.12, -1.34];
// sala
const S_KUYA_LIE: V3 = [-1.22, SOFA_Y + 0.02, -1.15];
const S_NILO: V3 = [0.5, 0, 0.3];
const S_LIZA: V3 = [1.15, 0, -0.15];
const S_KUYA_SIT: V3 = [-1.62, SOFA_Y + 0.04, -1.15];
const S_LIZA_SIT: V3 = [-0.88, SOFA_Y + 0.04, -1.15];
const S_TV: V3 = [3.11, 1.02, 0.45];
// street dawn
const ST_KUYA: V3 = [-0.95, 0.14, -1.05];
const ST_NILO_KANAL: V3 = [0.55, 0.14, -0.05];
const ST_KANAL_BILAO: V3 = [0.95, 0.06, 0.42];
// karinderya / stall
const KR_BENCH: V3 = [-1.55, BENCH_Y, 0.35];
const KR_SINK: V3 = [1.05, 0, -1.45];
const KR_STOVE: V3 = [-0.6, 0, -1.48];
const ST_STALL: V3 = [-0.25, 0, -1.45];
const ST_JEEP: V3 = [3.3, 0, -0.7];
// office
const O_NILO: V3 = [-0.42, 0, -1.22];
const O_NILO_DESK: V3 = [0.25, 0, -1.42];
const O_KUYA: V3 = [0.05, 0, -0.3];
const O_LIZA: V3 = [1.72, 0, -0.12];
const O_WALL_BILAO: V3 = [-0.95, 1.95, -1.62];
const O_MONITOR: V3 = [0.93, 1.08, -1.13];

/** Lying poses put the head ~0.42 m to screen-left of the seat anchor. */
const lieHead = (p: V3): V3 => [p[0] - 0.42, p[1], p[2]];

const PHONE_CLOSE: PhoneFx = { kind: "chat", pos: [0, 1.32, 0.95], scale: 0.78 };
const phoneCam = (p: V3): Frame =>
  insert(add(p, [0, 0, 0]), add(p, [0.05, 0.02, 1.2]), add(p, [0.0, 0.0, 1.0]), 40, "screen_insert");

// Queue of customers for the stall (lined up toward the kanto on screen-right)
function queue(n: number, z = 0.55): CastCue[] {
  const ids: PutoCastId[] = ["driver1", "pasahero2", "driver2", "pasahero1", "tita", "pasahero3"];
  return ids.slice(0, n).map((id, k) => ({ id, pos: [0.55 + k * 0.78, 0, z + (k % 2) * 0.12] as V3, facing: -1 as const, expr: k % 3 === 0 ? "warm_smile" : "dot_blank", prop: k === 2 ? "smartphone" : "none" }));
}

const nilo = (pos: V3, o: Partial<CastCue> = {}): CastCue => ({ id: "nilo", pos, ...o });
const kuya = (pos: V3, o: Partial<CastCue> = {}): CastCue => ({ id: "kuya", pos, ...o });
const liza = (pos: V3, o: Partial<CastCue> = {}): CastCue => ({ id: "liza", pos, ...o });
const nanay = (pos: V3, o: Partial<CastCue> = {}): CastCue => ({ id: "nanay", pos, ...o });

// -------------------------------------------------------------------------------------------------
// 102-shot schedule (t = shot start in seconds; each shot runs until the next one)
// -------------------------------------------------------------------------------------------------
const SPECS: ShotSpec[] = [
  // ── HOOK 0:00–0:11.9 ────────────────────────────────────────────────────────────────────────
  { t: 0.0, scene: "office_day", label: "hook_kuya_wants_half", frame: mcu(O_KUYA, 1.5, 0.1, 0.35), cast: [kuya(O_KUYA, { expr: "smug_grin", facing: -1, lookX: -0.3 }), liza(O_LIZA, { expr: "smug_grin", facing: -1 }), nilo(O_NILO, { expr: "dot_blank" })] },
  { t: 2.07, scene: "office_day", label: "hook_kalahati_push", transition: "jump_cut", cutSfx: "pop", frame: cu(O_KUYA, 1.5, 0.05, 0.3), cast: [kuya(O_KUYA, { expr: "mock_laugh", facing: -1, tilt: 8 }), nilo(O_NILO, { expr: "dot_blank" })] },
  { t: 3.68, scene: "kitchen_dawn", label: "hook_kusina_puto", cutSfx: "whoosh", frame: med(K_NILO, 1.15, 0.2), fx: { flame: "on", steam: 1, counterBilao: true }, cast: [nilo(K_NILO, { expr: "dot_blank", prop: "wooden_ladle", propOffset: [10, -10] })] },
  { t: 5.32, scene: "kitchen_dawn", label: "hook_puto_bilao_insert", cutSfx: "ding", frame: insert(K_BILAO, add(K_BILAO, [0.25, 0.42, 0.95]), add(K_BILAO, [0.12, 0.34, 0.7]), 36), fx: { flame: "on", steam: 1, counterBilao: true }, cast: [] },
  { t: 7.16, scene: "street_dawn", label: "hook_kuya_throws", transition: "shake_transition", transitionFrames: 8, frame: lowDutch(ST_KUYA, 1.56, 5), fx: { bilao: "none" }, cast: [kuya(ST_KUYA, { expr: "yell_teeth_bared", facing: 1, tilt: -10, lean: 8, prop: "bilao_puto", propOffset: [30, -60] })] },
  { t: 8.3, scene: "street_dawn", label: "hook_bilao_flight", cutSfx: "whoosh", frame: track([-0.1, 1.5, 2.9], [0.2, 1.25, 2.5], [-0.4, 1.0, -0.5], [0.8, 0.35, 0.2], 42, "wide_establish", 7), fx: { bilao: "fly" }, cast: [kuya(ST_KUYA, { expr: "yell_teeth_bared", facing: 1, lean: 9 }), nilo(ST_NILO_KANAL, { expr: "wide_shock", facing: 1 })] },
  { t: 9.27, scene: "street_dawn", label: "hook_bilao_in_kanal", frame: insert(ST_KANAL_BILAO, add(ST_KANAL_BILAO, [-0.35, 0.32, 0.95]), add(ST_KANAL_BILAO, [-0.2, 0.26, 0.72]), 36), fx: { bilao: "landed" }, cast: [] },
  { t: 10.36, scene: "street_dawn", label: "hook_nilo_over_kanal", frame: med(ST_NILO_KANAL, 1.2, 0.35), fx: { bilao: "landed" }, cast: [nilo(ST_NILO_KANAL, { expr: "downcast_sad", lookY: 0.5, tilt: -6 })] },

  // ── BACKSTORY 0:11.9–0:21.0 ─────────────────────────────────────────────────────────────────
  { t: 11.91, scene: "kitchen_memory", label: "nanay_memory", transition: "wipe", transitionFrames: 12, frame: mcu(K_NANAY, 1.35, -0.1), fx: { flame: "on", steam: 0.6, counterBilao: true }, cast: [nanay(K_NANAY, { expr: "warm_smile", prop: "wooden_ladle", propOffset: [6, -12] })] },
  { t: 13.26, scene: "sala", label: "sala_naiwan_kami", cutSfx: "pop", frame: track([-0.05, 1.7, 4.9], [-0.15, 1.62, 4.4], [-0.45, 0.85, -0.4], [-0.45, 0.88, -0.4], 44, "wide_establish", 7), cast: [nilo([0.15, 0, 0.2], { expr: "downcast_sad", facing: -1 }), kuya(S_KUYA_LIE, { pose: "lying_sofa", seat: true, expr: "dot_blank", facing: 1, prop: "tv_remote" })] },
  { t: 15.43, scene: "sala", label: "liza_moves_in", cutSfx: "pop", frame: track([0.95, 1.55, 3.6], [0.9, 1.5, 3.3], [0.9, 1.1, -0.1], [0.9, 1.1, -0.1], 42, "wide_establish", 8), cast: [liza([2.0, 0, -0.1], { to: S_LIZA, pose: "walk_stride", expr: "smug_grin", facing: -1, prop: "duffel_bag" }), nilo(S_NILO, { expr: "dot_blank", facing: 1 })] },
  { t: 16.3, scene: "sala", label: "ate_liza_intro", frame: mcu(S_LIZA, 1.36, 0.1), cast: [liza(S_LIZA, { expr: "smug_grin", facing: -1, tilt: 8 })] },
  { t: 17.81, scene: "sala", label: "akala_ko_buo", frame: cu(S_NILO, 1.4, 0.05), cast: [nilo(S_NILO, { expr: "dot_blank", lookX: -0.3 })] },
  { t: 18.68, scene: "kitchen_memory", label: "memory_nanay_nilo", transition: "flash_cut", transitionFrames: 4, frame: med([0.1, 0, -0.55], 1.15, 0.1), fx: { flame: "on", steam: 0.8, counterBilao: true }, cast: [nanay(K_NANAY, { expr: "warm_smile", facing: 1, prop: "wooden_ladle", propOffset: [6, -12] }), nilo([0.55, 0, -0.45], { expr: "warm_smile", facing: -1, prop: "bilao_puto", propOffset: [0, 30] })] },
  { t: 20.06, scene: "kitchen_memory", label: "buo_pa_rin_kami", frame: cu(K_NANAY, 1.33, 0.1), fx: { flame: "on", steam: 0.8, counterBilao: true }, cast: [nanay(K_NANAY, { expr: "eyes_closed_relief", facing: 1 })] },

  // ── KITCHEN CONFLICT 0:21.0–0:43.6 ───────────────────────────────────────────────────────────
  { t: 21.04, scene: "kitchen_dawn", label: "madaling_araw_wide", cutSfx: "whoosh", frame: wide([0.0, 0, -0.7], 1.05, 0.4), fx: { flame: "on", steam: 1, counterBilao: true, card: "MADALING-ARAW" }, cast: [nilo(K_NILO, { expr: "dot_blank", prop: "wooden_ladle", propOffset: [10, -10] })] },
  { t: 22.57, scene: "kitchen_dawn", label: "steamer_flame_insert", cutSfx: "click", frame: insert([-0.68, 1.08, -1.34], [-0.15, 1.48, 0.2], [-0.28, 1.4, -0.08], 38), fx: { flame: "on", steam: 1, counterBilao: true }, cast: [] },
  { t: 23.62, scene: "kitchen_dawn", label: "nilo_cooking_eskwela", frame: mcu(K_NILO, 1.4, -0.15), fx: { flame: "on", steam: 1, counterBilao: true }, cast: [nilo(K_NILO, { expr: "dot_blank", prop: "recipe_notebook", propOffset: [14, -16] })] },
  { t: 25.15, scene: "kitchen_dawn", label: "puto_ilalako_insert", frame: insert(K_BILAO, add(K_BILAO, [-0.3, 0.38, 0.85]), add(K_BILAO, [-0.18, 0.32, 0.65]), 36), fx: { flame: "on", steam: 1, counterBilao: true }, cast: [] },
  { t: 26.61, scene: "kitchen_dawn", label: "liza_barges_in", cutSfx: "pop", frame: track([0.3, 1.5, 3.6], [0.3, 1.45, 3.2], [0.3, 1.1, -0.45], [0.3, 1.1, -0.45], 44, "wide_establish", 8), fx: { flame: "on", steam: 1, counterBilao: true }, cast: [liza([1.55, 0, -0.35], { to: K_LIZA, pose: "walk_stride", expr: "angry_furrow", facing: -1 }), nilo(K_NILO, { expr: "dot_blank", facing: 1, prop: "wooden_ladle", propOffset: [10, -10] })] },
  { t: 28.71, scene: "kitchen_dawn", label: "pinatay_ang_kalan", frame: insert([-0.68, 1.04, -1.34], [-1.15, 1.42, 0.15], [-1.02, 1.36, -0.12], 38), fx: { flame: "turn_off", steam: 0.4, counterBilao: true }, cast: [] },
  { t: 29.91, scene: "kitchen_dawn", label: "liza_gasul_yell", transition: "shake_transition", transitionFrames: 8, frame: lowDutch(K_LIZA, 1.36, -4.5), fx: { flame: "off", steam: 0.15, counterBilao: true }, cast: [liza(K_LIZA, { expr: "yell_teeth_bared", talk: true, facing: -1, lean: 7 })] },
  { t: 31.86, scene: "kitchen_dawn", label: "liza_amoy_usok", transition: "jump_cut", cutSfx: "pop", frame: cu(K_LIZA, 1.36, 0.08, 0.28), fx: { flame: "off", counterBilao: true }, cast: [liza(K_LIZA, { expr: "angry_furrow", talk: true, facing: -1, tilt: -10 })] },
  { t: 33.36, scene: "kitchen_dawn", label: "nilo_walang_ambag", frame: cu(K_NILO, 1.4, -0.08), fx: { flame: "off", counterBilao: true }, cast: [nilo(K_NILO, { expr: "downcast_sad", lookX: 0.35, tilt: -6 })] },
  { t: 34.96, scene: "kitchen_dawn", label: "umalis_ka_na", transition: "flash_cut", transitionFrames: 3, shake: [1049], frame: { ...cu(K_LIZA, 1.36, 0, 0.42), angleType: "push_in_escalation", dutchDeg: 3 }, fx: { flame: "off", counterBilao: true }, cast: [liza(K_LIZA, { expr: "yell_teeth_bared", talk: true, facing: 0, lean: 9 })] },
  { t: 35.69, scene: "sala", label: "kuya_nakahiga", cutSfx: "pop", frame: med(lieHead(S_KUYA_LIE), 0.5, 0.3), cast: [kuya(S_KUYA_LIE, { pose: "lying_sofa", seat: true, expr: "smug_grin", facing: 1, prop: "smartphone" })] },
  { t: 37.93, scene: "sala", label: "nilo_hoping", frame: cu(S_NILO, 1.4, -0.06), cast: [nilo(S_NILO, { expr: "dot_frown", facing: -1, lookX: -0.45 })] },
  { t: 39.72, scene: "sala", label: "hindi_bumangon", frame: cu(lieHead(S_KUYA_LIE), 0.55, 0.2), cast: [kuya(S_KUYA_LIE, { pose: "lying_sofa", seat: true, expr: "dot_blank", facing: 1, prop: "smartphone" })] },
  { t: 41.12, scene: "sala", label: "kuya_sundin_ate", transition: "jump_cut", frame: { ...cu(lieHead(S_KUYA_LIE), 0.55, 0.1, 0.3), angleType: "push_in_escalation" }, cast: [kuya(S_KUYA_LIE, { pose: "lying_sofa", seat: true, expr: "smug_grin", talk: true, facing: 1, prop: "smartphone" })] },

  // ── DEPARTURE 0:43.6–0:52.9 ─────────────────────────────────────────────────────────────────
  { t: 43.64, scene: "street_dawn", label: "nang_umagang_yon", transition: "wipe", transitionFrames: 12, frame: track([-1.25, 1.75, 3.6], [-0.75, 1.7, 3.3], [-1.1, 1.05, -0.5], [-0.6, 1.05, -0.45], 42, "wide_establish", 7.5), fx: { bilao: "none", card: "KINAUMAGAHAN" }, cast: [nilo([-1.5, 0.14, -0.4], { to: [-0.4, 0.14, -0.35], pose: "walk_stride", expr: "downcast_sad", facing: 1, prop: "bilao_bundle", propOffset: [0, 10] })] },
  { t: 44.73, scene: "street_dawn", label: "lamig_ng_hamog_track", frame: track([-0.9, 1.35, 1.9], [0.2, 1.33, 1.8], [-0.35, 1.05, -0.35], [0.5, 1.05, -0.35], 38, "medium_action", 10.5), fx: { bilao: "none" }, cast: [nilo([-0.4, 0.14, -0.35], { to: [0.55, 0.14, -0.35], pose: "walk_stride", expr: "downcast_sad", facing: 1, prop: "bilao_bundle", propOffset: [0, 10] })] },
  { t: 45.97, scene: "street_dawn", label: "bitbit_lumang_bilao", frame: insert([0.75, 1.0, -0.35], [0.95, 1.2, 1.0], [0.88, 1.15, 0.75], 36), fx: { bilao: "none" }, cast: [nilo([0.6, 0.14, -0.35], { expr: "downcast_sad", facing: 1, prop: "bilao_bundle", propOffset: [0, 10], propScale: 1.1 })] },
  { t: 47.88, scene: "street_dawn", label: "kuwaderno_ni_nanay", frame: mcu([0.6, 0.14, -0.35], 1.3, 0.1), fx: { bilao: "none" }, cast: [nilo([0.6, 0.14, -0.35], { expr: "downcast_sad", facing: 1, lookY: 0.45, prop: "recipe_notebook", propOffset: [0, 40] })] },
  { t: 49.81, scene: "street_dawn", label: "walking_away_high", frame: track([0.2, 3.0, 3.4], [0.3, 3.2, 3.7], [0.9, 0.6, -0.4], [1.6, 0.5, -0.4], 42, "high_angle", 7), fx: { bilao: "none" }, cast: [nilo([0.9, 0.14, -0.4], { to: [2.1, 0.14, -0.5], pose: "walk_stride", expr: "downcast_sad", facing: 1, prop: "bilao_bundle", propOffset: [0, 10] })] },
  { t: 51.12, scene: "kitchen_dawn", label: "walang_almusal", cutSfx: "pop", frame: med(K_LIZA, 1.15, 0.2), fx: { flame: "off", counterBilao: true }, cast: [liza(K_LIZA, { expr: "smug_grin", facing: -1, prop: "bilao_puto", propOffset: [10, 20] })] },

  // ── KARINDERYA YEARS 0:52.9–1:10.5 ──────────────────────────────────────────────────────────
  { t: 52.95, scene: "karinderya_night", label: "anim_na_taon", transition: "zoom_transition", transitionFrames: 7, cutSfx: "whoosh", frame: track([0.55, 1.75, 4.4], [0.45, 1.7, 3.7], [0.45, 1.55, -1.3], [0.5, 1.5, -1.3], 44, "wide_establish", 6.5), fx: { card: "ANIM NA TAON" }, cast: [nilo(KR_SINK, { expr: "dot_blank" })] },
  { t: 54.9, scene: "karinderya_night", label: "natulog_sa_bangko", frame: med(lieHead(KR_BENCH), 0.45, 0.4), cast: [nilo(KR_BENCH, { pose: "lying_sofa", seat: true, expr: "eyes_closed_relief", facing: 1, prop: "bilao_bundle", propOffset: [30, 20] })] },
  { t: 56.8, scene: "karinderya_night", label: "malapit_sa_terminal", frame: track([-2.4, 1.7, 2.6], [-1.6, 1.9, 3.6], [-0.4, 1.0, -1.2], [0.6, 1.1, -3.5], 42, "wide_establish", 6.5), cast: [nilo(KR_BENCH, { pose: "lying_sofa", seat: true, expr: "eyes_closed_relief", facing: 1 })] },
  { t: 58.02, scene: "karinderya_night", label: "hugas_plato", cutSfx: "click", frame: mcu(KR_SINK, 1.4, -0.1), cast: [nilo(KR_SINK, { expr: "dot_blank", lookY: 0.45, tilt: -5 })] },
  { t: 60.06, scene: "karinderya_night", label: "hiniram_kalan", frame: med(KR_STOVE, 1.15, 0.25), fx: { steam: 1 }, cast: [nilo(KR_STOVE, { expr: "dot_blank", prop: "wooden_ladle", propOffset: [10, -10] })] },
  { t: 61.95, scene: "karinderya_night", label: "steamer_night_insert", frame: insert([-0.85, 1.2, -1.05], [-0.4, 1.6, 0.5], [-0.52, 1.5, 0.22], 38), fx: { steam: 1 }, cast: [] },
  { t: 63.2, scene: "stall_day", label: "naglalako_terminal", cutSfx: "pop", frame: wide(ST_JEEP, 1.05, -0.4, 0.5), cast: [nilo(ST_JEEP, { to: [3.9, 0, -0.8], pose: "walk_stride", expr: "warm_smile", facing: 1, prop: "bilao_puto", propOffset: [0, -30] }), { id: "driver1", pos: [4.5, 0, -1.3], expr: "dot_blank", facing: -1 }, { id: "pasahero2", pos: [2.5, 0, -1.4], expr: "dot_blank", facing: 1 }] },
  { t: 65.02, scene: "stall_day", label: "drayber_bumili", frame: med([4.15, 0, -1.05], 1.2, 0.1), cast: [nilo([3.85, 0, -0.85], { expr: "warm_smile", facing: 1, prop: "bilao_puto", propOffset: [20, -10] }), { id: "driver1", pos: [4.5, 0, -1.3], expr: "warm_smile", facing: -1, prop: "peso_bills" }] },
  { t: 66.13, scene: "karinderya_night", label: "nag_ipon", cutSfx: "ding", frame: mcu(KR_BENCH, 0.85, 0.15), cast: [nilo(KR_BENCH, { pose: "sitting_bent_knees", seat: true, expr: "dot_blank", lookY: 0.4, prop: "peso_bills", propOffset: [0, -40] })] },
  { t: 66.96, scene: "karinderya_night", label: "nag_aral_sa_gabi", frame: cu(KR_BENCH, 0.8, -0.1), cast: [nilo(KR_BENCH, { pose: "sitting_bent_knees", seat: true, expr: "dot_frown", lookY: 0.5, prop: "recipe_notebook", propOffset: [0, -40] })] },
  { t: 68.21, scene: "stall_day", label: "maliit_na_pwesto_reveal", cutSfx: "ding", frame: track([-0.2, 1.0, 3.4], [-0.2, 1.6, 4.4], [-0.2, 1.2, -1.2], [-0.1, 1.85, -1.6], 42, "wide_establish", 6), cast: [nilo(ST_STALL, { expr: "warm_smile", prop: "bilao_puto", propOffset: [0, 0] })] },

  // ── KUYA ONLY MESSAGES FOR HANDAAN 1:10.5–1:20.8 ────────────────────────────────────────────
  { t: 70.53, scene: "sala_night", label: "kuya_hindi_nagtanong", transition: "wipe", transitionFrames: 12, frame: med([-1.25, SOFA_Y, -1.15], 0.85, 0.3), fx: { tv: false }, cast: [kuya(S_KUYA_SIT, { pose: "sitting_bent_knees", seat: true, expr: "smug_grin", facing: 1, prop: "chicharon_bag" }), liza(S_LIZA_SIT, { pose: "sitting_bent_knees", seat: true, expr: "gossip_whisper", facing: -1, prop: "smartphone" })] },
  { t: 72.78, scene: "karinderya_night", label: "nilo_alone_bench", frame: track([-1.6, 2.7, 2.1], [-1.7, 2.5, 1.8], add(lieHead(KR_BENCH), [0.2, 0.2, 0]), add(lieHead(KR_BENCH), [0.2, 0.3, 0]), 38, "high_angle", 10), cast: [nilo(KR_BENCH, { pose: "lying_sofa", seat: true, expr: "downcast_sad", facing: 1 })] },
  { t: 74.13, scene: "sala_night", label: "kuya_typing_handaan", frame: mcu(S_KUYA_SIT, 0.9, 0.15), fx: { tv: false }, cast: [kuya(S_KUYA_SIT, { pose: "sitting_bent_knees", seat: true, expr: "smug_grin", facing: 1, prop: "smartphone", propOffset: [0, -20] })] },
  { t: 76.13, scene: "karinderya_night", label: "msg_sampung_bilao", cutSfx: "none", frame: phoneCam(PHONE_CLOSE.pos), fx: { phone: { ...PHONE_CLOSE, kind: "chat" } }, cast: [] },
  { t: 79.62, scene: "karinderya_night", label: "hindi_sinasagot", frame: mcu(KR_BENCH, 0.85, -0.1), cast: [nilo(KR_BENCH, { pose: "sitting_bent_knees", seat: true, expr: "dot_blank", prop: "smartphone", propOffset: [0, -30] })] },

  // ── THE RISE 1:20.8–1:38.6 ──────────────────────────────────────────────────────────────────
  { t: 80.8, scene: "stall_day", label: "unti_unting_nakilala", transition: "zoom_transition", transitionFrames: 7, cutSfx: "ding", frame: wide([0.6, 0, -0.4], 1.1, -0.2), cast: [nilo(ST_STALL, { expr: "warm_smile", prop: "bilao_puto" }), ...queue(3)] },
  { t: 83.76, scene: "stall_day", label: "malambot_insert", frame: insert([-0.43, 1.0, -0.95], [-0.2, 1.45, -0.05], [-0.3, 1.38, -0.25], 36), cast: [] },
  { t: 85.48, scene: "stall_day", label: "laging_bagong_luto", frame: mcu(ST_STALL, 1.4, 0.15), cast: [nilo(ST_STALL, { expr: "warm_smile", prop: "bilao_puto", propOffset: [0, 0] })] },
  { t: 86.86, scene: "stall_day", label: "drayber_nag_video", cutSfx: "click", frame: med([0.55, 0, 0.3], 1.25, 0.3), cast: [{ id: "driver2", pos: [0.55, 0, 0.3], expr: "mock_laugh", facing: -1, prop: "smartphone", propOffset: [10, -40] }, nilo(ST_STALL, { expr: "warm_smile" })] },
  { t: 88.2, scene: "stall_day", label: "viral_video_insert", frame: phoneCam([0.4, 1.32, 1.4]), fx: { phone: { kind: "video", pos: [0.4, 1.32, 1.4], scale: 0.78 } }, cast: [] },
  { t: 90.16, scene: "stall_day", label: "pila_hanggang_kanto", transition: "flash_cut", transitionFrames: 3, cutSfx: "whoosh", frame: track([6.8, 1.6, 3.4], [5.8, 1.5, 3.0], [3.0, 1.0, 0.4], [1.2, 1.0, 0.0], 44, "wide_establish", 6), fx: { card: "KINABUKASAN" }, cast: [nilo(ST_STALL, { expr: "wide_shock", prop: "bilao_puto" }), ...queue(6)] },
  { t: 92.53, scene: "office_day", label: "dashboard_15_tindahan", cutSfx: "ding", frame: insert([0.74, 1.15, -1.2], [0.36, 1.2, -0.08], [0.47, 1.18, -0.38], 40, "screen_insert"), fx: { growth: [0, 1], card: "3 TAON" }, cast: [] },
  { t: 95.44, scene: "office_day", label: "sariling_planta", frame: wide([0.6, 0, -1.1], 1.2, 0.3, 0.5), cast: [nilo(O_NILO_DESK, { expr: "warm_smile", facing: 1 })] },
  { t: 98.65, scene: "office_day", label: "ayoko_sa_tv", frame: cu(O_NILO_DESK, 1.4, 0.06), cast: [nilo(O_NILO_DESK, { expr: "dot_frown", lookX: 0.3 })] },
  { t: 100.39, scene: "sala_night", label: "tv_program_insert", cutSfx: "click", frame: track([1.45, 1.04, 0.2], [1.45, 1.04, 0.72], [S_TV[0], 1.02, 0.2], [S_TV[0], 1.02, 0.72], 40, "screen_insert", 4), fx: { tv: true }, cast: [] },

  // ── THE CALL 1:42.3–1:54.1 ──────────────────────────────────────────────────────────────────
  { t: 102.28, scene: "sala_night", label: "kuya_sees_tv", frame: track([2.3, 1.2, 0.6], [2.0, 1.15, 0.35], [-1.25, 0.95, -1.15], [-1.4, 0.95, -1.15], 40, "foreground_ots", 9), fx: { tv: true }, cast: [kuya(S_KUYA_SIT, { pose: "sitting_bent_knees", seat: true, expr: "wide_shock", facing: 1, prop: "smartphone" }), liza(S_LIZA_SIT, { pose: "sitting_bent_knees", seat: true, expr: "wide_shock", facing: 1 })] },
  { t: 104.2, scene: "sala_night", label: "bunso_ipinagmamalaki", cutSfx: "pop", frame: mcu(S_KUYA_SIT, 0.92, 0.2), fx: { tv: true }, cast: [kuya(S_KUYA_SIT, { pose: "sitting_bent_knees", seat: true, expr: "mock_laugh", talk: true, facing: 1, prop: "smartphone", propOffset: [30, -60] })] },
  { t: 106.11, scene: "office_night", label: "call_ongoing_insert", frame: phoneCam([0.25, 1.3, 0.2]), fx: { phone: { kind: "call", pos: [0.25, 1.3, 0.2], scale: 0.78 } }, cast: [] },
  { t: 107.13, scene: "sala_night", label: "kusina_ko_swerte", transition: "jump_cut", frame: cu(S_KUYA_SIT, 0.84, 0.1), fx: { tv: true }, cast: [kuya(S_KUYA_SIT, { pose: "sitting_bent_knees", seat: true, expr: "smug_grin", talk: true, facing: 1, tilt: 10, prop: "smartphone", propOffset: [30, -60] })] },
  { t: 109.11, scene: "office_night", label: "kusina_nyo_po", frame: mcu(O_NILO_DESK, 1.4, 0.1), fx: { growth: [1, 1] }, cast: [nilo(O_NILO_DESK, { expr: "dot_frown", talk: true, prop: "smartphone", propOffset: [40, -70] })] },
  { t: 110.52, scene: "office_night", label: "walang_paramdam", transition: "jump_cut", cutSfx: "pop", frame: cu(O_NILO_DESK, 1.4, 0.04, 0.3), fx: { growth: [1, 1] }, cast: [nilo(O_NILO_DESK, { expr: "dot_frown", talk: true, tilt: -6, prop: "smartphone", propOffset: [40, -70] })] },
  { t: 112.41, scene: "sala_night", label: "natahimik_linya", frame: { ...cu(S_KUYA_SIT, 0.84, -0.05, 0.12), angleType: "long_hold" }, fx: { tv: true }, cast: [kuya(S_KUYA_SIT, { pose: "sitting_bent_knees", seat: true, expr: "dot_blank", facing: 1, prop: "smartphone", propOffset: [30, -60] })] },

  // ── AT THE PLANT 1:54.1–2:18.8 ──────────────────────────────────────────────────────────────
  { t: 114.14, scene: "office_day", label: "nasa_planta_na_sila", transition: "wipe", transitionFrames: 12, cutSfx: "whoosh", frame: track([-0.5, 1.7, 4.6], [-0.55, 1.65, 4.1], [-0.6, 1.15, -0.6], [-0.5, 1.15, -0.6], 46, "wide_establish", 7), fx: { card: "KINABUKASAN" }, cast: [nilo(O_NILO_DESK, { expr: "wide_shock" }), kuya([-1.5, 0, 0.1], { to: [-0.6, 0, -0.1], pose: "walk_stride", expr: "smug_grin", facing: 1 }), liza([-1.9, 0, 0.3], { to: [-1.05, 0, 0.1], pose: "walk_stride", expr: "smug_grin", facing: 1 })] },
  { t: 116.31, scene: "office_day", label: "liza_walang_paalam", frame: med([1.4, 0, -0.2], 1.1, -0.2), cast: [liza([0.6, 0, 0.1], { to: O_LIZA, pose: "walk_stride", expr: "smug_grin", facing: 1 }), nilo(O_NILO_DESK, { expr: "dot_frown", facing: 1 })] },
  { t: 119.07, scene: "office_day", label: "hinawakan_kahon", cutSfx: "pop", frame: mcu(O_LIZA, 1.3, -0.15), cast: [liza(O_LIZA, { expr: "starry_excited_grin", facing: -1, prop: "order_box", propOffset: [0, -10] })] },
  { t: 120.3, scene: "office_day", label: "grabe_benta", frame: cu(O_LIZA, 1.32, 0.08), cast: [liza(O_LIZA, { expr: "mock_laugh", talk: true, facing: -1, prop: "order_box", propOffset: [0, 10] })] },
  { t: 122.54, scene: "office_day", label: "ako_hahawak_pera", transition: "jump_cut", frame: cu(O_LIZA, 1.32, -0.04, 0.3), cast: [liza(O_LIZA, { expr: "smug_grin", talk: true, facing: -1, tilt: 10, prop: "peso_bills", propOffset: [0, -10] })] },
  { t: 124.3, scene: "office_day", label: "walang_sorry", frame: cu(O_NILO_DESK, 1.4, -0.05), cast: [nilo(O_NILO_DESK, { expr: "dot_frown", facing: 1, lookX: 0.35 })] },
  { t: 126.58, scene: "office_day", label: "magkapatid_tayo", cutSfx: "pop", frame: mcu([-0.6, 0, -0.1], 1.5, 0.1), cast: [kuya([-0.6, 0, -0.1], { expr: "smug_grin", talk: true, facing: 1, tilt: 6 })] },
  { t: 128.26, scene: "office_day", label: "dugo_nagbubuklod", transition: "jump_cut", frame: cu([-0.6, 0, -0.1], 1.5, 0.05), cast: [kuya([-0.6, 0, -0.1], { expr: "gossip_whisper", talk: true, facing: 1, tilt: -8 })] },
  { t: 130.01, scene: "office_day", label: "ano_kailangan_nyo", frame: mcu(O_NILO_DESK, 1.4, 0.1), cast: [nilo(O_NILO_DESK, { expr: "dot_blank", talk: true, facing: -1 })] },
  { t: 131.12, scene: "office_day", label: "lumapit_si_kuya", frame: med([0.0, 0, -0.6], 1.2, -0.3), cast: [kuya([-0.6, 0, -0.1], { to: O_KUYA, pose: "walk_stride", expr: "smug_grin", facing: 1 }), nilo(O_NILO_DESK, { expr: "dot_blank", facing: -1 })] },
  { t: 133.44, scene: "office_day", label: "sa_kalan_namin", transition: "shake_transition", transitionFrames: 6, frame: lowDutch(O_KUYA, 1.5, 4), cast: [kuya(O_KUYA, { expr: "smug_grin", talk: true, facing: 1, lean: 6 })] },
  { t: 134.99, scene: "office_day", label: "kalahati_ng_negosyo", transition: "jump_cut", cutSfx: "pop", frame: { ...cu(O_KUYA, 1.5, 0.06, 0.34), angleType: "push_in_escalation" }, cast: [kuya(O_KUYA, { expr: "yell_teeth_bared", talk: true, facing: 0, lean: 8 })] },
  { t: 137.19, scene: "office_day", label: "utang_na_loob", frame: track([0.92, 1.55, 4.0], [0.88, 1.5, 3.7], [0.88, 1.2, -0.2], [0.88, 1.2, -0.2], 46, "two_shot", 8), cast: [kuya(O_KUYA, { expr: "smug_grin", talk: true, facing: 1 }), liza(O_LIZA, { expr: "mock_laugh", facing: -1, prop: "order_box" })] },

  // ── THE BILAO ON THE WALL 2:18.8–2:44.6 ─────────────────────────────────────────────────────
  { t: 138.83, scene: "office_day", label: "napangiti", frame: cu(O_NILO, 1.4, 0.06), fx: { spot: [0, 0.3] }, cast: [nilo(O_NILO, { expr: "warm_smile", facing: 0 })] },
  { t: 139.98, scene: "office_day", label: "itinuro_bilao_reveal", cutSfx: "ding", frame: track([-0.2, 1.45, 0.55], [-0.75, 1.85, 0.05], add(O_NILO, [0, 1.4, 0]), O_WALL_BILAO, 38, "long_hold", 11), fx: { spot: [0.3, 1] }, cast: [nilo(O_NILO, { expr: "warm_smile", facing: -1, lookX: -0.4, lookY: -0.3 })] },
  { t: 143.62, scene: "office_day", label: "kilala_nyo_po", frame: mcu(O_NILO, 1.4, 0.12), fx: { spot: [1, 1] }, cast: [nilo(O_NILO, { expr: "dot_blank", talk: true, facing: 1 })] },
  { t: 145.14, scene: "street_dawn", label: "flashback_kanal", transition: "flash_cut", transitionFrames: 3, frame: insert(ST_KANAL_BILAO, add(ST_KANAL_BILAO, [0.3, 0.4, 1.0]), add(ST_KANAL_BILAO, [0.18, 0.3, 0.78]), 36), fx: { bilao: "landed", flashback: true }, cast: [] },
  { t: 147.31, scene: "office_day", label: "gasul_ako_bumibili", frame: cu(O_NILO, 1.4, -0.06), fx: { spot: [1, 1] }, cast: [nilo(O_NILO, { expr: "dot_frown", talk: true, facing: 1, tilt: 6 })] },
  { t: 148.98, scene: "kitchen_dawn", label: "flashback_gasul", transition: "flash_cut", transitionFrames: 3, frame: insert([-0.68, 1.08, -1.34], [-0.15, 1.48, 0.2], [-0.28, 1.4, -0.08], 38), fx: { flame: "on", steam: 0.8, counterBilao: true, flashback: true }, cast: [] },
  { t: 150.64, scene: "kitchen_memory", label: "resipe_kay_nanay", frame: cu(K_NANAY, 1.33, -0.06), fx: { flame: "on", steam: 0.5, counterBilao: true }, cast: [nanay(K_NANAY, { expr: "warm_smile", prop: "recipe_notebook", propOffset: [10, -20] })] },
  { t: 152.38, scene: "karinderya_night", label: "puyat_pagod_akin", frame: mcu(KR_STOVE, 1.4, 0.1), fx: { steam: 1 }, cast: [nilo(KR_STOVE, { expr: "downcast_sad", prop: "wooden_ladle", propOffset: [10, -10], tilt: -6 })] },
  { t: 154.18, scene: "office_day", label: "bakante_sa_planta", frame: track([0.62, 1.6, 4.4], [0.6, 1.55, 4.1], [0.6, 1.2, -0.6], [0.6, 1.2, -0.6], 48, "wide_establish", 7), fx: { spot: [1, 1] }, cast: [nilo(O_NILO, { expr: "dot_blank", talk: true, facing: 1 }), liza(O_LIZA, { expr: "wide_shock", facing: -1, prop: "order_box" }), kuya(O_KUYA, { expr: "dot_frown", facing: -1 })] },
  { t: 157.38, scene: "office_day", label: "mag_apply_siya", transition: "jump_cut", frame: cu(O_LIZA, 1.32, 0.05), cast: [liza(O_LIZA, { expr: "wide_shock", facing: -1, prop: "order_box" })] },
  { t: 158.85, scene: "office_day", label: "pamana_ni_nanay", frame: { ...mcu(O_NILO, 1.4, 0.0, 0.45), angleType: "push_in_escalation" }, fx: { spot: [1, 1] }, cast: [nilo(O_NILO, { expr: "dot_frown", talk: true, facing: 0 })] },
  { t: 161.6, scene: "office_day", label: "hindi_ipamimigay", cutSfx: "ding", frame: track([-0.1, 1.05, 0.7], [-0.25, 1.15, 0.45], add(O_WALL_BILAO, [0.25, -0.35, 0]), add(O_WALL_BILAO, [0.2, -0.25, 0]), 40, "low_dutch", 8), fx: { spot: [1, 1] }, cast: [nilo(O_NILO, { expr: "dot_frown", talk: true, facing: 1 })] },
  { t: 164.59, scene: "office_day", label: "namutla_si_kuya", transition: "flash_cut", transitionFrames: 3, shake: [4938], frame: cu(O_KUYA, 1.5, 0.05, 0.3), cast: [kuya(O_KUYA, { expr: "wide_shock", facing: -1 })] },
  { t: 165.72, scene: "office_day", label: "tahimik_lumabas", frame: wide([-0.6, 0, -0.5], 1.05, 0.3), cast: [kuya(O_KUYA, { to: [-2.6, 0, 0.2], pose: "walk_stride", expr: "downcast_sad", facing: -1 }), liza(O_LIZA, { to: [-1.6, 0, 0.35], pose: "walk_stride", expr: "dot_frown", facing: -1 }), nilo(O_NILO, { expr: "dot_blank", facing: 1 })] },

  // ── MORAL 2:48.7–3:10.5 ─────────────────────────────────────────────────────────────────────
  { t: 168.68, scene: "office_day", label: "nilo_and_bilao_ots", transition: "zoom_transition", transitionFrames: 7, frame: track([0.15, 1.5, 0.85], [-0.05, 1.6, 0.55], add(O_WALL_BILAO, [0.3, -0.2, 0]), add(O_WALL_BILAO, [0.2, -0.15, 0]), 40, "foreground_ots", 9), fx: { spot: [1, 1] }, cast: [nilo(O_NILO, { expr: "eyes_closed_relief", facing: -1, lookY: -0.3 })] },
  { t: 172.72, scene: "stall_day", label: "tunay_na_kapatid", cutSfx: "pop", frame: med([0.2, 0, -0.5], 1.2, 0.2), cast: [nilo(ST_STALL, { expr: "warm_smile", prop: "bilao_puto" }), ...queue(2)] },
  { t: 176.28, scene: "kitchen_memory", label: "memory_umaalalay", transition: "wipe", transitionFrames: 12, frame: med([0.1, 0, -0.55], 1.15, -0.1), fx: { flame: "on", steam: 0.8, counterBilao: true }, cast: [nanay(K_NANAY, { expr: "warm_smile", facing: 1, prop: "wooden_ladle", propOffset: [6, -12] }), nilo([0.55, 0, -0.45], { expr: "eyes_closed_relief", facing: -1 })] },
  { t: 178.36, scene: "office_day", label: "patawarin", frame: cu(O_NILO, 1.4, 0.04), fx: { spot: [1, 1] }, cast: [nilo(O_NILO, { expr: "eyes_closed_relief" })] },
  { t: 180.03, scene: "office_day", label: "hangganan", transition: "jump_cut", frame: { ...cu(O_NILO, 1.4, 0, 0.3), angleType: "push_in_escalation" }, fx: { spot: [1, 1] }, cast: [nilo(O_NILO, { expr: "dot_blank" })] },
  { t: 182.3, scene: "street_dawn", label: "flashback_bilao_kanal_2", transition: "flash_cut", transitionFrames: 3, frame: insert(ST_KANAL_BILAO, add(ST_KANAL_BILAO, [-0.1, 0.55, 1.1]), add(ST_KANAL_BILAO, [-0.05, 0.4, 0.8]), 36), fx: { bilao: "landed", flashback: true }, cast: [] },
  { t: 185.29, scene: "stall_day", label: "puno_na_ang_hapag", transition: "zoom_transition", transitionFrames: 7, cutSfx: "ding", frame: track([1.6, 1.25, 2.6], [1.9, 2.4, 4.6], [-0.2, 1.2, -1.2], [0.4, 1.4, -1.0], 40, "wide_establish", 6), cast: [nilo(ST_STALL, { expr: "warm_smile", prop: "bilao_puto" }), ...queue(6)] },
];

const toFrame = (t: number) => Math.round(t * FPS);

export const PUTO_SHOTS: PutoShot[] = SPECS.map((sp, i) => {
  const a = toFrame(sp.t);
  const b = i + 1 < SPECS.length ? toFrame(SPECS[i + 1].t) : TOTAL_FRAMES;
  const shot: PutoShot = {
    id: i + 1,
    a,
    b,
    scene: sp.scene,
    ...sp.frame,
    label: sp.label,
    cast: sp.cast,
    fx: sp.fx,
  };
  if (sp.transition) shot.transition = sp.transition;
  if (sp.transitionFrames) shot.transitionFrames = sp.transitionFrames;
  if (sp.cutSfx) shot.cutSfx = sp.cutSfx;
  if (sp.shake) shot.shakeFrames = sp.shake;
  return shot;
});

export const SHOTS = PUTO_SHOTS;
export const FLASH_FRAMES = [toFrame(34.96), toFrame(164.59)];

/** Frame-locked story SFX (names map to templates/audio/sfx.py categories). */
export const SFX_EVENTS: Record<string, number> = {
  POP_HOOK_KALAHATI: toFrame(2.1),
  DING_PUTO_HOOK: toFrame(5.4),
  IMPACT_KUYA_THROW: toFrame(7.2),
  WHOOSH_BILAO_FLIGHT: toFrame(8.35),
  IMPACT_BILAO_KANAL: toFrame(9.25),
  CHIME_NANAY_MEMORY: toFrame(11.95),
  FOOTSTEP_LIZA_1: toFrame(15.6),
  FOOTSTEP_LIZA_2: toFrame(16.0),
  CLICK_STOVE_OFF: toFrame(29.2),
  IMPACT_GASUL_SHOUT: toFrame(29.95),
  IMPACT_UMALIS: toFrame(34.98),
  FOOTSTEP_LEAVE_1: toFrame(43.9),
  FOOTSTEP_LEAVE_2: toFrame(44.45),
  FOOTSTEP_LEAVE_3: toFrame(45.0),
  CLINK_PLATES: toFrame(58.4),
  CLINK_PLATES_2: toFrame(59.2),
  COIN_IPON: toFrame(66.3),
  DING_PWESTO_REVEAL: toFrame(68.6),
  PHONE_BUZZ_KUYA_MSG: toFrame(76.15),
  TYPING_POP_1: toFrame(76.9),
  TYPING_POP_2: toFrame(77.9),
  DING_SEEN: toFrame(79.7),
  DING_NAKILALA: toFrame(81.0),
  CLICK_RECORD: toFrame(87.0),
  POP_VIRAL_1: toFrame(88.6),
  POP_VIRAL_2: toFrame(89.2),
  POP_VIRAL_3: toFrame(89.7),
  PAID_STAMP_STORE_5: toFrame(93.3),
  PAID_STAMP_STORE_10: toFrame(94.2),
  PAID_STAMP_STORE_15: toFrame(95.1),
  CLICK_TV_ON: toFrame(100.4),
  PHONE_BUZZ_CALL: toFrame(102.9),
  CLICK_CALL_ACCEPT: toFrame(104.1),
  IMPACT_PARAMDAM: toFrame(110.55),
  FOOTSTEP_ENTER_1: toFrame(114.5),
  FOOTSTEP_ENTER_2: toFrame(115.1),
  POP_KAHON: toFrame(119.1),
  IMPACT_KALAHATI: toFrame(135.0),
  GOLD_SPARKLE_BILAO: toFrame(140.6),
  IMPACT_KANAL_FLASH: toFrame(145.15),
  IMPACT_NAMUTLA: toFrame(164.6),
  FOOTSTEP_EXIT_1: toFrame(166.0),
  FOOTSTEP_EXIT_2: toFrame(166.6),
  FOOTSTEP_EXIT_3: toFrame(167.2),
  IMPACT_KANAL_FINAL: toFrame(182.32),
  CTA_END_DING: toFrame(188.6),
};

/** Score sections (consumed by templates/audio/music.py via timeline.json["music_sections"]). */
export const MUSIC_SECTIONS: Array<[string, number, number]> = [
  ["hook", 0, 11.9],
  ["setup", 11.9, 29.9],
  ["conflict", 29.9, 52.95],
  ["body", 52.95, 80.8],
  ["twist", 80.8, 114.1],
  ["cliffhanger", 114.1, 164.6],
  ["payoff", 164.6, DURATION_S],
];
