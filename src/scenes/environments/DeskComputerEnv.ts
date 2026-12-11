// S4: Desk Computer Corner (ZERO environment outlines, clean stylized PBR + live code-animated 3D monitor).
// Features from report.html (Shots #17, #38-#40):
//   - Dark cozy desk corner with warm wood desktop, sleek 3D widescreen monitor, keyboard, mouse & desk mug
//   - Live ComputerScreenSurface CanvasTexture mapped onto the 3D display:
//     * Shot #17: blue work analytics dashboard (bar + line charts)
//     * Shots #38-#40: 'Mga Bayarin' Tagalog bills tracker with bright green PAID badges!
//   - Subtle cool/neutral monitor light spilling realistically onto the desk surface.
import * as THREE from "three";
import { ComputerScreenState, ComputerScreenSurface } from "../../screens/diegeticScreens";
import { createPaintedWallPBR, createWoodPlankPBR } from "../pbrTextures";
import { BuiltEnvironment } from "./GarageEnv";

export interface DeskComputerEnv extends BuiltEnvironment {
  setScreenState: (state: ComputerScreenState) => void;
}

export function buildDeskComputerEnvironment(): DeskComputerEnv {
  const group = new THREE.Group();
  group.name = "env_desk_computer";
  const disposables: Array<{ dispose: () => void }> = [];

  const wallPBR = createPaintedWallPBR("#282c38", 3, 2);
  const deskWood = createWoodPlankPBR("#764c2e", "#3d2414", 2, 2);
  const screenSurface = new ComputerScreenSurface(1024, 640);
  disposables.push(
    wallPBR.map,
    wallPBR.roughnessMap,
    wallPBR.normalMap,
    deskWood.map,
    deskWood.roughnessMap,
    deskWood.normalMap,
    screenSurface
  );

  // Room back wall & warm wooden study desk
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4.4),
    new THREE.MeshStandardMaterial({
      map: wallPBR.map,
      roughnessMap: wallPBR.roughnessMap,
      normalMap: wallPBR.normalMap,
      roughness: 0.88,
    })
  );
  backWall.position.set(0, 2.0, -1.25);
  backWall.receiveShadow = true;
  group.add(backWall);

  const woodMat = new THREE.MeshStandardMaterial({
    map: deskWood.map,
    roughnessMap: deskWood.roughnessMap,
    normalMap: deskWood.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.48,
  });
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.07, 1.0), woodMat);
  deskTop.position.set(0, 0.76, -0.58);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  group.add(deskTop);

  for (const lx of [-1.0, 1.0]) {
    for (const lz of [-0.98, -0.18]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.76, 0.07), woodMat);
      leg.position.set(lx, 0.38, lz);
      group.add(leg);
    }
  }

  // Sleek 3D Widescreen Monitor centered at (0, 1.24, -0.76)
  const monGroup = new THREE.Group();
  monGroup.position.set(0, 1.24, -0.76);

  const bezelMat = new THREE.MeshStandardMaterial({ color: "#151820", roughness: 0.34, metalness: 0.35 });
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.24), bezelMat);
  standBase.position.set(0, -0.435, 0);
  monGroup.add(standBase);

  const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.045), bezelMat);
  standNeck.position.set(0, -0.26, -0.04);
  monGroup.add(standNeck);

  const casing = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.74, 0.055), bezelMat);
  casing.castShadow = true;
  monGroup.add(casing);

  // Crisp unlit CanvasTexture screen face (16:10) so 'Mga Bayarin' & PAID tags stay 100% razor sharp!
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.66),
    new THREE.MeshBasicMaterial({ map: screenSurface.texture })
  );
  screenMesh.position.z = 0.03;
  monGroup.add(screenMesh);

  // Tiny monitor power LED
  const monLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.01, 0.01),
    new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#38bdf8", emissiveIntensity: 2.2 })
  );
  monLed.position.set(0.48, -0.35, 0.028);
  monGroup.add(monLed);
  group.add(monGroup);

  // Keyboard, mouse pad, mouse, notebook & ceramic mug on desk
  const kb = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.026, 0.19),
    new THREE.MeshStandardMaterial({ color: "#20242e", roughness: 0.5 })
  );
  kb.position.set(-0.06, 0.81, -0.32);
  kb.castShadow = true;
  group.add(kb);

  const mouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.026, 0.12),
    new THREE.MeshStandardMaterial({ color: "#262b36", roughness: 0.4 })
  );
  mouse.position.set(0.38, 0.81, -0.32);
  group.add(mouse);

  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.05, 0.12, 18),
    new THREE.MeshStandardMaterial({ color: "#d8cfc2", roughness: 0.35 })
  );
  mug.position.set(-0.68, 0.855, -0.34);
  mug.castShadow = true;
  group.add(mug);

  // Desk lamp emitting subtle warm edge fill from left vs cool blue monitor glow!
  const lampHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: "#2d323e", metalness: 0.5, roughness: 0.35 })
  );
  lampHead.position.set(-0.78, 1.38, -0.78);
  lampHead.rotation.z = -0.55;
  group.add(lampHead);

  // Neutral-cool monitor spill lighting + warm desk accent
  const keyLightPos = new THREE.Vector3(-0.9, 2.2, 1.4);
  const key = new THREE.DirectionalLight("#dbeafe", 1.35);
  key.position.copy(keyLightPos);
  key.castShadow = true;
  group.add(key);

  const hemi = new THREE.HemisphereLight("#8cb6e8", "#2d2624", 0.95);
  group.add(hemi);

  const screenGlow = new THREE.PointLight("#60a5fa", 7.5, 4.5, 1.6);
  screenGlow.position.set(0, 1.24, -0.22);
  group.add(screenGlow);

  const warmDeskLamp = new THREE.PointLight("#ffbe78", 5.2, 4.0, 1.8);
  warmDeskLamp.position.set(-0.72, 1.28, -0.68);
  group.add(warmDeskLamp);

  // Initialize default screen frame
  screenSurface.update({ mode: "dashboard", timeSec: 0 });

  return {
    group,
    keyLightPos,
    setScreenState: (state: ComputerScreenState) => {
      screenSurface.update(state);
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
