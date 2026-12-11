// AmponKaLangShort: "Ampon Ka Lang" — 2:06 (126 s, 3,780 frames @ 30 fps, 66 shots, 720x1280) Tagalog Pinoy Clip.
// Pasiyam inheritance drama built on the TagalogPinoyClip v3 2D-in-3D pipeline:
//   - Armless 2D outlined cutouts (Carlo, Tito Boy, Paolo, Tita Nena, Aling Remy + 2 relatives) with floating props
//   - Sala (memorial frame, Lola's photo & candles, ₱1000 cash flight, memory-room flash), jalousie window (morning
//     marites + family GC), kitchen (silent witness), desk (hospital billing portal: blurred foreshadow -> rack-focus
//     receipt twist), stairs/front door (smart-gate panel revoke), night street (Fortuner stuck at gate + SMS cliffhanger)
//   - ZERO outlines on 3D environments; DOF + selective bloom + ACES via CinematicPostFX
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharacterRig2D } from "../characters/CharacterRig2D";
import { evaluateMicroAnim } from "../characters/poseSolver";
import { DialogueBeat, ExpressionName, LightShading2D } from "../characters/types";
import { ImpactTextFlash, KineticStamp, PopCaptions, TransitionOverlay } from "../overlays/OverlayLayer";
import { BillItem } from "../screens/diegeticScreens";
import { applyCameraState, DirectorShot, evaluateShotCamera } from "./cameraDirector";
import { buildBarangayStreetEnvironment } from "./environments/BarangayStreetEnv";
import { buildBarangayWindowEnvironment, WINDOW_SILL_Y } from "./environments/BarangayWindowEnv";
import { buildDeskComputerEnvironment } from "./environments/DeskComputerEnv";
import { buildFilipinoKitchenEnvironment } from "./environments/FilipinoKitchenEnv";
import { buildFilipinoLivingRoomEnvironment, SALA_CHAIR_SEAT_Y } from "./environments/FilipinoLivingRoomEnv";
import { buildStairsRouterEnvironment, STAIRS_TOP_Y } from "./environments/StairsRouterEnv";
import { createHeroPhone } from "./heroPhone";
import { createProceduralEnvMap } from "./pbrTextures";
import { CinematicPostFX } from "./postfx";
import {
  AMPON_CAPTION_LINES,
  AMPON_CAST,
  AMPON_DIALOGUE_BEATS,
  AMPON_SHOTS,
  AMPON_WORDS,
  FPS,
  HEIGHT,
  TOTAL_FRAMES,
  WIDTH,
} from "./amponStory";

export const AMPON_FRAMES = TOTAL_FRAMES;

function findShot(frame: number): DirectorShot {
  return AMPON_SHOTS.find((s) => frame >= s.a && frame < s.b) ?? AMPON_SHOTS[AMPON_SHOTS.length - 1];
}
const shotU = (shot: DirectorShot, frame: number) => (frame - shot.a) / Math.max(1, shot.b - shot.a);
const wordStart = (prefix: string, after = 0) => AMPON_WORDS.find((w) => w.s >= after && w.w.startsWith(prefix))?.s ?? -1;

