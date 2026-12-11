// PinoyVerificationShowcase: renders the 6 canonical 720x1280 Tagalog Pinoy Clip verification stills:
//   Frame 0 -> pinoy_01_sala_family.jpg     (Warm Filipino sala: Tatay under AC + Kuya on sofa + ENGINEER diploma + Protagonist)
//   Frame 1 -> pinoy_02_window_susan.jpg    (Aling Susan peeking over jalousie window sill + gossip whisper)
//   Frame 2 -> pinoy_03_kitchen_mama.jpg    (Mama in lavender dress & apron + floating wooden sandok in warm kitchen)
//   Frame 3 -> pinoy_04_desk_bayarin.jpg    (3D monitor showing crisp 'Mga Bayarin' Tagalog bills with green PAID tags)
//   Frame 4 -> pinoy_05_router_unplug.jpg   (Wall socket & Wi-Fi router with pulled power plug & extinguishing LEDs)
//   Frame 5 -> pinoy_06_street_part2.jpg    (Night barangay street corner: Protagonist holding FOLLOW FOR PART 2 sign)
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { CharacterRig2D } from "../characters/CharacterRig2D";
import { PopCaptions } from "../overlays/OverlayLayer";
import { buildBarangayStreetEnvironment } from "./environments/BarangayStreetEnv";
import { buildBarangayWindowEnvironment, WINDOW_SILL_Y } from "./environments/BarangayWindowEnv";
import { buildDeskComputerEnvironment } from "./environments/DeskComputerEnv";
import { buildFilipinoKitchenEnvironment } from "./environments/FilipinoKitchenEnv";
import {
  buildFilipinoLivingRoomEnvironment,
  SALA_CHAIR_SEAT_Y,
  SALA_SOFA_SEAT_Y,
} from "./environments/FilipinoLivingRoomEnv";
import { buildStairsRouterEnvironment } from "./environments/StairsRouterEnv";
import { createProceduralEnvMap } from "./pbrTextures";
import { PINOY_CAST } from "./pinoyClipStory";
import { CinematicPostFX } from "./postfx";

export const PINOY_VERIFICATION_FRAMES = 6;

