// S5: Stairs, Doorway & Wi-Fi Router Wall Socket Corner (ZERO environment outlines, clean stylized PBR).
// Features from report.html (Shots #45-#47, #50-#53, #57):
//   - Wooden Filipino staircase (top landing STAIRS_TOP_Y = 1.60m + 8 descending treads + wooden handrail)
//   - Front hallway doorway for protagonist's exit (Shot #57)
//   - Detailed 3D Wall Power Outlet + animated power plug pull + dual-antenna black Wi-Fi Router
//     whose 4 glowing status LEDs (PWR, PON, LAN, WIFI) extinguish ONE BY ONE when unplugged!
import * as THREE from "three";
import { createCeramicTilePBR, createPaintedWallPBR, createWoodPlankPBR } from "../pbrTextures";
import { BuiltEnvironment } from "./GarageEnv";

export const STAIRS_TOP_Y = 1.6;

export interface RouterControlState {
  /** 0 = fully plugged into wall socket, 1 = completely pulled out & dangling. */
  plugPull: number;
  /** Number of glowing router LEDs remaining lit (4 -> 3 -> 2 -> 1 -> 0). */
  activeLeds: number;
}

export interface StairsRouterEnv extends BuiltEnvironment {
  setRouterState: (state: RouterControlState) => void;
}

export interface StairsOptions {
  /**
   * "router" (default): Wi-Fi router + wall socket corner.
   * "smart_gate": wall-mounted smart-gate control panel by the front door whose 4 LEDs turn
   * green -> red one by one (activeLeds = number still green).
   */
  variant?: "router" | "smart_gate";
}

/** Smart-gate panel world position (center of the 4 LEDs) for camera framing. */
export const SMART_GATE_PANEL_POS: [number, number, number] = [1.72, 1.36, -1.86];

