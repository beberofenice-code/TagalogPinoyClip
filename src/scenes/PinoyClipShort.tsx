// PinoyClipShort: Complete 2:05 (126s, 3,780 frames @ 30fps, 66 shots, 720x1280) Tagalog Pinoy Clip template.
// Built directly from the deep forensic breakdown of report.html:
//   - Armless 2D outlined cutout characters with floating props & subtle 8 fps hand-drawn outline boil
//   - 6 clean stylized PBR Filipino 3D sets (Sala, Window, Kitchen, Desk Computer, Stairs/Router, Night Street)
//   - 4 live code-animated 3D screens (Analytics Dashboard, 'Mga Bayarin' PAID list, Buffering, Mama's SMS)
//   - Thin-Lens Bokeh DOF + Selective HDR Bloom + ACES Filmic (ZERO outlines on 3D environments!)
//   - Shake/Wipe/Zoom/Flash transitions + line-by-line Tagalog captions + Part 2 retention CTA!
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharacterRig2D } from "../characters/CharacterRig2D";
import { evaluateMicroAnim } from "../characters/poseSolver";
import { ImpactTextFlash, PopCaptions, TransitionOverlay } from "../overlays/OverlayLayer";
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
import { createProceduralEnvMap } from "./pbrTextures";
import { CinematicPostFX } from "./postfx";
import {
  FPS,
  HEIGHT,
  PINOY_CAPTION_LINES,
  PINOY_CAST,
  PINOY_DIALOGUE_BEATS,
  PINOY_SHOTS,
  PINOY_WORDS,
  TOTAL_FRAMES,
  WIDTH,
} from "./pinoyClipStory";

export const PINOY_CLIP_FRAMES = TOTAL_FRAMES;

function findShot(frame: number): DirectorShot {
  return PINOY_SHOTS.find((s) => frame >= s.a && frame < s.b) ?? PINOY_SHOTS[PINOY_SHOTS.length - 1];
}