const WARM: LightShading2D = {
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
const MONITOR_LIT: LightShading2D = {
  lightAngleDeg: 0,
  litColor: "#e4f3ff",
  shadowColor: "#2a2f45",
  headShadeStrength: 0.2,
  torsoShadeStrength: 0.36,
  rimColor: "#9fd3ff",
  rimStrength: 0.5,
  ambientTint: "#4b6a9a",
  ambientBlend: 0.05,
};
const MORNING: LightShading2D = {
  lightAngleDeg: -120,
  litColor: "#fff6e6",
  shadowColor: "#6b5a48",
  headShadeStrength: 0.12,
  torsoShadeStrength: 0.26,
  rimColor: "#fff1d6",
  rimStrength: 0.22,
  ambientTint: "#d8e6ff",
  ambientBlend: 0.03,
};
const COOL_NIGHT: LightShading2D = {
  lightAngleDeg: 90,
  litColor: "#cfe8ff",
  shadowColor: "#141d38",
  headShadeStrength: 0.24,
  torsoShadeStrength: 0.38,
  rimColor: "#60a5fa",
  rimStrength: 0.6,
  ambientTint: "#1e3a6e",
  ambientBlend: 0.08,
};
const STREET_WARM: LightShading2D = {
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

const HOSPITAL_ROWS: BillItem[] = [
  { label: "Dialysis", sublabel: "104 sessions • 2024–2026", amount: "₱291,200", paid: true },
  { label: "ICU confinement", sublabel: "Oct 2026", amount: "₱186,450", paid: true },
  { label: "Burol at libing", sublabel: "Funeral home", amount: "₱95,000", paid: true },
  { label: "Amilyar ng bahay", sublabel: "2026", amount: "₱11,380", paid: true },
];
const NENA_SMS = "Carlo, hindi ka ampon. Ako ang tunay mong nanay.";

/** Shared micro-anim helper bound to this episode's word list. */
function anim(frame: number, seed: number, speakerId?: string, beats?: DialogueBeat[]) {
  return evaluateMicroAnim(frame, FPS, { seed, speakerId, words: speakerId ? AMPON_WORDS : undefined, beats });
}

// -------------------------------------------------------------------------------------------------
// S1 SALA (+ off-room memory flash)
const SalaAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const b = useMemo(() => {
    const env = buildFilipinoLivingRoomEnvironment({
      memorial: { name: "Lola Ising Reyes", years: "1941 – 2026" },
      cashBill: "1000",
      clock: [8, 40],
    });
    const carlo = new CharacterRig2D(AMPON_CAST.carlo).setPosition(-1.55, 0, 0.35);
    const tito = new CharacterRig2D(AMPON_CAST.tito).setPosition(1.35, SALA_CHAIR_SEAT_Y + 0.04, -1.05);
    const paolo = new CharacterRig2D(AMPON_CAST.paolo).setPosition(0.45, 0, -0.85);
    const rel1 = new CharacterRig2D(AMPON_CAST.relative1).setPosition(-0.45, 0, -0.62);
    const rel2 = new CharacterRig2D(AMPON_CAST.relative2).setPosition(2.25, 0, -0.75);
    const phone = createHeroPhone();
    const root = new THREE.Group();
    root.add(env.group, carlo.group, tito.group, paolo.group, rel1.group, rel2.group, phone.group);
    return { env, carlo, tito, paolo, rel1, rel2, phone, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#2b1c14");
    scene.fog = new THREE.Fog("#3a2418", 9.5, 24);
    return () => {
      envMap.dispose();
      b.env.dispose();
      [b.carlo, b.tito, b.paolo, b.rel1, b.rel2].forEach((c) => c.dispose());
      b.phone.dispose();
    };
  }, [gl, scene, b]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);
  const u = shotU(shot, frame);
  const id = shot.id;
  const isMemory = shot.scene === "memory";

  b.env.setMemoryRoom(isMemory);
  b.env.setCandleFlicker(frame / FPS);
  b.env.setCashFlight(id === 12 ? Math.min(1.1, u * 1.35) : -1, 0.5, -0.82);

  // Hero phone: Tito's "ACCESS REVOKED" (#58)
  if (id === 58) {
    b.phone.setTransform([1.0, 1.35, -0.1], 1.0, 0, Math.sin(frame * 0.9) * 0.015);
    b.phone.setState(true, { mode: "access_revoked", timeSec: frame / FPS });
  } else {
    b.phone.setState(false);
  }

  const cA = anim(frame, 13, "narrator", AMPON_DIALOGUE_BEATS.carlo);
  const tA = anim(frame, 29, "tito", AMPON_DIALOGUE_BEATS.tito);
  const pA = anim(frame, 43, "paolo", AMPON_DIALOGUE_BEATS.paolo);
  const r1A = anim(frame, 61);
  const r2A = anim(frame, 67);

  const show = (ids: number[]) => !isMemory && !ids.includes(id);
  b.carlo.group.visible = show([2, 5, 6, 7, 9, 11, 12, 13, 30, 31, 49, 57, 58]);
  b.tito.group.visible = show([1, 3, 6, 10, 13, 15, 32, 44, 45]) && (id < 44 || id === 57);
  b.paolo.group.visible = show([1, 3, 10, 15, 29, 30, 31, 32, 44, 45, 46, 49, 57, 58]) && id < 44;
  b.rel1.group.visible = show([1, 3, 10, 15, 32, 44, 45]) && id < 44;
  b.rel2.group.visible = show([1, 3, 10, 15, 32, 44, 45]) && id < 44;

  // Carlo
  const carloExpr: ExpressionName =
    id === 1 || id === 3
      ? "dot_frown"
      : id === 8 || id === 10 || id === 15
      ? "downcast_sad"
      : id === 44 || id === 45
      ? "eyes_closed_relief"
      : id === 46
      ? "warm_smile"
      : "dot_blank";
  const bowing = id === 46 ? Math.sin(Math.min(1, u * 1.6) * Math.PI) : 0;
  b.carlo.update(
    cam,
    {
      pose: "idle_relaxed",
      heldProp: id === 8 ? "glass_tray" : id === 45 || id === 46 ? "duffel_bag" : "none",
      floatingPropOffset: id === 45 ? [0, 40 - Math.min(1, u * 2) * 60] : id === 8 ? [10, 18] : [0, 0],
      expression: carloExpr,
      phoneme: "rest",
      facing: id === 10 || id === 46 || id === 8 ? 1 : id === 29 ? 1 : 0,
      lookX: id === 10 ? 0.55 : id === 29 ? 0.4 : 0,
      lookY: id === 10 || id === 8 || id === 15 ? 0.4 : 0,
      headTiltDeg: cA.headTiltDeg * 0.5 + bowing * 14,
      torsoLeanDeg: cA.torsoLeanDeg * 0.4 + bowing * 9,
      breathOffset: cA.breathOffset,
      browBounce: id === 1 ? cA.browBounce : 0,
      blink: id === 10 ? u > 0.35 && u < 0.5 : cA.blink,
      boilFrame: frame,
      light: WARM,
    },
    b.env.keyLightPos
  );

  // Tito Boy (Lola's chair)
  const titoExpr: ExpressionName =
    id === 30 || id === 31
      ? "yell_teeth_bared"
      : id === 2
      ? "smug_grin"
      : id === 49
      ? "mock_laugh"
      : id === 57
      ? "worried_grimace"
      : id === 7 || id === 11 || id === 12
      ? "warm_smile"
      : id === 29
      ? "angry_furrow"
      : id >= 44
      ? "smug_grin"
      : tA.expressionOverride ?? "smug_grin";
  const titoTalking = [2, 11, 30, 31].includes(id);
  b.tito.update(
    cam,
    {
      pose: "sitting_bent_knees",
      heldProp: id === 12 || id === 30 || id === 31 ? "none" : id === 57 ? "smartphone" : "peso_1000",
      floatingPropOffset:
        id === 2 ? [-40, -30] : id === 49 ? [-20 + Math.sin(frame * 0.7) * 22, -24] : id === 57 ? [-10, -36] : [-22, -14],
      expression: titoExpr,
      phoneme: titoTalking ? tA.phoneme : id === 49 ? (Math.floor(frame / 4) % 2 ? "A" : "E") : "rest",
      facing: id === 7 || id === 11 || id === 12 ? -1 : id === 57 ? 0 : -1,
      lookX: id === 2 || id === 29 || id === 30 || id === 31 ? -0.55 : id === 57 ? 0 : -0.35,
      lookY: id === 57 ? 0.45 : 0,
      headTiltDeg: tA.headTiltDeg * 0.6,
      torsoLeanDeg: tA.torsoLeanDeg * 0.5 + (id === 2 ? -6 : 0),
      breathOffset: tA.breathOffset,
      browBounce: titoTalking ? tA.browBounce : id === 57 ? 0.6 : 0,
      blink: id === 57 ? false : tA.blink,
      anchorMode: "seat",
      boilFrame: frame,
      light: id === 57 ? { ...WARM, rimColor: "#7fb6ff", rimStrength: 0.4 } : WARM,
    },
    b.env.keyLightPos
  );

  // Paolo (beside the chair) — spinning car key, pockets the cash
  const keySpin = Math.sin(frame * 0.5) * 10;
  b.paolo.update(
    cam,
    {
      pose: "idle_relaxed",
      heldProp: id === 13 ? (u < 0.5 ? "peso_1000" : "none") : id === 12 ? "none" : "car_key",
      floatingPropOffset: id === 13 ? [0, Math.min(1, u * 2) * 70] : [keySpin, -10 + Math.cos(frame * 0.5) * 8],
      expression: id === 13 && u > 0.55 && u < 0.8 ? "skeptical_smirk" : "smug_grin",
      phoneme: "rest",
      facing: id === 7 || id === 12 ? 1 : 0,
      lookX: id === 7 ? 0.5 : 0,
      headTiltDeg: pA.headTiltDeg * 0.6,
      torsoLeanDeg: pA.torsoLeanDeg * 0.4,
      breathOffset: pA.breathOffset,
      blink: id === 13 && u > 0.55 && u < 0.8 ? true : pA.blink,
      boilFrame: frame,
      light: WARM,
    },
    b.env.keyLightPos
  );

  // Relatives: turned toward Paolo (#9), toward Carlo when he re-enters (#29)
  const relLookLeft = id === 29 || id === 46;
  b.rel1.update(
    cam,
    {
      pose: "idle_relaxed",
      expression: id === 29 ? "dot_frown" : id === 9 ? "warm_smile" : "dot_blank",
      facing: relLookLeft ? -1 : 1,
      lookX: relLookLeft ? -0.5 : 0.5,
      headTiltDeg: r1A.headTiltDeg * 0.5,
      breathOffset: r1A.breathOffset,
      blink: r1A.blink,
      boilFrame: frame,
      light: WARM,
    },
    b.env.keyLightPos
  );
  b.rel2.update(
    cam,
    {
      pose: "idle_relaxed",
      expression: id === 29 ? "dot_frown" : id === 9 ? "warm_smile" : "dot_blank",
      facing: -1,
      lookX: -0.5,
      headTiltDeg: r2A.headTiltDeg * 0.5,
      breathOffset: r2A.breathOffset,
      blink: r2A.blink,
      boilFrame: frame,
      light: WARM,
    },
    b.env.keyLightPos
  );

  return (
    <>
      <primitive object={b.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.45}
        bloomThreshold={1.2}
        bloomRadius={0.62}
        vignetteDarkness={isMemory ? 0.5 : 0.28}
      />
    </>
  );
};

// -------------------------------------------------------------------------------------------------
// S2 WINDOW (morning marites + family GC; night typing in Act 7)
const WindowAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();
  const id = shot.id;
  const day = id < 44;

  const b = useMemo(() => {
    const env = buildBarangayWindowEnvironment();
    const remy = new CharacterRig2D(AMPON_CAST.remy).setPosition(0, WINDOW_SILL_Y + 0.04, -0.28);
    const carlo = new CharacterRig2D(AMPON_CAST.carlo).setPosition(0.6, 0, 0.9);
    const phone = createHeroPhone();
    const root = new THREE.Group();
    root.add(env.group, remy.group, carlo.group, phone.group);
    return { env, remy, carlo, phone, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    return () => {
      envMap.dispose();
      b.env.dispose();
      b.remy.dispose();
      b.carlo.dispose();
      b.phone.dispose();
    };
  }, [gl, scene, b]);

  scene.background = new THREE.Color(day ? "#bcd6ee" : "#141928");
  scene.fog = day ? new THREE.Fog("#cfe0f0", 9, 30) : new THREE.Fog("#171c2b", 7.5, 22);
  b.env.setDaytime(day);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);
  const u = shotU(shot, frame);

  b.env.setPasserbyX(id === 26 ? -1.8 + u * 2.6 : -1.6);
  b.env.setTricycleX(id === 26 ? -4.5 + u * 8.0 : id === 22 ? 4.5 : null);

  if (id === 23) {
    b.phone.setTransform([0, 1.45, 1.3], 1.0, 0, -0.02);
    b.phone.setState(true, {
      mode: "group_chat",
      title: "GC ng Pamilya Reyes 🕯️",
      sender: "Tita Lorie",
      message: "Ampon pala si Carlo? 😳",
      reacts: Math.min(1, Math.max(0, (u - 0.2) * 1.6)),
    });
  } else if (id === 28) {
    b.phone.setTransform([0, 1.45, 1.3], 1.0, 0, 0.02);
    b.phone.setState(true, { mode: "lock_badge", count: Math.min(47, 38 + Math.floor(u * 30)), timeText: "7:42 AM" });
  } else {
    b.phone.setState(false);
  }

  const rA = anim(frame, 59, undefined, AMPON_DIALOGUE_BEATS.remy);
  b.remy.group.visible = ![22, 23, 26, 28].includes(id);
  const whisper = id === 25;
  b.remy.update(
    cam,
    {
      pose: "window_peek",
      heldProp: id === 25 || id === 50 ? "smartphone" : "none",
      floatingPropOffset: id === 50 ? [Math.sin(frame * 1.7) * 4, -24] : [-6, -30],
      expression: id === 50 ? "mock_laugh" : id === 24 ? "smug_grin" : "gossip_whisper",
      phoneme: whisper || id === 50 ? (["A", "E", "O", "M", "E"] as const)[Math.floor(frame / 3) % 5] : "rest",
      facing: id === 24 ? 1 : id === 25 ? -1 : 1,
      lookX: id === 24 ? 0.5 : id === 50 ? -0.1 : 0.2,
      lookY: id === 50 ? 0.5 : 0,
      headTiltDeg: rA.headTiltDeg * 0.55,
      torsoLeanDeg: rA.torsoLeanDeg * 0.45,
      breathOffset: rA.breathOffset,
      browBounce: id === 24 ? 0.8 : rA.browBounce,
      blink: rA.blink,
      anchorMode: "seat",
      boilFrame: frame,
      light: day ? MORNING : WARM,
    },
    b.env.keyLightPos
  );

  // Carlo crossing the room with the tray (#27): walks in, stops, glances at the window
  b.carlo.group.visible = id === 27;
  if (id === 27) {
    const walkU = Math.min(1, u / 0.6);
    b.carlo.setPosition(1.7 - walkU * 1.1, 0, 0.95);
    const walking = u < 0.6;
    b.carlo.update(
      cam,
      {
        pose: walking ? "walk_stride" : "idle_relaxed",
        heldProp: "glass_tray",
        floatingPropOffset: [0, 10],
        expression: walking ? "dot_blank" : "dot_frown",
        facing: walking ? -1 : -1,
        lookX: walking ? -0.3 : -0.6,
        walkPhase: walking ? (frame * 0.05) % 1 : 0,
        breathOffset: rA.breathOffset,
        boilFrame: frame,
        light: MORNING,
      },
      b.env.keyLightPos
    );
  }

  return (
    <>
      <primitive object={b.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={day ? 0.3 : 0.48}
        bloomThreshold={day ? 1.3 : 1.2}
        bloomRadius={0.6}
        vignetteDarkness={day ? 0.2 : 0.28}
      />
    </>
  );
};

// -------------------------------------------------------------------------------------------------
// S3 KITCHEN (Tita Nena, silent witness)
const KitchenAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();
  const b = useMemo(() => {
    const env = buildFilipinoKitchenEnvironment();
    const nena = new CharacterRig2D(AMPON_CAST.nena).setPosition(0, 0, -0.35);
    const root = new THREE.Group();
    root.add(env.group, nena.group);
    return { env, nena, root };
  }, []);
  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#2b1e15");
    scene.fog = new THREE.Fog("#362519", 8.0, 20);
    return () => {
      envMap.dispose();
      b.env.dispose();
      b.nena.dispose();
    };
  }, [gl, scene, b]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);
  const u = shotU(shot, frame);
  const nA = anim(frame, 71, undefined, AMPON_DIALOGUE_BEATS.nena);
  // Stirring stops dead at the shout (#33 first 25%), then she freezes
  const stir = shot.id === 33 && u < 0.25 ? Math.sin(frame * 0.6) * 16 : 0;
  b.nena.update(
    cam,
    {
      pose: "idle_relaxed",
      heldProp: "wooden_ladle",
      floatingPropOffset: [6 + stir, -12 + Math.abs(stir) * 0.3],
      expression: shot.id === 33 && u < 0.3 ? "dot_blank" : "downcast_sad",
      phoneme: "rest",
      facing: 0,
      lookX: shot.id === 33 ? -0.15 : 0,
      lookY: shot.id === 33 && u < 0.3 ? 0 : 0.55,
      headTiltDeg: -6 + nA.headTiltDeg * 0.3,
      torsoLeanDeg: 2,
      breathOffset: nA.breathOffset * (shot.id === 33 && u > 0.25 ? 0.3 : 1),
      blink: shot.id === 34 ? u > 0.6 && u < 0.7 : false,
      boilFrame: frame,
      light: WARM,
    },
    b.env.keyLightPos
  );

  return (
    <>
      <primitive object={b.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.4}
        bloomThreshold={1.22}
        bloomRadius={0.6}
        vignetteDarkness={0.3}
      />
    </>
  );
};