function createGatePanelLabel(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f4f6f8";
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = "#0f172a";
  ctx.font = "900 58px 'Inter', 'Arial Black', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SMARTGATE", 256, 86);
  ctx.fillStyle = "#475569";
  ctx.font = "700 32px 'Inter', sans-serif";
  ctx.fillText("HOME ACCESS", 256, 144);
  ctx.font = "800 30px 'Inter', sans-serif";
  ["ADMIN", "FORTUNER", "PAOLO", "GUEST"].forEach((t, i) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#1e293b";
    ctx.fillText(t, 150, 250 + i * 92);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function buildStairsRouterEnvironment(opts: StairsOptions = {}): StairsRouterEnv {
  const variant = opts.variant ?? "router";
  const group = new THREE.Group();
  group.name = "env_stairs_router";
  const disposables: Array<{ dispose: () => void }> = [];

  const wallPBR = createPaintedWallPBR("#e6d5bc", 3, 2);
  const floorTile = createCeramicTilePBR("#c8a882", "#8b6d4c", 4, 4, 4);
  const woodPBR = createWoodPlankPBR("#7d4c2a", "#432410", 2, 2);

  disposables.push(
    wallPBR.map,
    wallPBR.roughnessMap,
    wallPBR.normalMap,
    floorTile.map,
    floorTile.roughnessMap,
    floorTile.normalMap,
    woodPBR.map,
    woodPBR.roughnessMap,
    woodPBR.normalMap
  );

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallPBR.map,
    roughnessMap: wallPBR.roughnessMap,
    normalMap: wallPBR.normalMap,
    roughness: 0.86,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodPBR.map,
    roughnessMap: woodPBR.roughnessMap,
    normalMap: woodPBR.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.52,
  });

  // Floor & hallway walls
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshStandardMaterial({
      map: floorTile.map,
      roughnessMap: floorTile.roughnessMap,
      normalMap: floorTile.normalMap,
      roughness: 0.56,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.8), wallMat);
  backWall.position.set(0, 2.4, -2.0);
  backWall.receiveShadow = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.8), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-3.4, 2.4, 1.5);
  group.add(leftWall);

  // 1. WOODEN FILIPINO STAIRCASE (left-center: descending from x = -2.15, y = 1.60 down to x = -0.15, y = 0)
  const stairs = new THREE.Group();
  const topLanding = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 1.45), woodMat);
  topLanding.position.set(-2.55, STAIRS_TOP_Y - 0.08, -1.15);
  topLanding.castShadow = true;
  topLanding.receiveShadow = true;
  stairs.add(topLanding);

  const steps = 8;
  for (let i = 0; i < steps; i++) {
    const sy = STAIRS_TOP_Y - (i + 1) * (STAIRS_TOP_Y / steps);
    const sx = -1.78 + i * 0.24;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 1.42), woodMat);
    tread.position.set(sx, sy + 0.035, -1.15);
    tread.castShadow = true;
    tread.receiveShadow = true;
    stairs.add(tread);

    const riser = new THREE.Mesh(new THREE.BoxGeometry(0.05, STAIRS_TOP_Y / steps, 1.4), woodMat);
    riser.position.set(sx - 0.12, sy - 0.07, -1.15);
    stairs.add(riser);
  }

  // Banister posts & sloped handrail
  const postTop = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.95, 0.09), woodMat);
  postTop.position.set(-1.82, STAIRS_TOP_Y + 0.44, -0.46);
  stairs.add(postTop);
  const postBot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.95, 0.09), woodMat);
  postBot.position.set(0.05, 0.48, -0.46);
  stairs.add(postBot);

  const rail = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.07, 0.08), woodMat);
  rail.position.set(-0.88, 1.54, -0.46);
  rail.rotation.z = -0.68;
  stairs.add(rail);
  group.add(stairs);

  // 2. ROUTER SHELF & WALL POWER SOCKET CORNER (center-right: x = 1.25, z = -1.92) — Climax Payback Prop!
  const routerCorner = new THREE.Group();
  routerCorner.position.set(1.25, 0, -1.92);

  // Small wall wooden console table holding the Wi-Fi Router
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.36), woodMat);
  shelf.position.set(0, 0.92, 0.14);
  shelf.castShadow = true;
  shelf.receiveShadow = true;
  routerCorner.add(shelf);

  // Black dual-antenna 3D Wi-Fi Router sitting on shelf (y = 0.98)
  const routerMat = new THREE.MeshStandardMaterial({ color: "#191c24", roughness: 0.36, metalness: 0.28 });
  const routerBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.068, 0.22), routerMat);
  routerBody.position.set(0, 0.985, 0.14);
  routerBody.castShadow = true;
  routerCorner.add(routerBody);

  // Dual upright antennas
  for (const ax of [-0.14, 0.14]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.26, 10), routerMat);
    ant.position.set(ax, 1.12, 0.05);
    ant.rotation.z = ax < 0 ? 0.12 : -0.12;
    routerCorner.add(ant);
  }

  // 4 INDIVIDUAL GLOWING ROUTER LEDS (PWR, PON, LAN, WIFI) — die one by one in Shot #53!
  const ledColors = ["#22c55e", "#22c55e", "#38bdf8", "#4ade80"];
  const ledMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshStandardMaterial({
      color: ledColors[i],
      emissive: ledColors[i],
      emissiveIntensity: 2.2,
      roughness: 0.72,
      metalness: 0.0,
    });
    ledMats.push(mat);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.01), mat);
    led.position.set(-0.096 + i * 0.064, 0.985, 0.253);
    routerCorner.add(led);
  }

  // Wall Power Outlet Plate below the router shelf (y = 0.56)
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.21, 0.022),
    new THREE.MeshStandardMaterial({ color: "#f2efe9", roughness: 0.4 })
  );
  plate.position.set(0, 0.56, 0.01);
  routerCorner.add(plate);

  const slotMat = new THREE.MeshStandardMaterial({ color: "#15171d", roughness: 0.8 });
  for (const sy of [0.59, 0.52]) {
    for (const sx of [-0.022, 0.022]) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.028, 0.026), slotMat);
      slot.position.set(sx, sy, 0.012);
      routerCorner.add(slot);
    }
  }

  // Animated 3D Power Plug + metallic prongs + curved power cord looping smoothly up into the router back!
  const plugGroup = new THREE.Group();
  plugGroup.position.set(0, 0.59, 0.045);
  const plugBody = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.052, 0.056), routerMat);
  plugBody.castShadow = true;
  plugGroup.add(plugBody);
  const prongMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.85, roughness: 0.2 });
  for (const px of [-0.02, 0.02]) {
    const prong = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.022, 0.036), prongMat);
    prong.position.set(px, 0, -0.04);
    plugGroup.add(prong);
  }
  routerCorner.add(plugGroup);

  const cordMesh = new THREE.Mesh(new THREE.BufferGeometry(), routerMat);
  routerCorner.add(cordMesh);

  const rebuildCord = (plugPos: THREE.Vector3) => {
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(plugPos.x, plugPos.y - 0.02, plugPos.z + 0.02),
      new THREE.Vector3(plugPos.x - 0.14, plugPos.y - 0.04, plugPos.z + 0.1),
      new THREE.Vector3(-0.18, 0.84, 0.16),
      new THREE.Vector3(-0.08, 0.96, 0.08)
    );
    cordMesh.geometry.dispose();
    cordMesh.geometry = new THREE.TubeGeometry(curve, 18, 0.009, 8, false);
  };
  rebuildCord(plugGroup.position);

  if (variant === "router") group.add(routerCorner);

  // SMART-GATE PANEL variant (by the front door): white wall panel, 4 LEDs green -> red
  const gateLedMats: THREE.MeshBasicMaterial[] = [];
  if (variant === "smart_gate") {
    const panel = new THREE.Group();
    panel.position.set(SMART_GATE_PANEL_POS[0], SMART_GATE_PANEL_POS[1], SMART_GATE_PANEL_POS[2]);
    const labelTex = createGatePanelLabel();
    disposables.push(labelTex);
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.33, 0.04),
      new THREE.MeshStandardMaterial({ color: "#e8ebef", roughness: 0.35, metalness: 0.1 })
    );
    box.castShadow = true;
    panel.add(box);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), new THREE.MeshBasicMaterial({ map: labelTex }));
    face.position.z = 0.021;
    panel.add(face);
    for (let i = 0; i < 4; i++) {
      // Unlit HDR color (>1) so the LEDs read as lit and catch the selective bloom
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 2.6, 0.5), toneMapped: false });
      gateLedMats.push(mat);
      const led = new THREE.Mesh(new THREE.CircleGeometry(0.017, 20), mat);
      // align with the label rows (canvas y 250 + i*92 of 640 -> plane y)
      const yCanvas = 250 + i * 92;
      led.position.set(-0.075, 0.15 - (yCanvas / 640) * 0.3, 0.0225);
      panel.add(led);
    }
    group.add(panel);
  }

  // 3. FRONT HALLWAY EXIT DOOR (far right: x = 2.65, z = -1.94) for Shot #57
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.32, 0.12), woodMat);
  doorFrame.position.set(2.65, 1.16, -1.94);
  group.add(doorFrame);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 2.18, 0.06),
    new THREE.MeshStandardMaterial({ color: "#58331c", roughness: 0.54 })
  );
  doorLeaf.position.set(2.65, 1.1, -1.9);
  group.add(doorLeaf);
  const doorKnob = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 14, 12),
    new THREE.MeshStandardMaterial({ color: "#d6b05c", metalness: 0.78, roughness: 0.25 })
  );
  doorKnob.position.set(2.26, 1.02, -1.84);
  group.add(doorKnob);

  // Warm Filipino hallway tungsten lighting
  const keyLightPos = new THREE.Vector3(0.4, 3.3, 2.6);
  const key = new THREE.DirectionalLight("#ffd4a0", 2.3);
  key.position.copy(keyLightPos);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  group.add(key);

  const hemi = new THREE.HemisphereLight("#ffe0ba", "#5c3d28", 1.45);
  group.add(hemi);

  const hallBulb = new THREE.PointLight("#ffb668", 15, 11, 1.5);
  hallBulb.position.set(0.3, 3.3, -0.4);
  group.add(hallBulb);

  const ledGlowLight = new THREE.PointLight("#4ade80", 0.75, 1.1, 2.2);
  ledGlowLight.position.set(1.18, 1.0, -1.52);
  group.add(ledGlowLight);

  return {
    group,
    keyLightPos,
    setRouterState: ({ plugPull, activeLeds }: RouterControlState) => {
      const pull = Math.max(0, Math.min(1, plugPull));
      plugGroup.position.set(0, 0.59 - pull * 0.05, 0.045 + pull * 0.16);
      plugGroup.rotation.x = pull * 0.26;
      rebuildCord(plugGroup.position);

      ledMats.forEach((mat, i) => {
        const on = i < activeLeds;
        mat.emissiveIntensity = on ? 2.4 : 0.0;
        mat.color.set(on ? ledColors[i] : "#13161d");
        mat.emissive.set(on ? ledColors[i] : "#000000");
      });
      ledGlowLight.intensity = variant === "router" ? (Math.max(0, activeLeds) / 4) * 0.75 : 0;
      gateLedMats.forEach((mat, i) => {
        const green = i < activeLeds;
        if (green) mat.color.setRGB(0.25, 2.6, 0.5);
        else mat.color.setRGB(2.8, 0.18, 0.14);
      });
    },
    dispose: () => {
      cordMesh.geometry.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
