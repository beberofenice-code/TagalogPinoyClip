// BinentaMotorShort — "Binenta ni Mama ang Motor Ko… Para sa Debut ng Pinsan Ko" (v3 formula, 1:53.5, 58 shots).
// Same 2D-in-3D grammar as PinoyClipShort: armless outlined cutout characters with floating props + 8 fps boil
// inside the clean PBR Filipino sets (ZERO environment outlines), live CanvasTexture screens, thin-lens bokeh,
// selective bloom and ACES. Story beats are driven by shot labels from binentaMotorStory.ts.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharacterRig2D } from "../characters/CharacterRig2D";
import { evaluateMicroAnim } from "../characters/poseSolver";
import { ExpressionName, HeldPropKind, LightShading2D } from "../characters/types";
import { ImpactTextFlash, PopCaptions, TransitionOverlay } from "../overlays/OverlayLayer";
import { createDebutTarpTexture, PhoneScreenState } from "../screens/diegeticScreens";
import { applyCameraState, DirectorShot, evaluateShotCamera } from "./cameraDirector";
import { buildBarangayStreetEnvironment } from "./environments/BarangayStreetEnv";
import { buildBarangayWindowEnvironment, WINDOW_SILL_Y } from "./environments/BarangayWindowEnv";
import { buildDeskComputerEnvironment } from "./environments/DeskComputerEnv";
import { buildFilipinoKitchenEnvironment } from "./environments/FilipinoKitchenEnv";
import {
  buildFilipinoLivingRoomEnvironment,
  SALA_CHAIR_SEAT_Y,
  SALA_SOFA_SEAT_Y,
} from "./environments/FilipinoLivingRoomEnv";
import { buildStairsRouterEnvironment, STAIRS_TOP_Y } from "./environments/StairsRouterEnv";
import { createHeroPhone } from "./heroPhone";
import { createProceduralEnvMap } from "./pbrTextures";
import { CinematicPostFX } from "./postfx";
import {
  BM_CAPTIONS,
  BM_CAST,
  BM_SHOTS,
  BM_WORDS,
  FPS,
  GCASH_ROWS,
  HEIGHT,
  IMPACT_TEXT,
  MAMA_SMS,
  TOTAL_FRAMES,
  WIDTH,
} from "./binentaMotorStory";

export const BINENTA_MOTOR_FRAMES = TOTAL_FRAMES;

function findShot(frame: number): DirectorShot {
  return BM_SHOTS.find((s) => frame >= s.a && frame < s.b) ?? BM_SHOTS[BM_SHOTS.length - 1];
}

const progress = (shot: DirectorShot, frame: number) => (frame - shot.a) / Math.max(1, shot.b - shot.a);
const shotIndex = (label: string) => BM_SHOTS.findIndex((s) => s.label === label);
const isBefore = (shot: DirectorShot, label: string) => BM_SHOTS.indexOf(shot) < shotIndex(label);

const WARM_HOME_LIGHT: LightShading2D = {
  lightAngleDeg: -108,
  litColor: "#ffe4be",
  shadowColor: "#5c3926",
  headShadeStrength: 0.14,
  torsoShadeStrength: 0.3,
  rimColor: "#ffb86c",
  rimStrength: 0.28,
  ambientTint: "#ff9b42",
  ambientBlend: 0.04,
};

/** Phone that fills `fill` of the frame height at distance `dist` (camera-locked insert). */
function phoneScaleFor(cam: THREE.PerspectiveCamera, dist: number, fill: number) {
  const frameH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  return (fill * frameH) / 0.86;
}

const PHONE_DIST = 0.9;