const WARM_HOME_LIGHT = {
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

const MAMA_FULL_SMS = "Anak, huwag kang lalayo. May hindi ka pa alam tungkol sa tatay mo.";

const SalaAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildFilipinoLivingRoomEnvironment();
    const protagonist = new CharacterRig2D(PINOY_CAST.protagonist).setPosition(0.28, 0, 0.45);
    const tatay = new CharacterRig2D(PINOY_CAST.tatay).setPosition(1.35, SALA_CHAIR_SEAT_Y + 0.04, -1.05);
    const kuya = new CharacterRig2D(PINOY_CAST.kuya).setPosition(-1.22, SALA_SOFA_SEAT_Y + 0.02, -1.15);

    const root = new THREE.Group();
    root.add(env.group, protagonist.group, tatay.group, kuya.group);
    return { env, protagonist, tatay, kuya, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#2b1c14");
    scene.fog = new THREE.Fog("#3a2418", 9.5, 24);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.protagonist.dispose();
      bundle.tatay.dispose();
      bundle.kuya.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  // Special Sala Beat Controls (flying cash #21, hero 3D remote #10, dusk sky #33)
  const cashProgress = shot.id === 21 ? (frame - shot.a) / Math.max(1, shot.b - shot.a) : -1;
  bundle.env.setCashFlight(cashProgress);
  bundle.env.setRemoteHero(shot.id === 10, frame * 0.06);
  bundle.env.setDuskBackdrop(shot.id === 33);

  const pAnim = evaluateMicroAnim(frame, FPS, {
    seed: 13,
    speakerId: "narrator",
    words: PINOY_WORDS,
    beats: PINOY_DIALOGUE_BEATS.protagonist,
  });
  const tAnim = evaluateMicroAnim(frame, FPS, {
    seed: 29,
    speakerId: "tatay",
    words: PINOY_WORDS,
    beats: PINOY_DIALOGUE_BEATS.tatay,
  });
  const kAnim = evaluateMicroAnim(frame, FPS, {
    seed: 43,
    speakerId: "kuya",
    words: PINOY_WORDS,
    beats: PINOY_DIALOGUE_BEATS.kuya,
  });

  const isNeutralCU = shot.id === 23 || shot.id === 42 || shot.id === 43;
  const charLight = isNeutralCU
    ? { ...WARM_HOME_LIGHT, ambientBlend: 0.01, rimStrength: 0.14 }
    : shot.id === 33
    ? {
        ...WARM_HOME_LIGHT,
        shadowColor: "#46235c",
        rimColor: "#ff7a8a",
        rimStrength: 0.58,
        ambientTint: "#703268",
        ambientBlend: 0.08,
      }
    : WARM_HOME_LIGHT;

  // Hide protagonist on pure Tatay/Kuya/Remote close-ups so he never blocks camera sightlines
  const hideProtag = [5, 6, 7, 8, 9, 10, 12, 13, 15, 20, 32, 33, 37, 48, 54, 55].includes(shot.id);
  bundle.protagonist.group.visible = !hideProtag;
  bundle.tatay.group.visible = shot.id !== 10;
  bundle.kuya.group.visible = shot.id !== 10 && shot.id !== 33;

  const pExpr =
    shot.id === 3 || shot.id === 22 || shot.id === 23
      ? "dot_frown"
      : shot.id === 43 && frame >= shot.a + 38
      ? "eyes_closed_relief"
      : pAnim.expressionOverride ?? "dot_blank";

  bundle.protagonist.update(
    cam,
    {
      pose: "idle_relaxed",
      expression: pExpr,
      phoneme: shot.id === 1 || shot.id === 2 || shot.id === 44 ? pAnim.phoneme : "rest",
      facing: shot.id === 14 || shot.id === 16 ? -1 : 0,
      lookX: shot.id === 14 ? -0.35 : 0,
      headTiltDeg: pAnim.headTiltDeg * 0.55,
      torsoLeanDeg: pAnim.torsoLeanDeg * 0.5,
      breathOffset: pAnim.breathOffset,
      browBounce: pAnim.browBounce,
      blink: pAnim.blink,
      boilFrame: frame,
      light: charLight,
    },
    bundle.env.keyLightPos
  );

  const tExpr =
    shot.id === 32 || shot.id === 33
      ? "yell_teeth_bared"
      : shot.id === 14 || shot.id === 16
      ? "angry_furrow"
      : tAnim.expressionOverride ?? "dot_frown";

  bundle.tatay.update(
    cam,
    {
      pose: "sitting_bent_knees",
      heldProp: shot.id === 32 || shot.id === 33 ? "none" : "tv_remote",
      floatingPropOffset: [-25, -18],
      expression: tExpr,
      phoneme: shot.id === 14 || shot.id === 16 ? tAnim.phoneme : "rest",
      facing: -1,
      lookX: -0.25,
      headTiltDeg: tAnim.headTiltDeg * 0.6,
      torsoLeanDeg: tAnim.torsoLeanDeg * 0.5,
      breathOffset: tAnim.breathOffset,
      browBounce: tAnim.browBounce,
      blink: tAnim.blink,
      anchorMode: "seat",
      boilFrame: frame,
      light: charLight,
    },
    bundle.env.keyLightPos
  );

  const kuyaJumped = shot.id === 54 || shot.id === 55;
  bundle.kuya.setPosition(-1.22, kuyaJumped ? 0.04 : SALA_SOFA_SEAT_Y + 0.02, -1.15);
  bundle.kuya.update(
    cam,
    {
      pose: shot.id === 54 ? "jump_shock" : shot.id === 55 ? "idle_relaxed" : "lying_sofa",
      heldProp: shot.id === 55 ? "smartphone_buffering" : shot.id === 54 ? "smartphone" : "chicharon_bag",
      floatingPropOffset: shot.id === 55 ? [20, -10] : [0, 0],
      expression:
        shot.id === 54 || shot.id === 55
          ? "wide_shock"
          : shot.id === 48
          ? "mock_laugh"
          : kAnim.expressionOverride ?? "smug_grin",
      phoneme: shot.id === 20 || shot.id === 48 || shot.id === 54 ? kAnim.phoneme : "rest",
      facing: 1,
      lookX: shot.id === 55 ? 0.15 : 0.3,
      headTiltDeg: kAnim.headTiltDeg * 0.55,
      torsoLeanDeg: kAnim.torsoLeanDeg * 0.4,
      breathOffset: kAnim.breathOffset,
      browBounce: kAnim.browBounce,
      blink: kAnim.blink,
      anchorMode: kuyaJumped ? "feet" : "seat",
      boilFrame: frame,
      light: charLight,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.45}
        bloomThreshold={1.2}
        bloomRadius={0.62}
        vignetteDarkness={0.26}
      />
    </>
  );
};

const WindowAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildBarangayWindowEnvironment();
    const susan = new CharacterRig2D(PINOY_CAST.aling_susan).setPosition(0, WINDOW_SILL_Y + 0.04, -0.28);
    const root = new THREE.Group();
    root.add(env.group, susan.group);
    return { env, susan, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#141928");
    scene.fog = new THREE.Fog("#171c2b", 7.5, 22);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.susan.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  // Animate distant street passer-by during Shot #31
  const u31 = shot.id === 31 ? (frame - shot.a) / Math.max(1, shot.b - shot.a) : 0;
  bundle.env.setPasserbyX(-1.8 + u31 * 2.2);

  const sAnim = evaluateMicroAnim(frame, FPS, {
    seed: 59,
    speakerId: "aling_susan",
    words: PINOY_WORDS,
    beats: PINOY_DIALOGUE_BEATS.aling_susan,
  });

  bundle.susan.group.visible = shot.id !== 29;
  bundle.susan.update(
    cam,
    {
      pose: "window_peek",
      heldProp: shot.id === 49 ? "smartphone" : "none",
      floatingPropOffset: [0, -24],
      expression: shot.id === 49 ? "mock_laugh" : "gossip_whisper",
      phoneme: shot.id === 30 ? sAnim.phoneme : "rest",
      facing: shot.id === 30 ? -1 : 1,
      lookX: shot.id === 30 ? -0.45 : 0.35,
      headTiltDeg: sAnim.headTiltDeg * 0.55,
      torsoLeanDeg: sAnim.torsoLeanDeg * 0.45,
      breathOffset: sAnim.breathOffset,
      browBounce: sAnim.browBounce,
      blink: sAnim.blink,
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
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={0.48}
        bloomThreshold={1.2}
        bloomRadius={0.62}
        vignetteDarkness={0.28}
      />
    </>
  );
};

const KitchenAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildFilipinoKitchenEnvironment();
    const mama = new CharacterRig2D(PINOY_CAST.mama).setPosition(0, 0, -0.35);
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

  const mAnim = evaluateMicroAnim(frame, FPS, {
    seed: 71,
    beats: PINOY_DIALOGUE_BEATS.mama,
  });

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

  if (shot.id === 17) {
    bundle.env.setScreenState({ mode: "dashboard", timeSec: frame / FPS });
  } else {
    // Sync green PAID row highlights directly to shots #38 (overview), #39 (Kuryente & Tuition), #40 (Mama's meds!)
    const highlightRow = shot.id === 38 ? 0 : shot.id === 39 ? (frame > shot.a + 36 ? 1 : 0) : 2;
    const paidCount = shot.id === 38 ? Math.min(5, 2 + Math.floor((frame - shot.a) / 22)) : 5;
    bundle.env.setScreenState({ mode: "bills", paidCount, highlightRow });
  }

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

const StairsRouterAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildStairsRouterEnvironment();
    const protagonist = new CharacterRig2D(PINOY_CAST.protagonist).setPosition(-2.35, STAIRS_TOP_Y, -1.05);
    const root = new THREE.Group();
    root.add(env.group, protagonist.group);
    return { env, protagonist, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#291b13");
    scene.fog = new THREE.Fog("#332116", 8.5, 22);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.protagonist.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);

  // Router plug pull (#52) & LEDs dying one by one (#53 -> 4,3,2,1,0!)
  if (shot.id < 52) {
    bundle.env.setRouterState({ plugPull: 0, activeLeds: 4 });
  } else if (shot.id === 52) {
    bundle.env.setRouterState({ plugPull: Math.min(1, u * 1.45), activeLeds: u > 0.72 ? 3 : 4 });
  } else if (shot.id === 53) {
    const ledsLeft = Math.max(0, 4 - Math.floor(u * 4.6));
    bundle.env.setRouterState({ plugPull: 1, activeLeds: ledsLeft });
  } else {
    bundle.env.setRouterState({ plugPull: 1, activeLeds: 0 });
  }

  // Position protagonist cleanly across stairs, router corner, and front exit doorway
  const hideChar = shot.id === 52 || shot.id === 53;
  bundle.protagonist.group.visible = !hideChar;

  if (shot.id === 45 || shot.id === 46) {
    bundle.protagonist.setPosition(-2.35, STAIRS_TOP_Y, -1.05);
  } else if (shot.id === 47) {
    bundle.protagonist.setPosition(-1.75 + u * 1.35, STAIRS_TOP_Y * (1 - u), -1.05);
  } else if (shot.id === 50) {
    bundle.protagonist.setPosition(0.55 + u * 0.45, 0, -1.45);
  } else if (shot.id === 51) {
    bundle.protagonist.setPosition(1.02, 0, -1.52);
  } else if (shot.id === 57) {
    bundle.protagonist.setPosition(2.38 + u * 0.32, 0, -1.35 - u * 0.25);
  }

  const pAnim = evaluateMicroAnim(frame, FPS, { seed: 89 });
  const isWalking = shot.id === 47 || shot.id === 50 || shot.id === 57;

  bundle.protagonist.update(
    cam,
    {
      pose: isWalking ? "walk_stride" : "idle_relaxed",
      heldProp: "duffel_bag",
      expression: "dot_blank",
      phoneme: "rest",
      facing: 1,
      walkPhase: isWalking ? (frame * 0.045) % 1 : 0,
      headTiltDeg: pAnim.headTiltDeg * 0.4,
      torsoLeanDeg: shot.id === 51 ? 7 : 0,
      breathOffset: pAnim.breathOffset,
      blink: pAnim.blink,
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

const StreetAct: React.FC<{ shot: DirectorShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();

  const bundle = useMemo(() => {
    const env = buildBarangayStreetEnvironment();
    const protagonist = new CharacterRig2D(PINOY_CAST.protagonist).setPosition(0, 0.14, -0.2);
    const root = new THREE.Group();
    root.add(env.group, protagonist.group);
    return { env, protagonist, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "barangay_night");
    scene.environment = envMap;
    scene.background = new THREE.Color("#0b1022");
    scene.fog = new THREE.Fog("#101830", 8.0, 26);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.protagonist.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);
  const isPhoneInsert = [56, 60, 61, 62, 64, 65].includes(shot.id);
  const isCoolPhoneMood = [60, 61, 62, 63, 64, 65].includes(shot.id);
  bundle.env.setCoolPhoneMood(isCoolPhoneMood);

  if (shot.id === 56) {
    bundle.env.setPhoneState(true, { mode: "buffering", spinPhase: (frame / FPS) * 5.2 });
  } else if (shot.id === 60) {
    // Message types out cleanly character by character
    const chars = Math.max(4, Math.floor(u * MAMA_FULL_SMS.length));
    bundle.env.setPhoneState(true, {
      mode: "chat",
      contactName: "Mama",
      visibleMessage: MAMA_FULL_SMS.slice(0, chars),
      showTypingDots: false,
      timeSec: frame / FPS,
    });
  } else if (shot.id === 61 || shot.id === 62) {
    bundle.env.setPhoneState(true, {
      mode: "chat",
      contactName: "Mama",
      visibleMessage: MAMA_FULL_SMS,
      showTypingDots: false,
      timeSec: frame / FPS,
      highlightMessage: shot.id === 62,
    });
  } else if (shot.id === 64) {
    // 5-second cliffhanger with animated three-dot typing indicator!
    bundle.env.setPhoneState(true, {
      mode: "chat",
      contactName: "Mama",
      visibleMessage: MAMA_FULL_SMS,
      showTypingDots: true,
      timeSec: frame / FPS,
    });
  } else if (shot.id === 65) {
    // Text bubble whips away cleanly!
    bundle.env.setPhoneState(true, {
      mode: "chat",
      contactName: "Mama",
      visibleMessage: MAMA_FULL_SMS,
      showTypingDots: true,
      timeSec: frame / FPS,
      whipOut: Math.min(1, u * 1.4),
    });
  } else {
    bundle.env.setPhoneState(false);
  }

  bundle.protagonist.group.visible = !isPhoneInsert;
  const pAnim = evaluateMicroAnim(frame, FPS, {
    seed: 101,
    beats: PINOY_DIALOGUE_BEATS.protagonist,
  });

  const streetLight = isCoolPhoneMood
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

  bundle.protagonist.update(
    cam,
    {
      pose: shot.id === 66 ? "hold_sign" : "idle_relaxed",
      heldProp: shot.id === 66 ? "part2_sign" : shot.id === 59 ? "smartphone" : "duffel_bag",
      floatingPropScale: shot.id === 66 ? 1.15 : 1.0,
      expression: shot.id === 63 ? "wide_shock" : shot.id === 66 ? "warm_smile" : "dot_blank",
      phoneme: "rest",
      facing: 0,
      headTiltDeg: pAnim.headTiltDeg * 0.45,
      torsoLeanDeg: pAnim.torsoLeanDeg * 0.35,
      breathOffset: pAnim.breathOffset,
      blink: shot.id === 63 ? false : pAnim.blink,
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

export const PinoyClipShort: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = findShot(frame);
  const localFrame = frame - shot.a;

  return (
    <AbsoluteFill style={{ background: "#0b0e16" }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        shadows="percentage"
        gl={{
          antialias: false,
          stencil: false,
          powerPreference: "high-performance",
          toneMappingExposure: 1.0,
        }}
        camera={{ fov: 38, near: 0.15, far: 160 }}
      >
        {shot.scene === "sala" && <SalaAct shot={shot} frame={frame} />}
        {shot.scene === "window" && <WindowAct shot={shot} frame={frame} />}
        {shot.scene === "kitchen" && <KitchenAct shot={shot} frame={frame} />}
        {shot.scene === "desk" && <DeskAct shot={shot} frame={frame} />}
        {shot.scene === "stairs_router" && <StairsRouterAct shot={shot} frame={frame} />}
        {shot.scene === "street" && <StreetAct shot={shot} frame={frame} />}
      </ThreeCanvas>

      <TransitionOverlay
        transition={shot.transition}
        localFrame={localFrame}
        durationFrames={shot.transitionFrames ?? 6}
      />
      <ImpactTextFlash
        text="MAY HINDI KA PA ALAM TUNGKOL SA TATAY MO."
        active={shot.id === 62}
        accentColor="#fde047"
      />
      <PopCaptions beats={PINOY_CAPTION_LINES} mode="line" bottomPct={15.5} enabled={shot.id !== 62} />
    </AbsoluteFill>
  );
};
