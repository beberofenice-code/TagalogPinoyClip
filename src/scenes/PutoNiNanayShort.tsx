// PutoNiNanayShort: "Puto ni Nanay" Tagalog Pinoy Clip (3:10.5, 5,715 frames @ 30 fps, 102 shots, 720x1280).
// Data-driven: every shot in putoNiNanayStory.ts carries its own camera move, cast staging and set FX, and this
// component builds one 3D set per scene (remounted on scene change) with armless 2D outlined cutout characters,
// selective bloom + thin-lens bokeh + ACES (ZERO environment outlines), line-by-line Tagalog captions.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharacterRig2D } from "../characters/CharacterRig2D";
import { evaluateMicroAnim } from "../characters/poseSolver";
import { CharacterFrameState, LightShading2D } from "../characters/types";
import { PopCaptions, TransitionOverlay } from "../overlays/OverlayLayer";
import { PutoPhoneState, TvProgramSurface } from "../screens/putoScreens";
import { applyCameraState, evaluateShotCamera } from "./cameraDirector";
import { buildBarangayStreetEnvironment } from "./environments/BarangayStreetEnv";
import { buildFilipinoKitchenEnvironment } from "./environments/FilipinoKitchenEnv";
import { buildFilipinoLivingRoomEnvironment } from "./environments/FilipinoLivingRoomEnv";
import {
  buildKarinderyaEnv,
  buildPlantOfficeEnv,
  decoratePutoKitchen,
  decorateSalaTv,
  decorateStreetDawn,
  HeroPhone,
} from "./environments/PutoSets";
import { createProceduralEnvMap, ProceduralEnvPreset } from "./pbrTextures";
import { CinematicPostFX } from "./postfx";
import {
  FPS,
  HEIGHT,
  LIPSYNC_SPEAKER,
  PUTO_CAPTIONS,
  PUTO_CAST,
  PUTO_SHOTS,
  PUTO_WORDS,
  PutoCastId,
  PutoShot,
  TOTAL_FRAMES,
  WIDTH,
} from "./putoNiNanayStory";

export const PUTO_FRAMES = TOTAL_FRAMES;

function findShot(frame: number): PutoShot {
  return PUTO_SHOTS.find((s) => frame >= s.a && frame < s.b) ?? PUTO_SHOTS[PUTO_SHOTS.length - 1];
}

// -------------------------------------------------------------------------------------------------
// Per-scene look: background, fog, PMREM preset, post FX and 2D character edge lighting
// -------------------------------------------------------------------------------------------------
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
const DAWN: LightShading2D = {
  lightAngleDeg: -70,
  litColor: "#dfe8ff",
  shadowColor: "#26304a",
  headShadeStrength: 0.2,
  torsoShadeStrength: 0.34,
  rimColor: "#ffc98a",
  rimStrength: 0.34,
  ambientTint: "#4a5a86",
  ambientBlend: 0.08,
};
const MEMORY: LightShading2D = {
  lightAngleDeg: -120,
  litColor: "#fff0cf",
  shadowColor: "#6a3a3a",
  headShadeStrength: 0.12,
  torsoShadeStrength: 0.26,
  rimColor: "#ffb3a0",
  rimStrength: 0.55,
  ambientTint: "#ffb070",
  ambientBlend: 0.08,
};
const NIGHT_STALL: LightShading2D = {
  lightAngleDeg: -95,
  litColor: "#ffdcae",
  shadowColor: "#1d2440",
  headShadeStrength: 0.2,
  torsoShadeStrength: 0.36,
  rimColor: "#ffb15c",
  rimStrength: 0.4,
  ambientTint: "#22305a",
  ambientBlend: 0.07,
};
const DAY: LightShading2D = {
  lightAngleDeg: -60,
  litColor: "#fff6e2",
  shadowColor: "#4a4a5a",
  headShadeStrength: 0.12,
  torsoShadeStrength: 0.28,
  rimColor: "#fff1c8",
  rimStrength: 0.25,
  ambientTint: "#9cc8ff",
  ambientBlend: 0.03,
};
const OFFICE: LightShading2D = { ...WARM, ambientTint: "#ffcf8a", ambientBlend: 0.03, rimStrength: 0.22 };
const OFFICE_NIGHT: LightShading2D = { ...WARM, shadowColor: "#2a2030", rimColor: "#9cc0ff", rimStrength: 0.45, ambientTint: "#30284a", ambientBlend: 0.08 };
const SALA_NIGHT: LightShading2D = { ...WARM, rimColor: "#8fb2ff", rimStrength: 0.5, ambientTint: "#3a3a6a", ambientBlend: 0.06 };