// -------------------------------------------------------------------------------------------------
// S4 DESK (hospital billing portal: blurred foreshadow in Act 3, rack-focus receipt twist in Act 6)
const DeskAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();
  const b = useMemo(() => {
    const env = buildDeskComputerEnvironment();
    const carlo = new CharacterRig2D(AMPON_CAST.carlo).setPosition(-0.78, 0.5, -0.12);
    const tito = new CharacterRig2D(AMPON_CAST.tito).setPosition(-1.42, 0, 0.48);
    // Simple wooden stool for Carlo (clean PBR, no outlines)
    const stool = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: "#5a3a22", roughness: 0.55 });
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), woodMat);
    seat.position.y = 0.47;
    seat.castShadow = true;
    stool.add(seat);
    for (let i = 0; i < 4; i++) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.46, 8), woodMat);
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      leg.position.set(Math.cos(ang) * 0.14, 0.23, Math.sin(ang) * 0.14);
      leg.castShadow = true;
      stool.add(leg);
    }
    stool.position.set(-0.78, 0, -0.18);
    const root = new THREE.Group();
    root.add(env.group, stool, carlo.group, tito.group);
    return { env, carlo, tito, root, woodMat, stool };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "desk_cool_screen");
    scene.environment = envMap;
    scene.background = new THREE.Color("#0d121d");
    scene.fog = new THREE.Fog("#101724", 6.5, 16);
    return () => {
      envMap.dispose();
      b.env.dispose();
      b.carlo.dispose();
      b.tito.dispose();
      b.woodMat.dispose();
    };
  }, [gl, scene, b]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);
  const id = shot.id;
  const u = shotU(shot, frame);

  // Portal state
  const act3 = id <= 21;
  const rack = id === 37 ? Math.max(0, 1 - u / 0.45) : 0; // 1 = fully defocused
  const paidCount =
    act3 || id === 36 ? 4 : id === 37 ? 0 : id >= 38 && id <= 41 ? id - 38 + (u > 0.25 ? 1 : 0) : 4;
  b.env.setScreenState({
    mode: "bills",
    bills: HOSPITAL_ROWS,
    title: "Hospital Billing Portal",
    headerRight: "ISABEL REYES • ACCT 0091-2241",
    subHeader: "Patient: ISABEL REYES  •  Payor: CARLO REYES",
    total: act3 || id === 36 || id >= 42 ? "₱584,030" : undefined,
    paidCount,
    highlightRow: id >= 38 && id <= 41 ? id - 38 : -1,
    blurPx: act3 || id === 36 ? 11 : rack * 11,
    screenBlurPx: id === 37 ? rack * 6 : 0,
  });

  const cA = anim(frame, 89, undefined, AMPON_DIALOGUE_BEATS.carlo);
  const tA = anim(frame, 31, "tito", AMPON_DIALOGUE_BEATS.tito);
  b.carlo.group.visible = ![17, 21, 37, 38, 39, 40, 41, 42].includes(id);
  b.carlo.update(
    cam,
    {
      pose: "sitting_bent_knees",
      expression: id === 43 ? (u > 0.55 ? "eyes_closed_relief" : "dot_blank") : id === 20 ? "dot_blank" : "dot_blank",
      phoneme: "rest",
      facing: 1,
      lookX: 0.6,
      lookY: 0.05,
      headTiltDeg: cA.headTiltDeg * 0.3,
      torsoLeanDeg: 3,
      breathOffset: cA.breathOffset,
      blink: cA.blink,
      anchorMode: "seat",
      boilFrame: frame,
      light: MONITOR_LIT,
    },
    b.env.keyLightPos
  );

  b.tito.group.visible = id === 18 || id === 19;
  b.tito.update(
    cam,
    {
      pose: "idle_relaxed",
      heldProp: "peso_1000",
      floatingPropOffset: [-30, -10],
      expression: id === 19 ? "skeptical_smirk" : "angry_furrow",
      phoneme: id === 19 ? tA.phoneme : "rest",
      facing: id === 19 ? 0 : 1,
      lookX: id === 19 ? 0.35 : 0.6,
      headTiltDeg: id === 19 ? tA.headTiltDeg * 0.6 + Math.sin(frame * 0.35) * 7 : 6,
      torsoLeanDeg: id === 18 ? 12 : tA.torsoLeanDeg * 0.5 + 4,
      breathOffset: tA.breathOffset,
      browBounce: tA.browBounce,
      blink: tA.blink,
      boilFrame: frame,
      light: { ...WARM, rimColor: "#9fd3ff", rimStrength: 0.35 },
    },
    b.env.keyLightPos
  );

  return (
    <>
      <primitive object={b.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.32}
        bloomThreshold={1.25}
        bloomRadius={0.55}
        vignetteDarkness={0.26}
      />
    </>
  );
};