// ───────────────────────────────────────────── SALA ─────────────────────────────────────────────
const SalaAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildFilipinoLivingRoomEnvironment({ wallArtTexture: createDebutTarpTexture() });
    const jomar = new CharacterRig2D(BM_CAST.jomar).setPosition(0.28, 0, 0.45);
    const tita = new CharacterRig2D(BM_CAST.tita_weng).setPosition(1.35, SALA_CHAIR_SEAT_Y + 0.04, -1.05);
    const princess = new CharacterRig2D(BM_CAST.princess).setPosition(-1.22, SALA_SOFA_SEAT_Y + 0.02, -1.15);
    const jomarPhone = createHeroPhone("#151820");
    const titaPhone = createHeroPhone("#c99a8a");
    const root = new THREE.Group();
    root.add(env.group, jomar.group, tita.group, princess.group, jomarPhone.group, titaPhone.group);
    return { env, jomar, tita, princess, jomarPhone, titaPhone, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#2b1c14");
    scene.fog = new THREE.Fog("#3a2418", 9.5, 24);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.jomar.dispose();
      bundle.tita.dispose();
      bundle.princess.dispose();
      bundle.jomarPhone.dispose();
      bundle.titaPhone.dispose();
    };
  }, [gl, scene, bundle]);

  const L = shot.label ?? "";
  const u = progress(shot, frame);
  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  // Tita hands Princess the gown money: cash flies chair -> sofa
  bundle.env.setCashFlight(L === "pambili_gown_cash" ? Math.max(0, (u - 0.12) / 0.8) : -1);
  bundle.env.setRemoteHero(false);
  bundle.env.setDuskBackdrop(L === "tita_dusk_isolation");

  // ── Phone inserts (camera-locked hero phone, room falls into bokeh) ──
  let phoneFocus = -1;
  bundle.jomarPhone.hide();
  bundle.titaPhone.hide();
  if (L === "phone_wallet_green" || L === "phone_remove_autopay") {
    const state: PhoneScreenState =
      L === "phone_wallet_green"
        ? { mode: "wallet", timeSec: frame / FPS }
        : { mode: "autopay", tap: u >= 0.7 ? 1 : Math.max(0, (u - 0.25) / 0.45) };
    const dist = PHONE_DIST - u * 0.06;
    bundle.jomarPhone.showInFront(cam, state, {
      dist,
      offset: [0, -0.005],
      rollDeg: -3 + Math.sin(frame * 0.07) * 0.6,
      yawDeg: 4,
      scale: phoneScaleFor(cam, dist, 0.72),
    });
    phoneFocus = dist;
  } else if (L === "phone_tita_declined") {
    const dist = PHONE_DIST - u * 0.05;
    const jitter = u < 0.25 ? Math.sin(frame * 2.3) * 0.004 : 0;
    bundle.titaPhone.showInFront(
      cam,
      { mode: "declined", timeSec: frame / FPS },
      { dist, offset: [jitter, 0], rollDeg: 4, yawDeg: -5, scale: phoneScaleFor(cam, dist, 0.72) }
    );
    phoneFocus = dist;
  }

  const jAnim = evaluateMicroAnim(frame, FPS, { seed: 13, speakerId: "jomar", words: BM_WORDS });
  const tAnim = evaluateMicroAnim(frame, FPS, { seed: 29, speakerId: "tita_weng", words: BM_WORDS });
  const pAnim = evaluateMicroAnim(frame, FPS, { seed: 43, speakerId: "princess", words: BM_WORDS });

  const isDusk = L === "tita_dusk_isolation";
  const charLight: LightShading2D = isDusk
    ? { ...WARM_HOME_LIGHT, shadowColor: "#46235c", rimColor: "#ff7a8a", rimStrength: 0.58, ambientTint: "#703268", ambientBlend: 0.08 }
    : L === "akala_naglalaro" || L === "ayokong_manumbat" || L === "ngumiti_na_lang"
    ? { ...WARM_HOME_LIGHT, ambientBlend: 0.01, rimStrength: 0.14 }
    : WARM_HOME_LIGHT;

  // ── Jomar ──
  const jomarGone = !isBefore(shot, "bye_walang_motor") && L !== "phone_remove_autopay";
  const hideJomar =
    jomarGone ||
    [
      "debut_tarp_flash",
      "pambili_gown_cash",
      "princess_sofa_aircon",
      "princess_aircon_zoom",
      "tarp_debut_wall",
      "tita_raised_brow",
      "princess_smug",
      "ikaw_puro_cellphone",
      "tita_utang_na_loob",
      "tita_dusk_isolation",
    ].includes(L);
  bundle.jomar.group.visible = !hideJomar;
  const jomarProp: HeldPropKind = isBefore(shot, "bebeng_appears")
    ? "motor_helmet"
    : !isBefore(shot, "ngumiti_na_lang")
    ? "duffel_bag"
    : "none";
  const jomarExpr: ExpressionName =
    L === "ngumiti_na_lang"
      ? frame >= shot.a + 12
        ? "eyes_closed_relief"
        : "dot_frown"
      : L === "hook_cu_motor_gone" || L === "binenta_pala_ni_mama" || L === "akala_naglalaro"
      ? "dot_frown"
      : L === "hindi_ako_nanumbat" || L === "ayokong_manumbat"
      ? "downcast_sad"
      : L === "phone_remove_autopay"
      ? "warm_smile"
      : "dot_blank";
  bundle.jomar.update(
    cam,
    {
      pose: "idle_relaxed",
      heldProp: jomarProp,
      expression: jomarExpr,
      phoneme: jAnim.phoneme,
      facing: L === "family_sala_wide" || L === "pambili_gown_cash" ? 1 : 0,
      lookX: L === "family_sala_wide" ? 0.3 : 0,
      headTiltDeg: jAnim.headTiltDeg * 0.55 + (L === "ayokong_manumbat" ? -5 : 0),
      torsoLeanDeg: jAnim.torsoLeanDeg * 0.5,
      breathOffset: jAnim.breathOffset,
      browBounce: jAnim.browBounce,
      blink: jomarExpr === "eyes_closed_relief" ? false : jAnim.blink,
      boilFrame: frame,
      light: charLight,
    },
    bundle.env.keyLightPos
  );

  // ── Tita Weng (armchair under the aircon) ──
  const titaJumped = L === "tita_ha_declined" || L === "lights_and_sounds_panic";
  bundle.tita.setPosition(1.35, titaJumped ? 0.04 : SALA_CHAIR_SEAT_Y + 0.04, -1.05);
  const act8 = !isBefore(shot, "phone_tita_declined");
  const titaExpr: ExpressionName = act8
    ? "wide_shock"
    : L === "tita_utang_na_loob" || isDusk
    ? "yell_teeth_bared"
    : L === "pambili_gown_cash"
    ? "warm_smile"
    : L === "tita_raised_brow" || L === "ikaw_puro_cellphone" || L === "family_sala_wide"
    ? "angry_furrow"
    : "smug_grin";
  const titaProp: HeldPropKind =
    L === "pambili_gown_cash" ? (u < 0.15 ? "peso_bills" : "none") : act8 ? "smartphone" : "none";
  bundle.tita.update(
    cam,
    {
      pose: L === "tita_ha_declined" ? "jump_shock" : titaJumped ? "idle_relaxed" : "sitting_bent_knees",
      heldProp: titaProp,
      floatingPropOffset: [-25, -18],
      expression: titaExpr,
      phoneme: tAnim.phoneme,
      facing: -1,
      lookX: L === "pambili_gown_cash" ? -0.4 : -0.1,
      headTiltDeg: tAnim.headTiltDeg * 0.6 + (L === "tita_raised_brow" ? 6 : 0),
      torsoLeanDeg: tAnim.torsoLeanDeg * 0.5,
      breathOffset: tAnim.breathOffset,
      browBounce: L === "tita_raised_brow" ? 1 : tAnim.browBounce,
      blink: tAnim.blink,
      anchorMode: titaJumped ? "feet" : "seat",
      boilFrame: frame,
      light: charLight,
    },
    bundle.env.keyLightPos
  );

  // ── Princess (sofa, tapat ng aircon) ──
  bundle.princess.group.visible = !isDusk;
  const cashLanded = L === "pambili_gown_cash" && u > 0.85;
  const princessExpr: ExpressionName =
    L === "bye_walang_motor" ? "mock_laugh" : act8 ? "wide_shock" : "smug_grin";
  bundle.princess.update(
    cam,
    {
      pose: "lying_sofa",
      heldProp: cashLanded ? "peso_bills" : "smartphone",
      floatingPropOffset: [0, 0],
      expression: princessExpr,
      phoneme: pAnim.phoneme,
      facing: 1,
      lookX: 0.3,
      headTiltDeg: pAnim.headTiltDeg * 0.55 + (L === "bye_walang_motor" ? 8 : 0),
      torsoLeanDeg: pAnim.torsoLeanDeg * 0.4,
      breathOffset: pAnim.breathOffset,
      browBounce: pAnim.browBounce,
      blink: pAnim.blink,
      anchorMode: "seat",
      boilFrame: frame,
      light: charLight,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX
        focusDistance={phoneFocus > 0 ? phoneFocus : camEval.focusDistance}
        bokehStrength={phoneFocus > 0 ? Math.max(camEval.bokehStrength, 12) : camEval.bokehStrength}
        bloomIntensity={0.45}
        bloomThreshold={1.2}
        bloomRadius={0.62}
        vignetteDarkness={0.26}
      />
    </>
  );
};

