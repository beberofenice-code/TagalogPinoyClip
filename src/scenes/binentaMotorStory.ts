// "Binenta ni Mama ang Motor Ko… Para sa Debut ng Pinsan Ko" — v3.0.0 formula episode
// (episodes/binenta_motor/SCRIPT_v3_binenta_motor.md). 1:53.5 (113.5 s, 3,405 frames @ 30 fps), 58 shots (~1.96 s/shot).
// Narrator: Jomar. Cast mapped onto the 6 PBR Filipino sets:
//   Jomar (protagonist rig) · Tita Weng (armchair under the aircon) · Princess (sofa) · Aling Bebeng (jalousie window)
//   · Mama (kitchen, silent witness). Payback = Jomar removes his Auto-Pay → Tita's Lights & Sounds booking DECLINED.
// Voice timings come from real ElevenLabs per-line alignment (src/scenes/episodes/binentaMotorVoice.ts).
import { CharacterAppearance, WordTiming } from "../characters/types";
import { CaptionBeat } from "../overlays/OverlayLayer";
import { BillItem } from "../screens/diegeticScreens";
import { DirectorShot } from "./cameraDirector";
import { PINOY_SHOTS } from "./pinoyClipStory";
import { VOICE_LINES, VOICE_WORDS } from "./episodes/binentaMotorVoice";

export const FPS = 30;
export const WIDTH = 720;
export const HEIGHT = 1280;
export const DURATION_S = 113.5;
export const TOTAL_FRAMES = 3405;