interface SceneLook {
  bg: string;
  fog: [string, number, number];
  env: ProceduralEnvPreset;
  light: LightShading2D;
  bloom: number;
  vignette: number;
}

const LOOKS: Record<string, SceneLook> = {
  street_dawn: { bg: "#46557a", fog: ["#7d8aa8", 4.0, 19], env: "barangay_night", light: DAWN, bloom: 0.5, vignette: 0.3 },
  kitchen_dawn: { bg: "#2b1e15", fog: ["#362519", 8.0, 20], env: "filipino_warm_home", light: WARM, bloom: 0.45, vignette: 0.28 },
  kitchen_memory: { bg: "#3a2418", fog: ["#5a3424", 7.0, 18], env: "dusk_gold", light: MEMORY, bloom: 0.62, vignette: 0.36 },
  sala: { bg: "#2b1c14", fog: ["#3a2418", 9.5, 24], env: "filipino_warm_home", light: WARM, bloom: 0.45, vignette: 0.26 },
  sala_night: { bg: "#151425", fog: ["#1d1b30", 9.0, 22], env: "moody_blue_room", light: SALA_NIGHT, bloom: 0.55, vignette: 0.34 },
  karinderya_night: { bg: "#0b1022", fog: ["#121a34", 7.0, 26], env: "barangay_night", light: NIGHT_STALL, bloom: 0.62, vignette: 0.32 },
  stall_day: { bg: "#8cc4ef", fog: ["#bcd9f0", 14.0, 40], env: "filipino_warm_home", light: DAY, bloom: 0.3, vignette: 0.18 },
  office_day: { bg: "#2b2219", fog: ["#3a2c20", 10.0, 26], env: "filipino_warm_home", light: OFFICE, bloom: 0.4, vignette: 0.24 },
  office_night: { bg: "#11131d", fog: ["#151827", 8.0, 22], env: "desk_cool_screen", light: OFFICE_NIGHT, bloom: 0.55, vignette: 0.34 },
};

// Cast present per scene (rigs are built once per scene mount)
const SCENE_CAST: Record<string, PutoCastId[]> = (() => {
  const m: Record<string, Set<PutoCastId>> = {};
  for (const s of PUTO_SHOTS) {
    m[s.scene] = m[s.scene] ?? new Set();
    s.cast.forEach((c) => m[s.scene].add(c.id));
  }
  const out: Record<string, PutoCastId[]> = {};
  Object.entries(m).forEach(([k, v]) => (out[k] = [...v]));
  return out;
})();

// -------------------------------------------------------------------------------------------------
// Scene bundle
// -------------------------------------------------------------------------------------------------
interface SceneBundle {
  root: THREE.Group;
  keyLightPos: THREE.Vector3;
  rigs: Map<PutoCastId, CharacterRig2D>;
  apply: (shot: PutoShot, frame: number) => void;
  dispose: () => void;
}

const KUYA_MSGS = ["Nilo, may handaan kami sa Sabado.", "Padalhan mo kami ng sampung bilao, ha? Libre na, kapatid mo naman ako."];

