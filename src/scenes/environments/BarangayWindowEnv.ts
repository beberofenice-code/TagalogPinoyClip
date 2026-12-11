// S2: Neighbor's Window & Night Barangay Street Peek (ZERO environment outlines, clean stylized PBR).
// Features from report.html (Shots #24-#27, #29-#31, #49):
//   - Beige concrete Filipino house wall with recessed jalousie/wooden window frame
//   - Window sill at WINDOW_SILL_Y = 1.02m so Aling Susan peeks cleanly right over it!
//   - Wooden doorframe edge for Shot #29 quick doorframe flash
//   - Night Philippine neighborhood street outside with warm amber streetlamp & animated distant passer-by!
import * as THREE from "three";
import { createConcreteFloorPBR, createPaintedWallPBR, createWoodPlankPBR } from "../pbrTextures";
import { BuiltEnvironment } from "./GarageEnv";

export const WINDOW_SILL_Y = 1.02;

export interface BarangayWindowEnv extends BuiltEnvironment {
  /** Move distant street passer-by silhouette along X axis (Shot #31). */
  setPasserbyX: (x: number) => void;
  /** Morning daylight mode (bright sky, cool-white sun, neighbor window glows off). */
  setDaytime: (day: boolean) => void;
  /** Tricycle silhouette x position on the far street (null hides it). */
  setTricycleX: (x: number | null) => void;
}