export const BM_CAST: Record<"jomar" | "tita_weng" | "princess" | "aling_bebeng" | "mama", CharacterAppearance> = {
  jomar: {
    id: "jomar",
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
  tita_weng: {
    id: "tita_weng",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.55,
    thickBrows: true,
    outfit: "daster_blouse",
    outfitColor: "#e0892b",
    outfitSecondary: "#a8541a",
    outfitAccent: "#ffe0a8",
    hair: "short_bob_mama",
    hairColor: "#2a1a14",
    eyewear: "forehead_sunglasses",
    sunglassTint: "#3b1c32",
    heightMeters: 1.64,
  },
  princess: {
    id: "princess",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.5,
    outfit: "casual_tshirt",
    outfitColor: "#ec6fa8",
    outfitSecondary: "#3a2a4a",
    outfitAccent: "#ffe4f0",
    hair: "short_bob_mama",
    hairColor: "#1a1418",
    heightMeters: 1.6,
  },
  aling_bebeng: {
    id: "aling_bebeng",
    armMode: "armless_floating",
    outlineBoilFps: 8,
    outlineBoilAmp: 1.55,
    outfit: "daster_blouse",
    outfitColor: "#4fa37f",
    outfitSecondary: "#2f6e52",
    outfitAccent: "#d5f5e3",
    hair: "short_bob_grey",
    hairColor: "#a6acb8",
    heightMeters: 1.62,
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

/** Reuse a calibrated camera move (position / look / fov / bokeh) from the template's 66-shot set. */
function cam(id: number) {
  const s = PINOY_SHOTS.find((x) => x.id === id)!;
  return {
    angleType: s.angleType,
    posFrom: s.posFrom,
    posTo: s.posTo,
    lookFrom: s.lookFrom,
    lookTo: s.lookTo,
    fov: s.fov,
    fovTo: s.fovTo,
    dutchDeg: s.dutchDeg,
    handheldAmp: s.handheldAmp,
    bokehStrength: s.bokehStrength,
    focusPoint: s.focusPoint,
  };
}

export const BM_SHOTS: DirectorShot[] = [
{ id: 1, a: 0, b: 30, scene: "sala", ...cam(1), label: "hook_wide_helmet" },
  { id: 2, a: 30, b: 108, scene: "sala", ...cam(2), label: "hook_cu_motor_gone" },
  { id: 3, a: 108, b: 186, scene: "sala", ...cam(3), transition: "jump_cut", label: "binenta_pala_ni_mama" },
  { id: 4, a: 186, b: 234, scene: "sala", ...cam(15), cutSfx: "ding", posFrom: [-1.18, 2.05, 0.5], posTo: [-1.18, 2.06, 0.22], lookFrom: [-1.18, 2.04, -2.21], lookTo: [-1.18, 2.06, -2.21], fov: 38, focusPoint: [-1.18, 2.08, -2.2], bokehStrength: 6, label: "debut_tarp_flash" },
  { id: 5, a: 234, b: 282, scene: "sala", ...cam(4), cutSfx: "pop", label: "alas_otso_clock" },
  { id: 6, a: 282, b: 336, scene: "sala", ...cam(12), label: "princess_sofa_aircon" },
  { id: 7, a: 336, b: 387, scene: "sala", ...cam(13), cutSfx: "pop", label: "princess_aircon_zoom" },
  { id: 8, a: 387, b: 438, scene: "sala", ...cam(15), cutSfx: "ding", posFrom: [-1.18, 2.05, 0.75], posTo: [-1.18, 2.05, 0.4], lookFrom: [-1.18, 2.04, -2.21], lookTo: [-1.18, 2.06, -2.21], fov: 38, focusPoint: [-1.18, 2.08, -2.2], bokehStrength: 6, label: "tarp_debut_wall" },
  { id: 9, a: 438, b: 489, scene: "sala", ...cam(16), label: "family_sala_wide" },
  { id: 10, a: 489, b: 540, scene: "sala", ...cam(18), label: "jomar_sa_pinto" },
  { id: 11, a: 540, b: 600, scene: "sala", ...cam(19), transition: "jump_cut", cutSfx: "pop", posFrom: [0.55, 1.2, 2.05], posTo: [0.55, 1.18, 1.72], lookFrom: [0.42, 1.08, 0.45], lookTo: [0.42, 1.06, 0.45], fov: 36, focusPoint: [0.4, 1.05, 0.45], bokehStrength: 12, label: "hawak_pa_helmet" },
  { id: 12, a: 600, b: 681, scene: "sala", ...cam(14), cutSfx: "pop", posFrom: [0.45, 1.4, 2.35], posTo: [-0.25, 1.38, 2.3], lookFrom: [1.3, 1.12, -1.05], lookTo: [-1.15, 0.98, -1.15], fov: 40, focusPoint: [0.1, 1.05, -1.1], bokehStrength: 5, label: "pambili_gown_cash" },
  { id: 13, a: 681, b: 729, scene: "sala", ...cam(8), cutSfx: "pop", label: "tita_raised_brow" },
  { id: 14, a: 729, b: 780, scene: "sala", ...cam(20), label: "princess_smug" },
  { id: 15, a: 780, b: 864, scene: "sala", ...cam(37), transition: "jump_cut", label: "ikaw_puro_cellphone" },
  { id: 16, a: 864, b: 915, scene: "sala", ...cam(16), cutSfx: "ding", label: "phone_wallet_green" },
  { id: 17, a: 915, b: 975, scene: "sala", ...cam(22), label: "sinilip_phone" },
  { id: 18, a: 975, b: 1047, scene: "sala", ...cam(23), transition: "jump_cut", label: "akala_naglalaro" },
  { id: 19, a: 1047, b: 1068, scene: "window", ...cam(24), cutSfx: "whoosh", label: "bebeng_appears" },
  { id: 20, a: 1068, b: 1134, scene: "window", ...cam(25), label: "bebeng_handheld" },
  { id: 21, a: 1134, b: 1170, scene: "window", ...cam(26), label: "bebeng_cu" },
  { id: 22, a: 1170, b: 1218, scene: "window", ...cam(27), label: "madamot_pala" },
  { id: 23, a: 1218, b: 1269, scene: "window", ...cam(26), cutSfx: "ding", label: "phone_gc_madamot" },
  { id: 24, a: 1269, b: 1275, scene: "window", ...cam(29), label: "doorframe_micro_flash" },
  { id: 25, a: 1275, b: 1362, scene: "window", ...cam(31), cutSfx: "pop", label: "buong_barangay" },
  { id: 26, a: 1362, b: 1428, scene: "sala", ...cam(32), transition: "shake_transition", transitionFrames: 8, label: "tita_utang_na_loob" },
  { id: 27, a: 1428, b: 1491, scene: "sala", ...cam(33), label: "tita_dusk_isolation" },
  { id: 28, a: 1491, b: 1557, scene: "kitchen", ...cam(34), cutSfx: "whoosh", label: "mama_kusina" },
  { id: 29, a: 1557, b: 1590, scene: "kitchen", ...cam(35), label: "mama_looking_down" },
  { id: 30, a: 1590, b: 1632, scene: "kitchen", ...cam(36), transition: "jump_cut", label: "hindi_makatingin" },
  { id: 31, a: 1632, b: 1710, scene: "desk", ...cam(38), label: "gcash_history_wide" },
  { id: 32, a: 1710, b: 1770, scene: "desk", ...cam(39), label: "row_meralco" },
  { id: 33, a: 1770, b: 1815, scene: "desk", ...cam(39), posFrom: [0.12, 1.26, 1.9], posTo: [0.06, 1.24, 1.7], label: "row_losartan" },
  { id: 34, a: 1815, b: 1884, scene: "desk", ...cam(39), label: "row_ambag_debut" },
  { id: 35, a: 1884, b: 1959, scene: "desk", ...cam(39), posFrom: [-0.1, 1.25, 1.85], posTo: [-0.04, 1.23, 1.66], label: "row_hulog_motor" },
  { id: 36, a: 1959, b: 2049, scene: "desk", ...cam(39), cutSfx: "ding", label: "row_utang_jomar_pa_rin" },
  { id: 37, a: 2049, b: 2100, scene: "sala", ...cam(41), label: "hindi_ako_nanumbat" },
  { id: 38, a: 2100, b: 2160, scene: "sala", ...cam(42), transition: "wipe", transitionFrames: 15, label: "ayokong_manumbat" },
  { id: 39, a: 2160, b: 2220, scene: "sala", ...cam(43), cutSfx: "pop", label: "ngumiti_na_lang" },
  { id: 40, a: 2220, b: 2250, scene: "stairs_router", ...cam(45), label: "nag_impake_bag" },
  { id: 41, a: 2250, b: 2298, scene: "stairs_router", ...cam(47), label: "bumaba_ng_hagdan" },
  { id: 42, a: 2298, b: 2370, scene: "sala", ...cam(48), cutSfx: "pop", label: "bye_walang_motor" },
  { id: 43, a: 2370, b: 2448, scene: "window", ...cam(26), cutSfx: "ding", label: "phone_gc_lumayas" },
  { id: 44, a: 2448, b: 2547, scene: "sala", ...cam(41), label: "phone_remove_autopay" },
  { id: 45, a: 2547, b: 2613, scene: "sala", ...cam(14), cutSfx: "pop", label: "phone_tita_declined" },
  { id: 46, a: 2613, b: 2664, scene: "sala", ...cam(54), posFrom: [0.45, 1.4, 2.7], posTo: [0.82, 1.38, 2.2], lookFrom: [1.3, 1.22, -1.05], lookTo: [1.33, 1.3, -1.05], focusPoint: [1.35, 1.25, -1.05], shakeFrames: [2615], label: "tita_ha_declined" },
  { id: 47, a: 2664, b: 2721, scene: "sala", ...cam(8), transition: "jump_cut", dutchDeg: 4, label: "lights_and_sounds_panic" },
  { id: 48, a: 2721, b: 2811, scene: "stairs_router", ...cam(57), label: "autopay_ko_pala" },
  { id: 49, a: 2811, b: 2859, scene: "street", ...cam(58), cutSfx: "whoosh", label: "night_street_kanto" },
  { id: 50, a: 2859, b: 2907, scene: "street", ...cam(59), shakeFrames: [2898], label: "nag_text_si_mama" },
  { id: 51, a: 2907, b: 2994, scene: "street", ...cam(60), label: "mama_sms_typing" },
  { id: 52, a: 2994, b: 3090, scene: "street", ...cam(61), label: "mama_sms_full" },
  { id: 53, a: 3090, b: 3099, scene: "street", ...cam(62), transition: "zoom_transition", transitionFrames: 5, label: "pati_ang_titulo_flash" },
  { id: 54, a: 3099, b: 3111, scene: "street", ...cam(63), label: "jomar_wide_shock" },
  { id: 55, a: 3111, b: 3159, scene: "street", ...cam(59), label: "anong_titulo" },
  { id: 56, a: 3159, b: 3309, scene: "street", ...cam(64), label: "mama_typing_cliffhanger" },
  { id: 57, a: 3309, b: 3314, scene: "street", ...cam(65), transition: "flash_cut", transitionFrames: 3, cutSfx: "ding", label: "sms_whip_away" },
  { id: 58, a: 3314, b: 3405, scene: "street", ...cam(66), label: "follow_for_part_2" },
];

export const SHOTS = BM_SHOTS;
export const FLASH_FRAMES = [3090, 3309];

// Per-episode score arc (parsed by export_timeline.mjs -> timeline.music_sections -> music.py)
export const MUSIC_SECTIONS = [
  ["hook", 0, 7.8],
  ["setup", 7.8, 34.9],
  ["conflict", 34.9, 54.4],
  ["twist", 54.4, 81.6],
  ["payback", 81.6, 93.7],
  ["cliffhanger", 93.7, 113.5],
];

// Frame-locked story SFX (names route to the sfx.py bank by keyword)
export const SFX_EVENTS: Record<string, number> = {
  POP_CASH_FLY: 612,
  DING_CASH_LAND: 654,
  IMPACT_TITA_SHOUT: 1362,
  PAID_STAMP_ROW_1: 1638,
  PAID_STAMP_ROW_2: 1653,
  PAID_STAMP_ROW_3: 1668,
  PAID_STAMP_ROW_4: 1683,
  PAID_STAMP_MERALCO: 1712,
  PAID_STAMP_LOSARTAN: 1772,
  PAID_STAMP_AMBAG: 1817,
  PAID_STAMP_HULOG: 1886,
  FOOTSTEP_STAIRS_1: 2258,
  FOOTSTEP_STAIRS_2: 2272,
  FOOTSTEP_STAIRS_3: 2286,
  FOOTSTEP_STAIRS_4: 2300,
  UNPLUG_CLICK: 2460,
  CLICK_REMOVE_AUTOPAY: 2495,
  POWER_DOWN_REVOKE_1: 2517,
  POWER_DOWN_REVOKE_2: 2529,
  PHONE_BUZZ_DECLINED: 2552,
  IMPACT_TITA_HA: 2615,
  PHONE_BUZZ_STREET: 2898,
  WHOOSH_MAMA_SMS: 2910,
  TYPING_POP_1: 2930,
  TYPING_POP_2: 2958,
  TYPING_POP_3: 2986,
  TYPING_POP_4: 3170,
  TYPING_POP_5: 3215,
  TYPING_POP_6: 3260,
  WHIP_AWAY_SWOOSH: 3307,
  CTA_PART2_DING: 3316,
};

export const MAMA_SMS = "Anak, patawad. Hindi lang motor mo. Pinirmahan ko rin ang titulo.";
export const IMPACT_TEXT = "PATI ANG TITULO";

export const GCASH_ROWS: BillItem[] = [
  { label: "Meralco Bill (Nov)", sublabel: "Kuryente ng bahay", amount: "₱3,480.00", paid: true },
  { label: "Maintenance ni Mama", sublabel: "Losartan · Gamot sa highblood", amount: "₱2,150.00", paid: true },
  { label: "Hulog Motor 14/24", sublabel: "Motor na binenta na", amount: "₱4,850.00", paid: true },
  { label: "Ambag sa Debut ni Princess", sublabel: "Padala kay Tita Weng", amount: "₱5,000.00", paid: true },
  { label: "Natitirang utang sa motor", sublabel: "10 hulog pa", amount: "₱48,500", paid: false, warn: "⚠ JOMAR PA RIN" },
];

// Lines Jomar says on camera (mouth moves); every other Jomar line is inner-voice narration.
const JOMAR_ON_CAM = new Set(["J01", "J02", "J18"]);

export const BM_WORDS: WordTiming[] = VOICE_WORDS.filter((w) => w.speaker !== "jomar" || JOMAR_ON_CAM.has(w.line)).map(
  (w) => ({ w: w.w, s: w.s, e: w.e, speaker: w.speaker, stress: /[!?]$/.test(w.w) || w.w.length >= 8 })
);

// Line captions: split each voice line into sentences (real word timings), break long sentences at the most
// balanced comma/ellipsis/word boundary, merge tiny fragments; dialogue gets quotes + yellow accent.
type VW = (typeof VOICE_WORDS)[number];
const MAX_CAP = 40;
function splitBalanced(ws: VW[]): VW[][] {
  const text = (a: VW[]) => a.map((w) => w.w).join(" ");
  if (text(ws).length <= MAX_CAP || ws.length < 3) return [ws];
  let best = 1;
  let bestScore = Infinity;
  for (let k = 1; k < ws.length; k++) {
    const l = text(ws.slice(0, k)).length;
    const r = text(ws.slice(k)).length;
    const punct = /[,…]$|\.\.\.$/.test(ws[k - 1].w) ? -8 : 0;
    const score = Math.abs(l - r) + punct;
    if (score < bestScore) {
      bestScore = score;
      best = k;
    }
  }
  return [...splitBalanced(ws.slice(0, best)), ...splitBalanced(ws.slice(best))];
}

export const BM_CAPTIONS: CaptionBeat[] = (() => {
  const out: CaptionBeat[] = [];
  for (const ln of VOICE_LINES) {
    const words = VOICE_WORDS.filter((w) => w.line === ln.id);
    const quoted = ln.speaker !== "jomar";
    // sentences
    const sentences: VW[][] = [];
    let cur: VW[] = [];
    for (const w of words) {
      cur.push(w);
      if (/[.!?]$/.test(w.w) && !/\.\.\.$/.test(w.w)) {
        sentences.push(cur);
        cur = [];
      }
    }
    if (cur.length) sentences.push(cur);
    // merge tiny sentences with the next one
    const merged: VW[][] = [];
    for (const sn of sentences) {
      const prev = merged[merged.length - 1];
      const len = (a: VW[]) => a.map((w) => w.w).join(" ").length;
      if (prev && (len(prev) < 16 || len(sn) < 10) && len(prev) + len(sn) + 1 <= MAX_CAP) prev.push(...sn);
      else merged.push([...sn]);
    }
    const chunks = merged.flatMap(splitBalanced);
    chunks.forEach((c, i) => {
      const text = c.map((w) => w.w).join(" ");
      const last = i === chunks.length - 1;
      out.push({
        text: quoted ? `“${text}”` : text,
        s: c[0].s,
        e: last ? ln.e + 0.25 : chunks[i + 1][0].s - 0.02,
        accent: quoted,
      });
    });
  }
  for (let i = 0; i + 1 < out.length; i++) out[i].e = Math.min(out[i].e, out[i + 1].s - 0.02);
  return out;
})();
