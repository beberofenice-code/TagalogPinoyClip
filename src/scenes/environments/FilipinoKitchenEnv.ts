// S3: Warm Filipino Kitchen (ZERO environment outlines, clean stylized PBR).
// Features from report.html (Shots #34-#36):
//   - Wood-grain upper & lower Filipino kitchen cabinets, tiled backsplash, granite/wood counter
//   - Gas stove + stainless cooking pot with subtle rising steam wisps
//   - Warm intimate tungsten overhead light framing Mama standing quietly with her floating wooden sandok!
import * as THREE from "three";
import { createCeramicTilePBR, createPaintedWallPBR, createWoodPlankPBR } from "../pbrTextures";
import { BuiltEnvironment } from "./GarageEnv";

export function buildFilipinoKitchenEnvironment(): BuiltEnvironment {
  const group = new THREE.Group();
  group.name = "env_filipino_kitchen";
  const disposables: Array<{ dispose: () => void }> = [];

  const wallPBR = createPaintedWallPBR("#e8d9c0", 3, 2);
  const floorTile = createCeramicTilePBR("#c8b296", "#8c7760", 4, 4, 4);
  const backsplash = createCeramicTilePBR("#f0e6d8", "#b9aa96", 6, 3, 6);
  const cabinetWood = createWoodPlankPBR("#8c5832", "#4e2d15", 2, 2);

  disposables.push(
    wallPBR.map,
    wallPBR.roughnessMap,
    wallPBR.normalMap,
    floorTile.map,
    floorTile.roughnessMap,
    floorTile.normalMap,
    backsplash.map,
    backsplash.roughnessMap,
    backsplash.normalMap,
    cabinetWood.map,
    cabinetWood.roughnessMap,
    cabinetWood.normalMap
  );

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.MeshStandardMaterial({
      map: floorTile.map,
      roughnessMap: floorTile.roughnessMap,
      normalMap: floorTile.normalMap,
      roughness: 0.55,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallPBR.map,
    roughnessMap: wallPBR.roughnessMap,
    normalMap: wallPBR.normalMap,
    roughness: 0.86,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.2), wallMat);
  backWall.position.set(0, 2.1, -1.75);
  backWall.receiveShadow = true;
  group.add(backWall);

  const sideWallL = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.2), wallMat);
  sideWallL.rotation.y = Math.PI / 2;
  sideWallL.position.set(-2.9, 2.1, 1.2);
  group.add(sideWallL);

  // Tiled backsplash band between lower counter & upper wood-grain cabinets
  const splashMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 0.92),
    new THREE.MeshStandardMaterial({
      map: backsplash.map,
      roughnessMap: backsplash.roughnessMap,
      normalMap: backsplash.normalMap,
      roughness: 0.36,
    })
  );
  splashMesh.position.set(0, 1.38, -1.73);
  splashMesh.receiveShadow = true;
  group.add(splashMesh);

  const woodMat = new THREE.MeshStandardMaterial({
    map: cabinetWood.map,
    roughnessMap: cabinetWood.roughnessMap,
    normalMap: cabinetWood.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.5,
  });
  const handleMat = new THREE.MeshStandardMaterial({ color: "#c9a468", metalness: 0.72, roughness: 0.3 });

  // Lower wood-grain cabinets + stone countertop
  const lowerCab = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.86, 0.72), woodMat);
  lowerCab.position.set(0, 0.43, -1.38);
  lowerCab.castShadow = true;
  lowerCab.receiveShadow = true;
  group.add(lowerCab);

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(5.52, 0.07, 0.78),
    new THREE.MeshStandardMaterial({ color: "#4e4945", roughness: 0.32, metalness: 0.1 })
  );
  counterTop.position.set(0, 0.895, -1.36);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  group.add(counterTop);

  // Upper hanging wood-grain kitchen cabinets (signature visual note in report.html!)
  for (let i = -2; i <= 2; i++) {
    const uCab = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.82, 0.44), woodMat);
    uCab.position.set(i * 1.04, 2.26, -1.52);
    uCab.castShadow = true;
    uCab.receiveShadow = true;
    group.add(uCab);

    const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.7, 0.03), woodMat);
    doorTrim.position.set(i * 1.04, 2.26, -1.29);
    group.add(doorTrim);

    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 10), handleMat);
    knob.position.set(i * 1.04 + (i < 0 ? 0.32 : -0.32), 2.04, -1.25);
    group.add(knob);
  }

  // Stainless cooking pot on stovetop (behind Mama) + seasoning jars
  const stove = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.08, 0.52),
    new THREE.MeshStandardMaterial({ color: "#2b2f38", metalness: 0.55, roughness: 0.35 })
  );
  stove.position.set(-0.68, 0.96, -1.34);
  group.add(stove);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.16, 0.2, 22),
    new THREE.MeshStandardMaterial({ color: "#cfd6e0", metalness: 0.78, roughness: 0.24 })
  );
  pot.position.set(-0.68, 1.1, -1.34);
  pot.castShadow = true;
  group.add(pot);

  // Warm intimate tungsten kitchen lights
  const keyLightPos = new THREE.Vector3(0.5, 3.1, 2.2);
  const key = new THREE.DirectionalLight("#ffd9ac", 2.35);
  key.position.copy(keyLightPos);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  group.add(key);

  const hemi = new THREE.HemisphereLight("#ffe4c2", "#6d482e", 1.5);
  group.add(hemi);

  const underCabGlow = new THREE.PointLight("#ffc278", 11, 7.5, 1.6);
  underCabGlow.position.set(0, 1.75, -1.15);
  group.add(underCabGlow);

  return {
    group,
    keyLightPos,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
