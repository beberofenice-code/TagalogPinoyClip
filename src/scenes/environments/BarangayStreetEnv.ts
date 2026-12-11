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
}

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