// ───────────────────────────────────────────── WINDOW ─────────────────────────────────────────────
const WindowAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildBarangayWindowEnvironment();
    const bebeng = new CharacterRig2D(BM_CAST.aling_bebeng).setPosition(0, WINDOW_SILL_Y + 0.04, -0.28);
    const phone = createHeroPhone("#2a2f3a");
    const root = new THREE.Group();
    root.add(env.group, bebeng.group, phone.group);
    return { env, bebeng, phone, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#141928");
    scene.fog = new THREE.Fog("#171c2b", 7.5, 22);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.bebeng.dispose();
      bundle.phone.dispose();
    };
  }, [gl, scene, bundle]);

  const L = shot.label ?? "";
  const u = progress(shot, frame);
  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  bundle.env.setPasserbyX(L === "buong_barangay" ? -1.8 + u * 2.2 : -1.8);

  let phoneFocus = -1;
  bundle.phone.hide();
  if (L === "phone_gc_madamot" || L === "phone_gc_lumayas") {
    const msg = L === "phone_gc_madamot" ? "Si Jomar madamot pala 😬" : "Lumayas na si Jomar 🤭";
    const typed = Math.max(3, Math.floor(Math.min(1, u * 1.9) * [...msg].length));
    const dist = PHONE_DIST - u * 0.06;
    bundle.phone.showInFront(
      cam,
      {
        mode: "chat",
        contactName: "GC ng Pamilya",
        senderLabel: "Bebeng",
        visibleMessage: [...msg].slice(0, typed).join(""),
        showTypingDots: false,
        timeSec: frame / FPS,
        statusText: "● 14 members",
        replyHint: "Mag-message sa GC...",
        timeLabel: L === "phone_gc_madamot" ? "Ngayon · 8:09 PM" : "Ngayon · 8:20 PM",
        avatarColor: "#F59E0B",
      },
      { dist, rollDeg: 3, yawDeg: -4, scale: phoneScaleFor(cam, dist, 0.72) }
    );
    phoneFocus = dist;
  }

  const bAnim = evaluateMicroAnim(frame, FPS, { seed: 59, speakerId: "aling_bebeng", words: BM_WORDS });
  const texting = L === "phone_gc_madamot" || L === "phone_gc_lumayas";
  bundle.bebeng.group.visible = L !== "doorframe_micro_flash" && L !== "buong_barangay";
  bundle.bebeng.update(
    cam,
    {
      pose: "window_peek",
      heldProp: texting ? "smartphone" : "none",
      floatingPropOffset: [0, -24],
      expression: L === "phone_gc_lumayas" ? "mock_laugh" : "gossip_whisper",
      phoneme: bAnim.phoneme,
      facing: L === "madamot_pala" ? -1 : 1,
      lookX: L === "madamot_pala" ? -0.45 : 0.35,
      headTiltDeg: bAnim.headTiltDeg * 0.55,
      torsoLeanDeg: bAnim.torsoLeanDeg * 0.45,
      breathOffset: bAnim.breathOffset,
      browBounce: bAnim.browBounce,
      blink: bAnim.blink,
      anchorMode: "seat",
      boilFrame: frame,
      light: WARM_HOME_LIGHT,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX
        focusDistance={phoneFocus > 0 ? phoneFocus : camEval.focusDistance}
        bokehStrength={phoneFocus > 0 ? Math.max(camEval.bokehStrength, 12) : camEval.bokehStrength}
        bloomIntensity={0.48}
        bloomThreshold={1.2}
        bloomRadius={0.62}
        vignetteDarkness={0.28}
      />
    </>
  );
};