function phoneState(kind: NonNullable<NonNullable<PutoShot["fx"]>["phone"]>["kind"], u: number, t: number, durS: number): PutoPhoneState {
  switch (kind) {
    case "chat": {
      const full = KUYA_MSGS[1].length;
      const reveal = Math.floor(Math.min(1, Math.max(0, (u * durS - 0.35) / 2.6)) * full);
      return { mode: "chat", contactName: "Kuya Ramon", messages: KUYA_MSGS, revealChars: reveal, showTypingDots: reveal < 3, seen: u > 0.86, timeSec: t };
    }
    case "call_incoming":
      return { mode: "call", caller: "Kuya Ramon", phase: "incoming", elapsedSec: 0, timeSec: t };
    case "call":
      return { mode: "call", caller: "Kuya Ramon", phase: "ongoing", elapsedSec: 4 + u * durS, timeSec: t };
    case "call_silent":
      return { mode: "call", caller: "Kuya Ramon", phase: "silent", elapsedSec: 9 + u * durS, timeSec: t };
    case "video":
      return { mode: "video", viral: Math.min(1, u * 1.1), timeSec: t };
  }
}

function applyPhone(phone: HeroPhone, shot: PutoShot, u: number, t: number) {
  const p = shot.fx?.phone;
  if (!p) {
    phone.set(false);
    return;
  }
  const durS = (shot.b - shot.a) / FPS;
  phone.set(true, phoneState(p.kind, u, t, durS), p.pos, p.scale ?? 0.78, p.rotY ?? 0, (p.rotZ ?? 0) + Math.sin(t * 1.3) * 0.01);
}

function buildSceneBundle(sceneKey: string): SceneBundle {
  const root = new THREE.Group();
  const disposers: Array<() => void> = [];
  let keyLightPos = new THREE.Vector3(0, 4, 2);
  let apply: (shot: PutoShot, frame: number) => void = () => {};

  if (sceneKey === "street_dawn") {
    const env = buildBarangayStreetEnvironment();
    const dawn = decorateStreetDawn(env.group);
    env.setPhoneState(false);
    // Soft blue pre-sunrise sky fill on top of the street lamp
    const sky = new THREE.HemisphereLight("#9fb4e0", "#3a3a48", 1.1);
    env.group.add(sky);
    root.add(env.group);
    keyLightPos = env.keyLightPos;
    disposers.push(env.dispose, dawn.dispose);
    apply = (shot, frame) => {
      const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);
      const b = shot.fx?.bilao;
      dawn.setBilaoThrow(b === "fly" ? Math.min(1, u * 1.08) : b === "landed" ? 1 : -1);
    };
  } else if (sceneKey === "kitchen_dawn" || sceneKey === "kitchen_memory") {
    const env = buildFilipinoKitchenEnvironment();
    const deco = decoratePutoKitchen(env.group);
    deco.setMood(sceneKey === "kitchen_dawn" ? "dawn" : "memory");
    root.add(env.group);
    keyLightPos = env.keyLightPos;
    disposers.push(env.dispose, deco.dispose);
    apply = (shot, frame) => {
      const t = frame / FPS;
      const lf = frame - shot.a;
      const fl = shot.fx?.flame ?? "off";
      const on = fl === "on" || (fl === "turn_off" && lf < 14);
      deco.setFlame(on, t);
      const steam = (shot.fx?.steam ?? 0) * (fl === "turn_off" ? Math.max(0.15, 1 - Math.max(0, lf - 14) / 30) : 1);
      deco.setSteam(steam, t);
      deco.setCounterBilao(shot.fx?.counterBilao ?? true);
    };
  } else if (sceneKey === "sala" || sceneKey === "sala_night") {
    const env = buildFilipinoLivingRoomEnvironment();
    env.setCashFlight(-1);
    env.setRemoteHero(false);
    env.setDuskBackdrop(false);
    root.add(env.group);
    keyLightPos = env.keyLightPos;
    disposers.push(env.dispose);
    if (sceneKey === "sala_night") {
      const night = new THREE.HemisphereLight("#2b3770", "#0d0c14", 0.6);
      env.group.add(night);
      env.group.traverse((o) => {
        const l = o as THREE.Light;
        if ((l as THREE.PointLight).isPointLight || (l as THREE.DirectionalLight).isDirectionalLight) l.intensity *= 0.45;
      });
      const tv = new TvProgramSurface(PUTO_CAST.nilo, {
        pose: "idle_relaxed",
        expression: "warm_smile",
        heldProp: "bilao_puto",
        facing: 0,
        light: WARM,
      } as CharacterFrameState);
      const tvDeco = decorateSalaTv(env.group, tv);
      disposers.push(tv.dispose.bind(tv), tvDeco.dispose);
      apply = (shot, frame) => {
        const on = shot.fx?.tv ?? false;
        tvDeco.setOn(on);
        if (on) tv.update(frame / FPS);
      };
    }
  } else if (sceneKey === "karinderya_night" || sceneKey === "stall_day") {
    const env = buildKarinderyaEnv(sceneKey === "karinderya_night" ? "night" : "day");
    root.add(env.group);
    keyLightPos = env.keyLightPos;
    disposers.push(env.dispose);
    apply = (shot, frame) => {
      const t = frame / FPS;
      const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);
      env.setSteam(shot.fx?.steam ?? 0.6, t);
      applyPhone(env.phone, shot, u, t);
    };
  } else if (sceneKey === "office_day" || sceneKey === "office_night") {
    const env = buildPlantOfficeEnv();
    env.setNight(sceneKey === "office_night");
    root.add(env.group);
    keyLightPos = env.keyLightPos;
    disposers.push(env.dispose);
    apply = (shot, frame) => {
      const t = frame / FPS;
      const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);
      const g = shot.fx?.growth ?? [1, 1];
      const ue = u * u * (3 - 2 * u);
      env.dashboard.update(g[0] + (g[1] - g[0]) * Math.min(1, ue * 1.15), t);
      const sp = shot.fx?.spot ?? [0, 0];
      env.setBilaoSpot(sp[0] + (sp[1] - sp[0]) * Math.min(1, u * 1.6));
      applyPhone(env.phone, shot, u, t);
    };
  }

  const rigs = new Map<PutoCastId, CharacterRig2D>();
  for (const id of SCENE_CAST[sceneKey] ?? []) {
    const rig = new CharacterRig2D(PUTO_CAST[id]);
    rigs.set(id, rig);
    root.add(rig.group);
    disposers.push(() => rig.dispose());
  }

  return { root, keyLightPos, rigs, apply, dispose: () => disposers.forEach((d) => d()) };
}