const WARM_LIGHT = {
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

const SalaFamilyStill: React.FC = () => {
  const { camera, scene, gl } = useThree();
  const bundle = useMemo(() => {
    const env = buildFilipinoLivingRoomEnvironment();
    const protagonist = new CharacterRig2D(PINOY_CAST.protagonist).setPosition(0.08, 0, 0.72);
    const tatay = new CharacterRig2D(PINOY_CAST.tatay).setPosition(1.16, SALA_CHAIR_SEAT_Y + 0.04, -1.05);
    const kuya = new CharacterRig2D(PINOY_CAST.kuya).setPosition(-0.82, SALA_SOFA_SEAT_Y + 0.02, -1.15);
    const root = new THREE.Group();
    root.add(env.group, protagonist.group, tatay.group, kuya.group);
    return { env, protagonist, tatay, kuya, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#2b1c14");
    scene.fog = new THREE.Fog("#3a2418", 11.0, 26);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.protagonist.dispose();
      bundle.tatay.dispose();
      bundle.kuya.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 47;
  cam.position.set(0.0, 1.54, 5.75);
  cam.up.set(0, 1, 0);
  cam.lookAt(0.0, 1.24, -0.95);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  bundle.protagonist.update(
    cam,
    { pose: "idle_relaxed", expression: "dot_frown", facing: 0, headTiltDeg: -4, boilFrame: 4, light: WARM_LIGHT },
    bundle.env.keyLightPos
  );
  bundle.tatay.update(
    cam,
    {
      pose: "sitting_bent_knees",
      heldProp: "tv_remote",
      floatingPropOffset: [-26, -18],
      expression: "angry_furrow",
      facing: -1,
      anchorMode: "seat",
      boilFrame: 4,
      light: WARM_LIGHT,
    },
    bundle.env.keyLightPos
  );
  bundle.kuya.update(
    cam,
    {
      pose: "lying_sofa",
      heldProp: "chicharon_bag",
      expression: "smug_grin",
      facing: 1,
      anchorMode: "seat",
      boilFrame: 4,
      light: WARM_LIGHT,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX focusDistance={cam.position.distanceTo(new THREE.Vector3(0.06, 1.2, 0.72))} bokehStrength={7.5} bloomIntensity={0.45} bloomThreshold={1.2} />
    </>
  );
};

const WindowSusanStill: React.FC = () => {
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
  cam.fov = 37;
  cam.position.set(0.14, 1.56, 2.02);
  cam.up.set(0, 1, 0);
  cam.lookAt(0, 1.54, -0.28);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  bundle.susan.update(
    cam,
    {
      pose: "window_peek",
      heldProp: "smartphone",
      floatingPropOffset: [6, -24],
      expression: "gossip_whisper",
      facing: 1,
      lookX: 0.35,
      headTiltDeg: 8,
      anchorMode: "seat",
      boilFrame: 6,
      light: WARM_LIGHT,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX focusDistance={cam.position.distanceTo(new THREE.Vector3(0, 1.54, -0.28))} bokehStrength={11.0} bloomIntensity={0.48} bloomThreshold={1.2} />
    </>
  );
};

const KitchenMamaStill: React.FC = () => {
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
  cam.fov = 38;
  cam.position.set(0.16, 1.36, 2.15);
  cam.up.set(0, 1, 0);
  cam.lookAt(0, 1.24, -0.35);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  bundle.mama.update(
    cam,
    {
      pose: "idle_relaxed",
      heldProp: "wooden_ladle",
      floatingPropOffset: [6, -12],
      expression: "downcast_sad",
      facing: 0,
      headTiltDeg: -6,
      boilFrame: 8,
      light: WARM_LIGHT,
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX focusDistance={cam.position.distanceTo(new THREE.Vector3(0, 1.26, -0.35))} bokehStrength={11.0} bloomIntensity={0.4} bloomThreshold={1.22} />
    </>
  );
};

const DeskBayarinStill: React.FC = () => {
  const { camera, scene, gl } = useThree();
  const bundle = useMemo(() => {
    const env = buildDeskComputerEnvironment();
    env.setScreenState({ mode: "bills", paidCount: 5, highlightRow: 1 });
    return { env };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "desk_cool_screen");
    scene.environment = envMap;
    scene.background = new THREE.Color("#0d121d");
    return () => {
      envMap.dispose();
      bundle.env.dispose();
    };
  }, [gl, scene, bundle]);

  // Framed cleanly so the ENTIRE 3D monitor ("Mga Bayarin" + all bill names + all green ✓ PAID badges) fits inside 9:16!
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 42;
  cam.position.set(-0.14, 1.28, 2.08);
  cam.up.set(0, 1, 0);
  cam.lookAt(0.0, 1.18, -0.76);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  return (
    <>
      <primitive object={bundle.env.group} dispose={null} />
      <CinematicPostFX focusDistance={cam.position.distanceTo(new THREE.Vector3(0, 1.24, -0.74))} bokehStrength={4.0} bloomIntensity={0.35} bloomThreshold={1.25} />
    </>
  );
};

const RouterUnplugStill: React.FC = () => {
  const { camera, scene, gl } = useThree();
  const bundle = useMemo(() => {
    const env = buildStairsRouterEnvironment();
    env.setRouterState({ plugPull: 0.9, activeLeds: 2 });
    return { env };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "filipino_warm_home");
    scene.environment = envMap;
    scene.background = new THREE.Color("#291b13");
    return () => {
      envMap.dispose();
      bundle.env.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 38;
  cam.position.set(1.52, 0.9, -0.46);
  cam.up.set(0, 1, 0);
  cam.lookAt(1.22, 0.8, -1.78);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  return (
    <>
      <primitive object={bundle.env.group} dispose={null} />
      <CinematicPostFX focusDistance={cam.position.distanceTo(new THREE.Vector3(1.25, 0.82, -1.78))} bokehStrength={5.5} bloomIntensity={0.48} bloomThreshold={1.2} />
    </>
  );
};

const StreetPart2Still: React.FC = () => {
  const { camera, scene, gl } = useThree();
  const bundle = useMemo(() => {
    const env = buildBarangayStreetEnvironment();
    env.setCoolPhoneMood(false);
    // Position hero 3D smartphone cleanly on upper-right in the SAME focal plane as protagonist (zero overlap, both razor sharp!)
    env.setPhoneTransform([0.52, 1.98, -0.08], 0.92, -0.22);
    env.setPhoneState(true, {
      mode: "chat",
      contactName: "Mama",
      visibleMessage: "Anak, huwag kang lalayo. May hindi ka pa alam tungkol sa tatay mo.",
      showTypingDots: true,
      timeSec: 1.2,
    });
    const protagonist = new CharacterRig2D(PINOY_CAST.protagonist).setPosition(-0.24, 0.14, -0.18);
    const root = new THREE.Group();
    root.add(env.group, protagonist.group);
    return { env, protagonist, root };
  }, []);

  useEffect(() => {
    const envMap = createProceduralEnvMap(gl, "barangay_night");
    scene.environment = envMap;
    scene.background = new THREE.Color("#0b1022");
    scene.fog = new THREE.Fog("#101830", 9.0, 28);
    return () => {
      envMap.dispose();
      bundle.env.dispose();
      bundle.protagonist.dispose();
    };
  }, [gl, scene, bundle]);

  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 42;
  cam.position.set(0.08, 1.48, 3.65);
  cam.up.set(0, 1, 0);
  cam.lookAt(0.04, 1.38, -0.15);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  bundle.protagonist.update(
    cam,
    {
      pose: "hold_sign",
      heldProp: "part2_sign",
      floatingPropScale: 1.12,
      expression: "wide_shock",
      facing: 0,
      boilFrame: 12,
      light: {
        lightAngleDeg: -72,
        litColor: "#ffdca8",
        shadowColor: "#1a2038",
        headShadeStrength: 0.2,
        torsoShadeStrength: 0.34,
        rimColor: "#ffb85c",
        rimStrength: 0.45,
        ambientTint: "#1c2440",
        ambientBlend: 0.06,
      },
    },
    bundle.env.keyLightPos
  );

  return (
    <>
      <primitive object={bundle.root} dispose={null} />
      <CinematicPostFX focusDistance={cam.position.distanceTo(new THREE.Vector3(0.04, 1.45, -0.14))} bokehStrength={8.0} bloomIntensity={0.55} bloomThreshold={1.2} />
    </>
  );
};

const CAPTIONS = [
  "Palamunin lang daw ako.",
  "“Ay, siya pala ’yung laging naka-kompyuter...”",
  "Hawak ang sandok... hindi makatingin sa akin.",
  "Lahat ng bayarin, PAID na pala.",
  "Hinugot ko ang router. Isa-isang namatay.",
  "Follow for Part 2!",
];

export const PinoyVerificationShowcase: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.max(0, Math.min(5, f));

  return (
    <AbsoluteFill style={{ background: "#0b0e16" }}>
      <ThreeCanvas
        width={720}
        height={1280}
        shadows="percentage"
        gl={{
          antialias: false,
          stencil: false,
          powerPreference: "high-performance",
          toneMappingExposure: 1.0,
        }}
        camera={{ fov: 40, near: 0.15, far: 160 }}
      >
        {idx === 0 && <SalaFamilyStill />}
        {idx === 1 && <WindowSusanStill />}
        {idx === 2 && <KitchenMamaStill />}
        {idx === 3 && <DeskBayarinStill />}
        {idx === 4 && <RouterUnplugStill />}
        {idx === 5 && <StreetPart2Still />}
      </ThreeCanvas>
      <PopCaptions staticText={CAPTIONS[idx]} mode="line" bottomPct={14.5} />
    </AbsoluteFill>
  );
};