// ───────────────────────────────────────────── KITCHEN ─────────────────────────────────────────────
const KitchenAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildFilipinoKitchenEnvironment();
    const mama = new CharacterRig2D(BM_CAST.mama).setPosition(0, 0, -0.35);
    const root = new THREE.Group();
    root.add(env.group, mama.group);
    return { env, mama, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#2b1e15");
    scene.fog = new THREE.Fog("#362519", 8.0, 20);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.mama.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);
  const mAnim = evaluateMicroAnim(frame, FPS, { seed: 71 });

  bundle.mama.update(
    cam,
    {
      pose: "idle_relaxed",
      heldProp: "wooden_ladle",
      floatingPropOffset: [6, -12],
      expression: "downcast_sad",
      phoneme: "rest",
      facing: 0,
      lookY: 0.45,
      headTiltDeg: -6 + mAnim.headTiltDeg * 0.3,
      torsoLeanDeg: 2,
      breathOffset: mAnim.breathOffset,
      blink: false,
      boilFrame: frame,
      light: WARM_HOME_LIGHT,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.4}
        bloomThreshold={1.22}
        bloomRadius={0.6}
        vignetteDarkness={0.28}
      />
    </>
  );
};

// ───────────────────────────────────────────── DESK (GCash history) ─────────────────────────────────────────────
const ROW_FOR: Record<string, number> = {
  row_meralco: 0,
  row_losartan: 1,
  row_hulog_motor: 2,
  row_ambag_debut: 3,
  row_utang_jomar_pa_rin: 4,
};

const DeskAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildDeskComputerEnvironment();
    const root = new THREE.Group();
    root.add(env.group);
    return { env, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "desk_cool_screen");
    scene.environment = envMap;
    scene.background = new THREE.Color("#0d121d");
    scene.fog = new THREE.Fog("#101724", 6.5, 16);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  const L = shot.label ?? "";
  const paidCount =
    L === "gcash_history_wide" ? Math.max(0, Math.min(5, Math.floor((frame - shot.a - 6) / 15) + 1)) : 5;
  bundle.env.setScreenState({
    mode: "bills",
    paidCount,
    highlightRow: ROW_FOR[L] ?? -1,
    bills: GCASH_ROWS,
    title: "GCash History",
    tag: "PADALA NI JOMAR · 2026",
  });

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.35}
        bloomThreshold={1.25}
        bloomRadius={0.55}
        vignetteDarkness={0.24}
      />
    </>
  );
};

// ───────────────────────────────────────────── STAIRS ─────────────────────────────────────────────
const StairsAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildStairsRouterEnvironment();
    const jomar = new CharacterRig2D(BM_CAST.jomar).setPosition(-2.35, STAIRS_TOP_Y, -1.05);
    const root = new THREE.Group();
    root.add(env.group, jomar.group);
    return { env, jomar, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#291b13");
    scene.fog = new THREE.Fog("#332116", 8.5, 22);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.jomar.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  const L = shot.label ?? "";
  const u = progress(shot, frame);
  bundle.env.setRouterState({ plugPull: 0, activeLeds: 4 });

  if (L === "nag_impake_bag") bundle.jomar.setPosition(-2.35, STAIRS_TOP_Y, -1.05);
  else if (L === "bumaba_ng_hagdan") bundle.jomar.setPosition(-1.75 + u * 1.35, STAIRS_TOP_Y * (1 - u), -1.05);
  else if (L === "autopay_ko_pala") bundle.jomar.setPosition(2.38 + u * 0.32, 0, -1.35 - u * 0.25);

  const anim = evaluateMicroAnim(frame, FPS, { seed: 89 });
  const walking = L !== "nag_impake_bag";
  bundle.jomar.update(
    cam,
    {
      pose: walking ? "walk_stride" : "idle_relaxed",
      heldProp: "duffel_bag",
      expression: L === "autopay_ko_pala" ? "warm_smile" : "eyes_closed_relief",
      phoneme: "rest",
      facing: 1,
      walkPhase: walking ? (frame * 0.045) % 1 : 0,
      headTiltDeg: anim.headTiltDeg * 0.4,
      torsoLeanDeg: 0,
      breathOffset: anim.breathOffset,
      blink: false,
      boilFrame: frame,
      light: WARM_HOME_LIGHT,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.55}
        bloomThreshold={1.18}
        bloomRadius={0.64}
        vignetteDarkness={0.28}
      />
    </>
  );
};