const SEEDS: Record<PutoCastId, number> = { nilo: 13, kuya: 43, liza: 59, nanay: 71, driver1: 23, driver2: 31, pasahero1: 37, pasahero2: 47, pasahero3: 53, tita: 61 };

const SceneAct: React.FC<{ shot: PutoShot; frame: number }> = ({ shot, frame }) => {
  const { camera, scene, gl } = useThree();
  const look = LOOKS[shot.scene];
  const bundle = useMemo(() => buildSceneBundle(shot.scene), [shot.scene]);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, look.env);
    scene.environment = envMap;
    scene.background = new THREE.Color(look.bg);
    scene.fog = new THREE.Fog(look.fog[0], look.fog[1], look.fog[2]);
    return () => {
      envMap.dispose();
      bundle.dispose();
    };
  }, [gl, scene, bundle, look]);

  const cam = camera as THREE.PerspectiveCamera;
  const camEval = evaluateShotCamera(shot, frame, FPS);
  applyCameraState(cam, camEval);

  bundle.apply(shot, frame);

  const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);
  const localS = (frame - shot.a) / FPS;
  const present = new Set(shot.cast.map((c) => c.id));
  bundle.rigs.forEach((rig, id) => (rig.group.visible = present.has(id)));

  for (const cue of shot.cast) {
    const rig = bundle.rigs.get(cue.id);
    if (!rig) continue;
    const ease = u * u * (3 - 2 * u);
    const k = cue.pose === "walk_stride" ? u : ease;
    const p = cue.to
      ? [cue.pos[0] + (cue.to[0] - cue.pos[0]) * k, cue.pos[1] + (cue.to[1] - cue.pos[1]) * k, cue.pos[2] + (cue.to[2] - cue.pos[2]) * k]
      : cue.pos;
    rig.setPosition(p[0], p[1], p[2]);

    const speaker = LIPSYNC_SPEAKER[cue.id];
    const anim = evaluateMicroAnim(frame, FPS, {
      seed: SEEDS[cue.id],
      speakerId: speaker,
      words: cue.talk && speaker ? PUTO_WORDS : undefined,
      speakingFallback: false,
    });
    const expr = cue.expr2 && localS >= (cue.exprAt ?? 0) ? cue.expr2 : cue.expr ?? "dot_blank";
    const walking = cue.pose === "walk_stride";

    rig.update(
      cam,
      {
        pose: cue.pose ?? "idle_relaxed",
        heldProp: cue.prop ?? "none",
        floatingPropOffset: cue.propOffset,
        floatingPropScale: cue.propScale,
        expression: expr,
        phoneme: cue.talk ? anim.phoneme : "rest",
        facing: cue.facing ?? 0,
        lookX: cue.lookX ?? 0,
        lookY: cue.lookY ?? 0,
        walkPhase: walking ? (frame * 0.05) % 1 : 0,
        headTiltDeg: (cue.tilt ?? 0) + anim.headTiltDeg * 0.5,
        torsoLeanDeg: (cue.lean ?? 0) + anim.torsoLeanDeg * 0.45,
        breathOffset: anim.breathOffset,
        browBounce: cue.talk ? anim.browBounce : 0,
        blink: expr === "wide_shock" || expr === "eyes_closed_relief" ? false : anim.blink,
        anchorMode: cue.seat ? "seat" : "feet",
        boilFrame: frame,
        light: look.light,
      },
      bundle.keyLightPos
    );
  }

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX
        focusDistance={camEval.focusDistance}
        bokehStrength={camEval.bokehStrength}
        bloomIntensity={look.bloom}
        bloomThreshold={1.2}
        bloomRadius={0.62}
        vignetteDarkness={look.vignette}
      />
    </>
  );
};

