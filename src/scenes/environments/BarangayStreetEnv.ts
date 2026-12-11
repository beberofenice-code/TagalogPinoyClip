// S6: Night Barangay Street Corner + Hero 3D Smartphone Rig (ZERO environment outlines, clean stylized PBR).
// Features from report.html (Shots #56, #58-#66):
//   - Philippine residential street corner at night: dark asphalt, concrete curb, concrete utility pole
//     with glowing warm sodium streetlamp + sagging overhead cables, hollow-block fence & distant warm windows
//   - Dedicated Hero 3D Smartphone mounted in scene running live PhoneScreenSurface CanvasTexture:
//     * Shot #56: Kuya's buffering spinner close-up
//     * Shots #60-#62, #64-#65: Mama's live-typing SMS ('Anak, huwag kang lalayo...'), 3-dot typing indicator,
//       and bubble whip-away!
//   - Warm streetlamp vs cool blue phone glow color-temperature shift!
import * as THREE from "three";
import { PhoneScreenState, PhoneScreenSurface } from "../../screens/diegeticScreens";
import { createCinderBlockPBR, createConcreteFloorPBR } from "../pbrTextures";
import { BuiltEnvironment } from "./GarageEnv";

export interface BarangayStreetEnv extends BuiltEnvironment {
  setPhoneState: (visible: boolean, state?: PhoneScreenState) => void;
  /** Reposition/scale the hero 3D smartphone (defaults to centered close-up 0, 1.38, 1.35). */
  setPhoneTransform: (pos: [number, number, number], scale?: number, rotY?: number) => void;
  /** Toggle cooler blue screen-glow atmosphere for close-up phone chat shots (#60-#65). */
  setCoolPhoneMood: (cool: boolean) => void;
  /** Show the closed house gate + Tito's SUV (headlights on) at x ~ GATE_X; honk 0..1 flashes lights. */
  setGateScene: (visible: boolean, honk?: number) => void;
}

/** Gate scene anchor: closed steel gate centered here, SUV parked nose-in toward +z camera side. */
export const STREET_GATE_POS: [number, number, number] = [-5.5, 0, -2.6];