// -------------------------------------------------------------------------------------------------
// S5 STAIRS + FRONT DOOR (smart-gate panel variant)
const StairsAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();
  const b = useMemo(() => {
    const env = buildStairsRouterEnvironment({ variant: "smart_gate" });
    const carlo = new CharacterRig2D(AMPON_CAST.carlo).setPosition(-2.35, STAIRS_TOP_Y, -1.05);
    const paolo = new CharacterRig2D(AMPON_CAST.paolo).setPosition(-0.15, 0, -0.75);
    const phone = createHeroPhone();
    const root = new THREE.Group();
    root.add(env.group, carlo.group, paolo.group, phone.group);
    return { env, carlo, paolo, phone, root };
  }, []);
  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#291b13");
    scene.fog = new THREE.Fog("#332116", 8.5, 22);
    return () => {
      envMap.dispose();
      b.env.dispose();
      b.carlo.dispose();
      b.paolo.dispose();
      b.phone.dispose();
    };
  }, [gl, scene, b]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);
  const id = shot.id;
  const u = shotU(shot, frame);

  // Panel LEDs: all green until #55, then die green -> red one by one
  // (thresholds match the ROUTER_LED_DIE_1..4 SFX ticks at 12/32/52/72% of #55)
  const leds = id < 55 ? 4 : id === 55 ? 4 - [0.12, 0.32, 0.52, 0.72].filter((t) => u >= t).length : 0;
  b.env.setRouterState({ plugPull: 0, activeLeds: leds });

  // Hero phone: SmartGate app (#53 floats up, #54 REVOKE tap)
  if (id === 53 || id === 54) {
    const rise = id === 53 ? Math.min(1, u * 2.2) : 1;
    b.phone.setTransform([1.9, 1.0 + rise * 0.3, -0.85], 1.0, 0, 0);
    const revoke = id === 54 ? (u < 0.45 ? 0 : Math.min(1, (u - 0.45) * 5)) : 0;
    b.phone.setState(true, { mode: "gate_app", revoke, tapPulse: id === 54 && u > 0.35 && u < 0.55 ? (u - 0.35) / 0.2 : 0 });
  } else {
    b.phone.setState(false);
  }

  // Carlo path
  let walking = false;
  if (id === 47) {
    b.carlo.setPosition(-2.1 + u * 1.2, STAIRS_TOP_Y * (1 - u * 0.75), -1.05);
    walking = true;
  } else if (id === 48) {
    b.carlo.setPosition(-0.9 + u * 0.15, STAIRS_TOP_Y * 0.25 * (1 - u), -1.05);
    walking = true;
  } else if (id === 51) {
    b.carlo.setPosition(1.35 + Math.min(1, u * 1.3) * 0.7, 0, -1.4);
    walking = u < 0.75;
  } else {
    b.carlo.setPosition(2.05, 0, -1.4);
  }
  b.carlo.group.visible = ![54, 55].includes(id);
  const cA = anim(frame, 97);
  b.carlo.update(
    cam,
    {
      pose: walking ? "walk_stride" : "idle_relaxed",
      heldProp: "duffel_bag",
      expression: id === 52 || id === 53 ? "dot_blank" : "warm_smile",
      phoneme: "rest",
      facing: id === 52 ? -1 : 1,
      lookX: id === 52 ? -0.7 : 0.2,
      lookY: id === 53 ? 0.4 : 0,
      walkPhase: walking ? (frame * 0.045) % 1 : 0,
      headTiltDeg: cA.headTiltDeg * 0.4,
      torsoLeanDeg: 0,
      breathOffset: cA.breathOffset,
      blink: cA.blink,
      boilFrame: frame,
      light: WARM,
    },
    b.env.keyLightPos
  );

  const pA = anim(frame, 43, "paolo", AMPON_DIALOGUE_BEATS.paolo);
  b.paolo.group.visible = id === 47 || id === 48;
  b.paolo.update(
    cam,
    {
      pose: "idle_relaxed",
      heldProp: "car_key",
      floatingPropOffset: [Math.sin(frame * 0.5) * 10, -10],
      expression: "mock_laugh",
      phoneme: id === 48 ? pA.phoneme : "rest",
      facing: -1,
      lookX: -0.4,
      lookY: -0.4,
      headTiltDeg: pA.headTiltDeg * 0.6 + (id === 48 ? 10 : 0),
      torsoLeanDeg: -8,
      breathOffset: pA.breathOffset,
      browBounce: pA.browBounce,
      blink: pA.blink,
      boilFrame: frame,
      light: WARM,
    },
    b.env.keyLightPos
  );

  return (
    <>
      <primitive object={b.root} dispose={null} />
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

// -------------------------------------------------------------------------------------------------
// S6 NIGHT STREET (Fortuner stuck at the gate; Tita Nena SMS cliffhanger; end card)
const StreetAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();
  const b = useMemo(() => {
    const env = buildBarangayStreetEnvironment();
    const carlo = new CharacterRig2D(AMPON_CAST.carlo).setPosition(0, 0.14, -0.2);
    const root = new THREE.Group();
    root.add(env.group, carlo.group);
    return { env, carlo, root };
  }, []);
  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "barangay_night");
    scene.environment = envMap;
    scene.background = new THREE.Color("#0b1022");
    scene.fog = new THREE.Fog("#101830", 8.0, 26);
    return () => {
      envMap.dispose();
      b.env.dispose();
      b.carlo.dispose();
    };
  }, [gl, scene, b]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);
  const id = shot.id;
  const u = shotU(shot, frame);

  const honk = id === 56 ? (Math.floor(frame / 5) % 3 === 0 ? 1 : 0.2) : 0;
  b.env.setGateScene(id === 56, honk);
  const phoneShot = [60, 61, 62, 64, 65].includes(id);
  b.env.setCoolPhoneMood(id >= 60);

  if (id === 60) {
    b.env.setPhoneState(true, { mode: "incoming", contactName: "Tita Nena", timeSec: frame / FPS });
  } else if (id === 61) {
    const chars = Math.max(1, Math.floor(Math.min(1, u * 1.15) * NENA_SMS.length));
    b.env.setPhoneState(true, {
      mode: "chat",
      contactName: "Tita Nena",
      visibleMessage: NENA_SMS.slice(0, chars),
      showTypingDots: false,
      timeSec: frame / FPS,
    });
  } else if (id === 62 || id === 64 || id === 65) {
    b.env.setPhoneState(true, {
      mode: "chat",
      contactName: "Tita Nena",
      visibleMessage: NENA_SMS,
      showTypingDots: id !== 62,
      timeSec: frame / FPS,
      highlightMessage: id === 62,
      whipOut: id === 65 ? Math.min(1, u * 1.6) : 0,
    });
  } else {
    b.env.setPhoneState(false);
  }

  b.carlo.group.visible = !phoneShot && id !== 56;
  const walking = id === 59;
  if (walking) b.carlo.setPosition(-0.7 + u * 0.7, 0.14, -0.2);
  else b.carlo.setPosition(0, 0.14, -0.2);
  const cA = anim(frame, 101, undefined, AMPON_DIALOGUE_BEATS.carlo);
  b.carlo.update(
    cam,
    {
      pose: id === 66 ? "hold_sign" : walking ? "walk_stride" : "idle_relaxed",
      heldProp: id === 66 ? "part2_sign" : "duffel_bag",
      floatingPropScale: id === 66 ? 1.15 : 1.0,
      floatingPropOffset: id === 66 ? [0, Math.max(0, 1 - u * 3) * 260] : [0, 0],
      expression: id === 63 ? "wide_shock" : id === 66 ? "dot_frown" : "dot_blank",
      phoneme: "rest",
      facing: walking ? 1 : 0,
      walkPhase: walking ? (frame * 0.045) % 1 : 0,
      headTiltDeg: cA.headTiltDeg * 0.45,
      torsoLeanDeg: id === 63 ? -4 : cA.torsoLeanDeg * 0.35,
      breathOffset: cA.breathOffset,
      blink: id === 63 ? false : cA.blink,
      boilFrame: frame,
      light: id >= 60 ? COOL_NIGHT : STREET_WARM,
    },
    b.env.keyLightPos
  );

  return (
    <>
      <primitive object={b.root} dispose={null} />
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

// -------------------------------------------------------------------------------------------------
// On-screen kinetic text (script "On-screen" column)
function stampFor(shot: DirectorShot, frame: number): { text: string; local: number; dur: number; color?: string; fontPx?: number; topPct?: number; rot?: number } | null {
  const local = frame - shot.a;
  const dur = shot.b - shot.a;
  switch (shot.id) {
    case 2: {
      const t = wordStart('"Ampon', 0);
      const f0 = Math.round(t * FPS);
      return { text: "AMPON KA LANG", local: frame - f0, dur: shot.b - f0, color: "#ffe678", fontPx: 82 };
    }
    case 3:
      return { text: "WALA KANG KARAPATAN", local, dur, color: "#ffffff", fontPx: 58, rot: 3 };
    case 12:
      return { text: "₱10,000", local: local - 6, dur: dur - 6, color: "#93c5fd", fontPx: 86, topPct: 20 };
    case 22:
      return { text: "KINABUKASAN", local, dur, color: "#ffffff", fontPx: 64, rot: 0, topPct: 12 };
    case 38:
      return { text: "DIALYSIS • 104 SESSIONS", local, dur, color: "#86efac", fontPx: 44, rot: 0, topPct: 12 };
    case 39:
      return { text: "ICU • OKT 2026", local, dur, color: "#86efac", fontPx: 50, rot: 0, topPct: 12 };
    case 40:
      return { text: "BUROL AT LIBING", local, dur, color: "#86efac", fontPx: 50, rot: 0, topPct: 12 };
    case 41:
      return { text: "AMILYAR NG BAHAY", local, dur, color: "#86efac", fontPx: 48, rot: 0, topPct: 12 };
    case 42:
      return { text: "TOTAL ₱584,030", local: local - 5, dur: dur - 5, color: "#4ade80", fontPx: 66, rot: -2, topPct: 14 };
    case 55:
      return { text: "REVOKED", local: local - 10, dur: dur - 10, color: "#f87171", fontPx: 78, rot: -5, topPct: 16 };
    default:
      return null;
  }
}

export const AmponKaLangShort: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = findShot(frame);
  const localFrame = frame - shot.a;
  const u = shotU(shot, frame);
  const stamp = stampFor(shot, frame);

  // Memory flash: desaturated & slightly warm-sepia; whip-pan: motion blur ramp into black
  const canvasFilter =
    shot.scene === "memory"
      ? "saturate(0.78) sepia(0.14) contrast(1.04)"
      : shot.id === 65
      ? `blur(${(u * u * 14).toFixed(1)}px)`
      : "none";

  return (
    <AbsoluteFill style={{ background: "#0b0e16" }}>
      <AbsoluteFill style={{ filter: canvasFilter }}>
        <ThreeCanvas
          width={WIDTH}
          height={HEIGHT}
          shadows="percentage"
          gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 38, near: 0.12, far: 160 }}
        >
          {(shot.scene === "sala" || shot.scene === "memory") && <SalaAct shot={shot} frame={frame} />}
          {shot.scene === "window" && <WindowAct shot={shot} frame={frame} />}
          {shot.scene === "kitchen" && <KitchenAct shot={shot} frame={frame} />}
          {shot.scene === "desk" && <DeskAct shot={shot} frame={frame} />}
          {shot.scene === "stairs" && <StairsAct shot={shot} frame={frame} />}
          {shot.scene === "street" && <StreetAct shot={shot} frame={frame} />}
        </ThreeCanvas>
      </AbsoluteFill>

      {shot.id === 65 && <AbsoluteFill style={{ background: "#000", opacity: Math.max(0, (u - 0.45) / 0.55) }} />}

      <TransitionOverlay transition={shot.transition} localFrame={localFrame} durationFrames={shot.transitionFrames ?? 6} />
      {stamp && (
        <KineticStamp
          text={stamp.text}
          localFrame={stamp.local}
          durationFrames={stamp.dur}
          color={stamp.color}
          fontPx={stamp.fontPx}
          topPct={stamp.topPct}
          rotateDeg={stamp.rot}
        />
      )}
      <ImpactTextFlash text="TUNAY NA INA" active={shot.id === 62} accentColor="#0a0a0a" background="#ffffff" strokeColor="none" />
      <PopCaptions beats={AMPON_CAPTION_LINES} mode="line" bottomPct={15.5} enabled={shot.id !== 62 && shot.id !== 66} />
    </AbsoluteFill>
  );
};