export function buildBarangayWindowEnvironment(): BarangayWindowEnv {
  const group = new THREE.Group();
  group.name = "env_barangay_window";
  const disposables: Array<{ dispose: () => void }> = [];

  const beigeWall = createPaintedWallPBR("#e5d5bc", 3, 2);
  const woodPBR = createWoodPlankPBR("#6e4326", "#3d2211", 2, 2);
  const roadPBR = createConcreteFloorPBR(4, 4);
  disposables.push(
    beigeWall.map,
    beigeWall.roughnessMap,
    beigeWall.normalMap,
    woodPBR.map,
    woodPBR.roughnessMap,
    woodPBR.normalMap,
    roadPBR.map,
    roadPBR.roughnessMap,
    roadPBR.normalMap
  );

  const wallMat = new THREE.MeshStandardMaterial({
    map: beigeWall.map,
    roughnessMap: beigeWall.roughnessMap,
    normalMap: beigeWall.normalMap,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.88,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodPBR.map,
    roughnessMap: woodPBR.roughnessMap,
    normalMap: woodPBR.normalMap,
    roughness: 0.56,
  });

  // Beige house wall surrounding open window cutout [-0.72..+0.72, y 1.02..2.22] at z = 0
  const wallBottom = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.02, 0.24), wallMat);
  wallBottom.position.set(0, 0.51, 0);
  wallBottom.receiveShadow = true;
  group.add(wallBottom);

  const wallTop = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.9, 0.24), wallMat);
  wallTop.position.set(0, 3.17, 0);
  group.add(wallTop);

  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(3.28, 1.24, 0.24), wallMat);
  wallLeft.position.set(-2.36, 1.62, 0);
  group.add(wallLeft);

  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(3.28, 1.24, 0.24), wallMat);
  wallRight.position.set(2.36, 1.62, 0);
  group.add(wallRight);

  // Wooden window frame & deep window sill
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 0.38), woodMat);
  sill.position.set(0, 1.0, 0.02);
  sill.castShadow = true;
  sill.receiveShadow = true;
  group.add(sill);

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.09, 0.3), woodMat);
  topTrim.position.set(0, 2.24, 0);
  group.add(topTrim);

  for (const sx of [-0.76, 0.76]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.28, 0.3), woodMat);
    jamb.position.set(sx, 1.62, 0);
    group.add(jamb);
  }

  // Open Filipino jalousie glass/wood louver strips tucked neatly at top edge of window
  const louverMat = new THREE.MeshStandardMaterial({ color: "#b6c5d4", roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.6 });
  for (let i = 0; i < 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.015), louverMat);
    slat.position.set(0, 2.12 - i * 0.08, 0.04);
    slat.rotation.x = 0.72;
    group.add(slat);
  }

  // Interior wooden doorframe at right (x = 2.05, z = 1.25) for Shot #29 quick doorframe flash!
  const doorFrame = new THREE.Group();
  doorFrame.position.set(2.05, 0, 1.3);
  const dfPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.2), woodMat);
  dfPost.position.set(0, 1.3, 0);
  doorFrame.add(dfPost);
  const dfHeader = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.2), woodMat);
  dfHeader.position.set(0.6, 2.55, 0);
  doorFrame.add(dfHeader);
  group.add(doorFrame);

  // Night barangay street outside behind the window (z = -1.5 .. -12)
  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 16),
    new THREE.MeshStandardMaterial({
      map: roadPBR.map,
      roughnessMap: roadPBR.roughnessMap,
      normalMap: roadPBR.normalMap,
      roughness: 0.8,
      color: "#525866",
    })
  );
  street.rotation.x = -Math.PI / 2;
  street.position.set(0, 0, -6.8);
  street.receiveShadow = true;
  group.add(street);

  const neighborWins: THREE.Mesh[] = [];
  // Distant neighbor house facades across the street (soft bokeh backdrop!)
  const acrossWallMat = new THREE.MeshStandardMaterial({ color: "#8c7a66", roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#4e342e", roughness: 0.82 });
  for (const [hx, hz, hw, hh] of [
    [-4.2, -9.2, 4.4, 3.8],
    [0.8, -9.8, 4.8, 4.2],
    [5.8, -9.0, 4.2, 3.6],
  ]) {
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, 2.5), acrossWallMat);
    hBody.position.set(hx, hh / 2, hz);
    group.add(hBody);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.72, 1.1, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(hx, hh + 0.5, hz);
    group.add(roof);
    // Soft warm neighbor window glow
    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 0.9),
      new THREE.MeshStandardMaterial({ color: "#fff0c8", emissive: "#ffae54", emissiveIntensity: 1.8 })
    );
    win.position.set(hx, 1.9, hz + 1.27);
    group.add(win);
    neighborWins.push(win);
  }

  // Streetlamp pole casting warm amber pool onto the night street
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 5.2, 12),
    new THREE.MeshStandardMaterial({ color: "#4b4f58", roughness: 0.85 })
  );
  pole.position.set(2.4, 2.6, -5.6);
  group.add(pole);
  const lampHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 12),
    new THREE.MeshStandardMaterial({ color: "#fff2cc", emissive: "#ffb347", emissiveIntensity: 3.4 })
  );
  lampHead.position.set(2.05, 4.9, -5.4);
  group.add(lampHead);

  // Distant passer-by silhouette walking down the barangay street (Shot #31)
  const passerby = new THREE.Group();
  passerby.position.set(-1.6, 0, -6.2);
  const silMat = new THREE.MeshStandardMaterial({ color: "#1c2230", roughness: 0.9 });
  const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), silMat);
  pHead.position.y = 1.56;
  passerby.add(pHead);
  const pBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.62, 6, 12), silMat);
  pBody.position.y = 1.02;
  passerby.add(pBody);
  group.add(passerby);

  // Tricycle silhouette (sidecar + motorbike) for the morning street pass
  const trike = new THREE.Group();
  trike.visible = false;
  trike.position.set(-3, 0, -6.6);
  const trikeMat = new THREE.MeshStandardMaterial({ color: "#1f6f5c", roughness: 0.6, metalness: 0.2 });
  const sidecar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, 1.0), trikeMat);
  sidecar.position.set(0, 0.95, 0.35);
  trike.add(sidecar);
  const roofT = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.15), new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.6 }));
  roofT.position.set(0, 1.62, 0.35);
  trike.add(roofT);
  const bike = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.25), new THREE.MeshStandardMaterial({ color: "#222", roughness: 0.5 }));
  bike.position.set(0, 0.62, -0.35);
  trike.add(bike);
  const rider = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.5, 6, 12), silMat);
  rider.position.set(0.1, 1.2, -0.35);
  trike.add(rider);
  for (const [wx, wz] of [[-0.45, -0.35], [0.45, -0.35], [0.35, 0.8]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 16), new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.8 }));
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.26, wz);
    trike.add(w);
  }
  group.add(trike);

  // Warm interior/window lighting + night streetlamp pool
  const keyLightPos = new THREE.Vector3(-1.8, 3.0, 2.8);
  const key = new THREE.DirectionalLight("#ffd5a6", 2.3);
  key.position.copy(keyLightPos);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  group.add(key);

  const hemi = new THREE.HemisphereLight("#ffddb8", "#353c52", 1.35);
  group.add(hemi);

  const streetPt = new THREE.PointLight("#ffad52", 26, 15, 1.5);
  streetPt.position.set(2.0, 4.4, -5.2);
  group.add(streetPt);

  return {
    group,
    keyLightPos,
    setPasserbyX: (x: number) => {
      passerby.position.x = x;
    },
    setDaytime: (day: boolean) => {
      hemi.color.set(day ? "#dbeaff" : "#ffddb8");
      hemi.groundColor.set(day ? "#8a7a62" : "#353c52");
      hemi.intensity = day ? 2.1 : 1.35;
      key.color.set(day ? "#fff1dc" : "#ffd5a6");
      key.intensity = day ? 2.8 : 2.3;
      streetPt.intensity = day ? 0 : 26;
      neighborWins.forEach((w) => ((w.material as THREE.MeshStandardMaterial).emissiveIntensity = day ? 0 : 1.8));
      (lampHead.material as THREE.MeshStandardMaterial).emissiveIntensity = day ? 0 : 3.4;
    },
    setTricycleX: (x: number | null) => {
      trike.visible = x !== null;
      if (x !== null) trike.position.x = x;
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