// ───────────────────────────────────────────── NIGHT STREET ─────────────────────────────────────────────
const SMS_LABELS = ["mama_sms_typing", "mama_sms_full", "pati_ang_titulo_flash", "mama_typing_cliffhanger", "sms_whip_away"];

const StreetAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildBarangayStreetEnvironment();
    const jomar = new CharacterRig2D(BM_CAST.jomar).setPosition(0, 0.14, -0.2);
    const root = new THREE.Group();
    root.add(env.group, jomar.group);
    return { env, jomar, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "barangay_night");
    scene.environment = envMap;
    scene.background = new THREE.Color("#0b1022");
    scene.fog = new THREE.Fog("#101830", 8.0, 26);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.jomar.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  const L = shot.label ?? "";
  const u = progress(shot, frame);
  const isPhoneInsert = SMS_LABELS.includes(L);
  const isCool = isPhoneInsert || L === "jomar_wide_shock" || L === "anong_titulo";
  bundle.env.setCoolPhoneMood(isCool);
  // Fit the hero SMS phone to ~74% of frame height whatever the camera distance (keeps Mama's text readable)
  const phonePos = new THREE.Vector3(0, 1.4, 1.35);
  bundle.env.setPhoneTransform([phonePos.x, phonePos.y, phonePos.z], phoneScaleFor(cam, cam.position.distanceTo(phonePos), 0.74));

  const base = {
    mode: "chat" as const,
    contactName: "Mama",
    showTypingDots: false,
    timeSec: frame / FPS,
    timeLabel: "Ngayon · 8:32 PM",
  };
  if (L === "mama_sms_typing") {
    const chars = Math.max(4, Math.floor(Math.min(1, u * 1.15) * MAMA_SMS.length));
    bundle.env.setPhoneState(true, { ...base, visibleMessage: MAMA_SMS.slice(0, chars) });
  } else if (L === "mama_sms_full" || L === "pati_ang_titulo_flash") {
    bundle.env.setPhoneState(true, { ...base, visibleMessage: MAMA_SMS, highlightMessage: L === "pati_ang_titulo_flash" });
  } else if (L === "mama_typing_cliffhanger") {
    bundle.env.setPhoneState(true, { ...base, visibleMessage: MAMA_SMS, showTypingDots: true });
  } else if (L === "sms_whip_away") {
    bundle.env.setPhoneState(true, { ...base, visibleMessage: MAMA_SMS, showTypingDots: true, whipOut: Math.min(1, u * 1.4) });
  } else {
    bundle.env.setPhoneState(false);
  }

  bundle.jomar.group.visible = !isPhoneInsert;
  const jAnim = evaluateMicroAnim(frame, FPS, { seed: 101, speakerId: "jomar", words: BM_WORDS });

  const streetLight: LightShading2D = isCool
    ? {
        lightAngleDeg: 90,
        litColor: "#cfe8ff",
        shadowColor: "#141d38",
        headShadeStrength: 0.24,
        torsoShadeStrength: 0.38,
        rimColor: "#60a5fa",
        rimStrength: 0.6,
        ambientTint: "#1e3a6e",
        ambientBlend: 0.08,
      }
    : {
        lightAngleDeg: -72,
        litColor: "#ffdca8",
        shadowColor: "#1a2038",
        headShadeStrength: 0.2,
        torsoShadeStrength: 0.34,
        rimColor: "#ffb85c",
        rimStrength: 0.45,
        ambientTint: "#1c2440",
        ambientBlend: 0.06,
      };

  const expr: ExpressionName =
    L === "jomar_wide_shock" ? "wide_shock" : L === "anong_titulo" ? "dot_frown" : L === "follow_for_part_2" ? "warm_smile" : "dot_blank";
  bundle.jomar.update(
    cam,
    {
      pose: L === "follow_for_part_2" ? "hold_sign" : "idle_relaxed",
      heldProp:
        L === "follow_for_part_2" ? "part2_sign" : L === "nag_text_si_mama" || L === "anong_titulo" ? "smartphone" : "duffel_bag",
      floatingPropScale: L === "follow_for_part_2" ? 1.15 : 1.0,
      expression: expr,
      phoneme: jAnim.phoneme,
      facing: 0,
      headTiltDeg: jAnim.headTiltDeg * 0.45 + (L === "anong_titulo" ? -6 : 0),
      torsoLeanDeg: jAnim.torsoLeanDeg * 0.35,
      breathOffset: jAnim.breathOffset,
      blink: L === "jomar_wide_shock" ? false : jAnim.blink,
      boilFrame: frame,
      light: streetLight,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.62}
        bloomThreshold={1.18}
        bloomRadius={0.68}
        vignetteDarkness={0.32}
      />
    </>
  );
};

export const BinentaMotorShort: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = findShot(frame);
  const localFrame = frame - shot.a;
  const impact = shot.label === "pati_ang_titulo_flash";

  return (
    <AbsoluteFill style={{ background: "#0b0e16" }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        shadows="percentage"
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 38, near: 0.15, far: 160 }}
      >
        {shot.scene === "sala" && <SalaAct shot={shot} frame={frame} />}
        {shot.scene === "window" && <WindowAct shot={shot} frame={frame} />}
        {shot.scene === "kitchen" && <KitchenAct shot={shot} frame={frame} />}
        {shot.scene === "desk" && <DeskAct shot={shot} frame={frame} />}
        {shot.scene === "stairs_router" && <StairsAct shot={shot} frame={frame} />}
        {shot.scene === "street" && <StreetAct shot={shot} frame={frame} />}
      </ThreeCanvas>

      <TransitionOverlay transition={shot.transition} localFrame={localFrame} durationFrames={shot.transitionFrames ?? 6} />
      <ImpactTextFlash text={IMPACT_TEXT} active={impact} accentColor="#fde047" />
      <PopCaptions beats={BM_CAPTIONS} mode="line" bottomPct={15.5} enabled={!impact} />
    </AbsoluteFill>
  );
};