/** Big time/chapter card ("ANIM NA TAON", "KINABUKASAN") popping in the upper third. */
const ChapterCard: React.FC<{ text?: string; localFrame: number }> = ({ text, localFrame }) => {
  if (!text || localFrame > 62) return null;
  const inK = Math.min(1, localFrame / 5);
  const outK = localFrame > 50 ? Math.max(0, 1 - (localFrame - 50) / 12) : 1;
  const scale = 0.86 + 0.14 * (1 - Math.pow(1 - inK, 3)) + (localFrame < 8 ? 0.04 * Math.sin((localFrame / 8) * Math.PI) : 0);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "16%", left: 0, right: 0, textAlign: "center", opacity: inK * outK, transform: `scale(${scale.toFixed(3)})` }}>
        <span
          style={{
            display: "inline-block",
            padding: "10px 26px",
            background: "rgba(12,14,22,0.72)",
            border: "3px solid #ffe678",
            borderRadius: 14,
            fontFamily: "'Inter', 'Montserrat', 'Liberation Sans', 'DejaVu Sans', sans-serif",
            fontWeight: 900,
            fontSize: 50,
            letterSpacing: "0.04em",
            color: "#ffe678",
          }}
        >
          {text}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const PutoNiNanayShort: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = findShot(frame);
  const localFrame = frame - shot.a;
  const flashback = shot.fx?.flashback ?? false;

  return (
    <AbsoluteFill style={{ background: "#0b0e16" }}>
      <AbsoluteFill style={{ filter: flashback ? "sepia(0.55) saturate(0.55) contrast(1.08) brightness(0.92)" : undefined }}>
        <ThreeCanvas
          width={WIDTH}
          height={HEIGHT}
          shadows="percentage"
          gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 38, near: 0.08, far: 160 }}
        >
          <SceneAct key={shot.scene} shot={shot} frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>
      {flashback && (
        <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(circle, rgba(0,0,0,0) 45%, rgba(20,10,0,0.55) 100%)" }} />
      )}
      <TransitionOverlay transition={shot.transition} localFrame={localFrame} durationFrames={shot.transitionFrames ?? 6} />
      <ChapterCard text={shot.fx?.card} localFrame={localFrame} />
      <PopCaptions beats={PUTO_CAPTIONS} mode="line" bottomPct={15.5} />
    </AbsoluteFill>
  );
};