export function buildBarangayStreetEnvironment(): BarangayStreetEnv {
  const group = new THREE.Group();
  group.name = "env_barangay_street";
  const disposables: Array<{ dispose: () => void }> = [];

  const roadPBR = createConcreteFloorPBR(6, 6);
  const blockWall = createCinderBlockPBR("#6a6868", 5, 2);
  const phoneSurface = new PhoneScreenSurface(512, 960);

  disposables.push(
    roadPBR.map,
    roadPBR.roughnessMap,
    roadPBR.normalMap,
    blockWall.map,
    blockWall.roughnessMap,
    blockWall.normalMap,
    phoneSurface
  );

  // Asphalt road & raised concrete barangay sidewalk
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({
      map: roadPBR.map,
      roughnessMap: roadPBR.roughnessMap,
      normalMap: roadPBR.normalMap,
      color: "#383e4a",
      roughness: 0.72,
    })
  );
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  group.add(road);

  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.14, 3.6),
    new THREE.MeshStandardMaterial({ color: "#767a84", roughness: 0.88 })
  );
  sidewalk.position.set(0, 0.07, -1.6);
  sidewalk.receiveShadow = true;
  group.add(sidewalk);

  // Concrete hollow-block neighborhood fence + warm glowing sari-sari store window in soft bokeh background
  const fence = new THREE.Mesh(
    new THREE.BoxGeometry(14, 2.15, 0.25),
    new THREE.MeshStandardMaterial({
      map: blockWall.map,
      roughnessMap: blockWall.roughnessMap,
      normalMap: blockWall.normalMap,
      roughness: 0.9,
    })
  );
  fence.position.set(0, 1.1, -3.5);
  fence.receiveShadow = true;
  group.add(fence);

  const storeHouse = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 4.0, 3.0),
    new THREE.MeshStandardMaterial({ color: "#5e5652", roughness: 0.9 })
  );
  storeHouse.position.set(-2.6, 2.0, -5.6);
  group.add(storeHouse);

  const storeWindow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.05),
    new THREE.MeshStandardMaterial({ color: "#fff1cf", emissive: "#ffaa4c", emissiveIntensity: 2.0 })
  );
  storeWindow.position.set(-2.6, 2.1, -4.08);
  group.add(storeWindow);

  // Iconic Filipino concrete utility post (Meralco pole) + warm amber streetlamp + overhead cables
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.15, 6.2, 14),
    new THREE.MeshStandardMaterial({ color: "#686c75", roughness: 0.88 })
  );
  pole.position.set(1.55, 3.1, -1.85);
  pole.castShadow = true;
  group.add(pole);

  const lampArm = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.07, 0.07),
    new THREE.MeshStandardMaterial({ color: "#484d57", metalness: 0.55, roughness: 0.45 })
  );
  lampArm.position.set(1.02, 5.42, -1.55);
  lampArm.rotation.y = 0.25;
  group.add(lampArm);

  const lampBulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.1, 0.2),
    new THREE.MeshStandardMaterial({ color: "#fff4d6", emissive: "#ffb84d", emissiveIntensity: 4.0 })
  );
  lampBulb.position.set(0.55, 5.36, -1.4);
  group.add(lampBulb);

  // Subtle overhead electric cables silhouetted against night sky
  const cableMat = new THREE.MeshBasicMaterial({ color: "#151924" });
  for (let i = 0; i < 3; i++) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-6.5, 4.9 - i * 0.22, -2.1),
      new THREE.Vector3(-2.5, 4.35 - i * 0.22, -2.0),
      new THREE.Vector3(1.55, 4.95 - i * 0.22, -1.85)
    );
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.012, 6, false), cableMat);
    group.add(tube);
  }

  // Dedicated HERO 3D SMARTPHONE for Shots #56, #60-#62, #64-#65 (centered at 0, 1.38, 1.35)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(0, 1.38, 1.35);
  phoneGroup.visible = false;

  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.86, 0.036),
    new THREE.MeshStandardMaterial({ color: "#151820", roughness: 0.28, metalness: 0.55 })
  );
  phoneBody.castShadow = true;
  phoneGroup.add(phoneBody);

  // Crisp unlit CanvasTexture screen face
  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.79),
    new THREE.MeshBasicMaterial({ map: phoneSurface.texture })
  );
  phoneScreen.position.z = 0.02;
  phoneGroup.add(phoneScreen);
  group.add(phoneGroup);

  // Closed steel house gate + Tito's boxy SUV ("Fortuner") with headlights (toggleable)
  const gateScene = new THREE.Group();
  gateScene.position.set(...STREET_GATE_POS);
  gateScene.visible = false;
  const gateMat = new THREE.MeshStandardMaterial({ color: "#2b3a4a", roughness: 0.45, metalness: 0.65 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: "#d8cdb8", roughness: 0.85 });
  for (const px of [-1.75, 1.75]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.5, 0.4), pillarMat);
    pillar.position.set(px, 1.25, 0);
    pillar.castShadow = true;
    gateScene.add(pillar);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 10),
      new THREE.MeshStandardMaterial({ color: "#fff2cc", emissive: "#ffb347", emissiveIntensity: 2.4 })
    );
    cap.position.set(px, 2.62, 0);
    gateScene.add(cap);
  }
  for (let i = 0; i < 15; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.05, 0.05), gateMat);
    bar.position.set(-1.43 + i * 0.205, 1.08, 0);
    gateScene.add(bar);
  }
  for (const ry of [0.18, 1.08, 2.0]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.08, 0.07), gateMat);
    rail.position.set(0, ry, 0);
    gateScene.add(rail);
  }
  // SUV on the street side of the gate (z > 0), facing the gate (headlights toward -z)
  const suv = new THREE.Group();
  suv.position.set(0, 0, 2.6);
  const paint = new THREE.MeshStandardMaterial({ color: "#e9ecef", roughness: 0.28, metalness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ color: "#1b2433", roughness: 0.1, metalness: 0.7 });
  const tyre = new THREE.MeshStandardMaterial({ color: "#121316", roughness: 0.8 });
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.78, 4.4), paint);
  lower.position.y = 0.72;
  lower.castShadow = true;
  suv.add(lower);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.66, 2.6), paint);
  cabin.position.set(0, 1.42, 0.3);
  cabin.castShadow = true;
  suv.add(cabin);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.52, 0.04), glass);
  ws.position.set(0, 1.44, -1.0);
  ws.rotation.x = -0.35;
  suv.add(ws);
  for (const sx of [-0.87, 0.87]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.46, 2.2), glass);
    side.position.set(sx, 1.46, 0.32);
    suv.add(side);
    for (const wz of [-1.38, 1.38]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 20), tyre);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, 0.38, wz);
      suv.add(wheel);
    }
  }
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.28, 0.04), new THREE.MeshStandardMaterial({ color: "#20242c", metalness: 0.6, roughness: 0.4 }));
  grille.position.set(0, 0.82, -2.21);
  suv.add(grille);
  const headMat = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff6d8", emissiveIntensity: 5.0 });
  for (const hx of [-0.7, 0.7]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.04), headMat);
    hl.position.set(hx, 0.9, -2.22);
    suv.add(hl);
  }
  const plateTex = (() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 88);
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 50px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ABC 1234", 128, 52);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  disposables.push(plateTex);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshBasicMaterial({ map: plateTex }));
  plate.position.set(0, 0.6, -2.23);
  plate.rotation.y = Math.PI;
  suv.add(plate);
  const beam = new THREE.SpotLight("#fff1d0", 40, 9, 0.5, 0.6, 1.4);
  beam.position.set(0, 0.9, -2.3);
  beam.target.position.set(0, 0.6, -6);
  suv.add(beam);
  suv.add(beam.target);
  gateScene.add(suv);
  group.add(gateScene);

  // Warm streetlamp key light vs cool indigo night ambient & blue smartphone glow
  const keyLightPos = new THREE.Vector3(0.65, 5.1, -0.8);
  const streetKey = new THREE.DirectionalLight("#ffc57a", 2.2);
  streetKey.position.copy(keyLightPos);
  streetKey.castShadow = true;
  streetKey.shadow.mapSize.set(2048, 2048);
  streetKey.shadow.bias = -0.0004;
  group.add(streetKey);

  const nightHemi = new THREE.HemisphereLight("#4a66a8", "#1d1c24", 1.15);
  group.add(nightHemi);

  const lampPool = new THREE.PointLight("#ffad4d", 26, 13, 1.45);
  lampPool.position.set(0.55, 4.9, -1.2);
  group.add(lampPool);

  const phoneGlow = new THREE.PointLight("#60a5fa", 0, 4.0, 1.6);
  phoneGlow.position.set(0, 1.38, 1.72);
  group.add(phoneGlow);

  return {
    group,
    keyLightPos,
    setPhoneState: (visible: boolean, state?: PhoneScreenState) => {
      phoneGroup.visible = visible;
      if (state) phoneSurface.update(state);
    },
    setPhoneTransform: (pos: [number, number, number], scale = 1.0, rotY = 0) => {
      phoneGroup.position.set(pos[0], pos[1], pos[2]);
      phoneGroup.scale.setScalar(scale);
      phoneGroup.rotation.y = rotY;
    },
    setGateScene: (visible: boolean, honk = 0) => {
      gateScene.visible = visible;
      headMat.emissiveIntensity = 5.0 + honk * 6.0;
      beam.intensity = 40 + honk * 40;
    },
    setCoolPhoneMood: (cool: boolean) => {
      streetKey.intensity = cool ? 0.65 : 2.2;
      lampPool.intensity = cool ? 9.0 : 26.0;
      phoneGlow.intensity = cool ? 8.5 : 0.8;
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
