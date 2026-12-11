// S1: Warm-lit Filipino Sala / Living Room (ZERO environment outlines, clean stylized PBR).
// Features from report.html:
//   - Warm orange night domestic lighting (soft frontal key + warm ceiling fixture + floor lamp)
//   - Red-brown plush sofa (left-center) where Kuya lounges eating chicharon
//   - Tatay's favorite armchair (right) directly beneath a wall-mounted split-type aircon unit
//   - Crisp framed 'ENGINEER Kuya, B.S.' certificate on wall above sofa (readable at every angle)
//   - Analog 8:00 PM wall clock, black TV console, coffee table, warm wood trim & tiled floor
//   - Animated flying green peso cash bills (Shot #21), close-up 3D TV remote insert (Shot #10),
//     and toggleable pink-purple dusk emotional backdrop (Shot #33)!
import * as THREE from "three";
import { createWallCertificateTexture, createWallClockTexture } from "../../screens/diegeticScreens";
import { createCeramicTilePBR, createFabricPBR, createPaintedWallPBR, createWoodPlankPBR } from "../pbrTextures";
import { BuiltEnvironment } from "./GarageEnv";

export const SALA_SOFA_SEAT_Y = 0.56;
export const SALA_CHAIR_SEAT_Y = 0.52;

export interface FilipinoLivingRoomEnv extends BuiltEnvironment {
  /** Animate green cash bills flying from Tatay (-right) to Kuya (-left sofa), progress 0..1 (<0 hides). */
  setCashFlight: (progress: number) => void;
  /** Toggle standalone 3D TV remote close-up hero prop (Shot #10). */
  setRemoteHero: (visible: boolean, tiltPhase?: number) => void;
  /** Toggle dramatic pink-purple dusk sky backdrop behind Tatay (Shot #33 emotional isolation beat). */
  setDuskBackdrop: (enabled: boolean) => void;
}

function createDuskSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, "#241642");
  g.addColorStop(0.38, "#6a2e68");
  g.addColorStop(0.72, "#d85f78");
  g.addColorStop(1.0, "#ff9e68");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCashBillTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#3ba458";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#1a522a";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = "#baf0c6";
  ctx.fillRect(22, 22, 212, 84);
  ctx.fillStyle = "#165027";
  ctx.font = "900 44px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("₱500", 128, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface FilipinoLivingRoomOptions {
  /** Optional replacement for the framed wall art above the sofa (e.g. createDebutTarpTexture()). */
  wallArtTexture?: THREE.CanvasTexture;
}

export function buildFilipinoLivingRoomEnvironment(opts: FilipinoLivingRoomOptions = {}): FilipinoLivingRoomEnv {
  const group = new THREE.Group();
  group.name = "env_filipino_living_room";
  const disposables: Array<{ dispose: () => void }> = [];

  const wallPBR = createPaintedWallPBR("#e8d3b3", 3, 2);
  const floorTile = createCeramicTilePBR("#cfa982", "#8e6d4d", 5, 5, 4);
  const woodPBR = createWoodPlankPBR("#7e4e2d", "#452612", 2, 2);
  const sofaPBR = createFabricPBR("#8a392b", "#5c2218", 4, 3);
  const chairPBR = createFabricPBR("#6e3528", "#482018", 3, 3);
  const certTex = opts.wallArtTexture ?? createWallCertificateTexture("ENGINEER", "Kuya, B.S.");
  const clockTex = createWallClockTexture(8, 0);
  const duskTex = createDuskSkyTexture();
  const cashTex = createCashBillTexture();

  disposables.push(
    wallPBR.map,
    wallPBR.roughnessMap,
    wallPBR.normalMap,
    floorTile.map,
    floorTile.roughnessMap,
    floorTile.normalMap,
    woodPBR.map,
    woodPBR.roughnessMap,
    woodPBR.normalMap,
    sofaPBR.map,
    sofaPBR.roughnessMap,
    sofaPBR.normalMap,
    chairPBR.map,
    chairPBR.roughnessMap,
    chairPBR.normalMap,
    certTex,
    clockTex,
    duskTex,
    cashTex
  );

  // Room architecture container (hidden during Shot #33 pink-purple dusk backdrop beat)
  const roomShell = new THREE.Group();
  group.add(roomShell);

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTile.map,
    roughnessMap: floorTile.roughnessMap,
    normalMap: floorTile.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.56,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 10), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomShell.add(floor);

  // Warm woven sala rug
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.016, 2.2),
    new THREE.MeshStandardMaterial({ color: "#b66844", roughness: 0.94 })
  );
  rug.position.set(-0.2, 0.008, 0.45);
  rug.receiveShadow = true;
  roomShell.add(rug);

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallPBR.map,
    roughnessMap: wallPBR.roughnessMap,
    normalMap: wallPBR.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.86,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.4), wallMat);
  backWall.position.set(0, 2.2, -2.25);
  backWall.receiveShadow = true;
  roomShell.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-3.6, 2.2, 1.5);
  leftWall.receiveShadow = true;
  roomShell.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.4), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(3.6, 2.2, 1.5);
  rightWall.receiveShadow = true;
  roomShell.add(rightWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 10),
    new THREE.MeshStandardMaterial({ color: "#f1e3ce", roughness: 0.92 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3.85, 1.5);
  roomShell.add(ceiling);

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodPBR.map,
    roughnessMap: woodPBR.roughnessMap,
    normalMap: woodPBR.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.52,
  });

  // Baseboards + chair rail wood molding
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(11, 0.14, 0.04), woodMat);
  baseBack.position.set(0, 0.07, -2.23);
  roomShell.add(baseBack);

  // 1. RED-BROWN SOFA (x = -1.25, z = -1.38) — Kuya's lounge spot!
  const sofaMat = new THREE.MeshStandardMaterial({
    map: sofaPBR.map,
    roughnessMap: sofaPBR.roughnessMap,
    normalMap: sofaPBR.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.84,
  });
  const sofa = new THREE.Group();
  sofa.position.set(-1.28, 0, -1.36);

  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.44, 0.96), sofaMat);
  sofaBase.position.set(0, 0.34, 0);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  sofa.add(sofaBase);

  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.72, 0.24), sofaMat);
  sofaBack.position.set(0, 0.86, -0.38);
  sofaBack.castShadow = true;
  sofaBack.receiveShadow = true;
  sofa.add(sofaBack);

  for (const ax of [-1.1, 1.1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.96), sofaMat);
    arm.position.set(ax, 0.54, 0);
    arm.castShadow = true;
    arm.receiveShadow = true;
    sofa.add(arm);
  }
  for (const cx of [-0.66, 0, 0.66]) {
    const cush = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.16, 0.74), sofaMat);
    cush.position.set(cx, 0.52, 0.08);
    cush.castShadow = true;
    cush.receiveShadow = true;
    sofa.add(cush);
  }
  for (const lx of [-1.06, 1.06]) {
    for (const lz of [-0.38, 0.38]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.14, 10), woodMat);
      leg.position.set(lx, 0.07, lz);
      sofa.add(leg);
    }
  }
  roomShell.add(sofa);

  // 2. TATAY'S FAVORITE ARMCHAIR (x = 1.38, z = -1.28) right beneath the wall-mounted AC!
  const chairMat = new THREE.MeshStandardMaterial({
    map: chairPBR.map,
    roughnessMap: chairPBR.roughnessMap,
    normalMap: chairPBR.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.82,
  });
  const chair = new THREE.Group();
  chair.position.set(1.38, 0, -1.28);
  chair.rotation.y = -0.18;

  const chSeat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 0.92), chairMat);
  chSeat.position.set(0, 0.3, 0);
  chSeat.castShadow = true;
  chSeat.receiveShadow = true;
  chair.add(chSeat);

  const chBack = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.78, 0.24), chairMat);
  chBack.position.set(0, 0.88, -0.35);
  chBack.castShadow = true;
  chBack.receiveShadow = true;
  chair.add(chBack);

  for (const ax of [-0.46, 0.46]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.9), chairMat);
    arm.position.set(ax, 0.54, 0);
    arm.castShadow = true;
    chair.add(arm);
  }
  roomShell.add(chair);

  // 3. WALL-MOUNTED SPLIT-TYPE AIRCON directly over Tatay's chair (x = 1.38, y = 2.66, z = -2.06)!
  const ac = new THREE.Group();
  ac.position.set(1.38, 2.66, -2.06);
  const acBodyMat = new THREE.MeshStandardMaterial({ color: "#f2f4f7", roughness: 0.32, metalness: 0.08 });
  const acBody = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.34, 0.28), acBodyMat);
  acBody.castShadow = true;
  ac.add(acBody);

  const acVent = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.06, 0.08),
    new THREE.MeshStandardMaterial({ color: "#2b303a", roughness: 0.6 })
  );
  acVent.position.set(0, -0.12, 0.12);
  ac.add(acVent);

  // Glowing green AC power LED (HDR emissive for subtle selective bloom!)
  const acLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.025, 0.02),
    new THREE.MeshStandardMaterial({ color: "#4ade80", emissive: "#22c55e", emissiveIntensity: 2.2 })
  );
  acLed.position.set(0.46, 0.04, 0.145);
  ac.add(acLed);
  roomShell.add(ac);

  // 4. FRAMED 'ENGINEER Kuya, B.S.' CERTIFICATE mounted prominently above Kuya's sofa!
  const certGroup = new THREE.Group();
  certGroup.position.set(-1.18, 2.08, -2.21);
  const certFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.72, 0.045),
    new THREE.MeshStandardMaterial({ color: "#4e2d18", roughness: 0.44 })
  );
  certFrame.castShadow = true;
  certGroup.add(certFrame);

  // Unlit MeshBasicMaterial guarantees razor-sharp readable text under every camera angle
  const certFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.61),
    new THREE.MeshBasicMaterial({ map: certTex })
  );
  certFace.position.z = 0.026;
  certGroup.add(certFace);
  roomShell.add(certGroup);

  // 5. ANALOG WALL CLOCK (8:00 PM) at center-left wall
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0.04, 2.38, -2.21);
  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.05, 32),
    new THREE.MeshStandardMaterial({ color: "#3d2415", roughness: 0.48 })
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.castShadow = true;
  clockGroup.add(clockRim);

  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 32),
    new THREE.MeshBasicMaterial({ map: clockTex })
  );
  clockFace.position.z = 0.028;
  clockGroup.add(clockFace);
  roomShell.add(clockGroup);

  // 6. COFFEE TABLE & BLACK TV CONSOLE (foreground / side depth props)
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-0.35, 0, 0.25);
  const ctTop = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 0.64), woodMat);
  ctTop.position.y = 0.42;
  ctTop.castShadow = true;
  ctTop.receiveShadow = true;
  coffeeTable.add(ctTop);
  for (const lx of [-0.54, 0.54]) {
    for (const lz of [-0.25, 0.25]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), woodMat);
      leg.position.set(lx, 0.21, lz);
      leg.castShadow = true;
      coffeeTable.add(leg);
    }
  }
  roomShell.add(coffeeTable);

  // Black TV on side wall (right-front)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(3.15, 0, 0.45);
  tvGroup.rotation.y = -Math.PI / 2;
  const tvCab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.56, 0.44), woodMat);
  tvCab.position.y = 0.28;
  tvCab.castShadow = true;
  tvGroup.add(tvCab);
  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.74, 0.06),
    new THREE.MeshStandardMaterial({ color: "#12151d", roughness: 0.18, metalness: 0.35 })
  );
  tvScreen.position.y = 1.02;
  tvGroup.add(tvScreen);
  roomShell.add(tvGroup);

  // Warm floor lamp near left corner for rich cozy orange pool
  const lamp = new THREE.Group();
  lamp.position.set(-2.85, 0, -1.62);
  const lampPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 1.65, 12),
    new THREE.MeshStandardMaterial({ color: "#4a3322", metalness: 0.45, roughness: 0.4 })
  );
  lampPole.position.y = 0.82;
  lamp.add(lampPole);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 0.34, 20, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#fff2d8",
      emissive: "#ffae54",
      emissiveIntensity: 2.2,
      roughness: 0.85,
      side: THREE.DoubleSide,
    })
  );
  lampShade.position.y = 1.72;
  lamp.add(lampShade);
  roomShell.add(lamp);

  // 7. ANIMATED FLYING GREEN CASH BILLS (Shot #21: flies from Tatay to Kuya!)
  const cashGroup = new THREE.Group();
  cashGroup.visible = false;
  const cashMat = new THREE.MeshBasicMaterial({ map: cashTex, side: THREE.DoubleSide });
  const cashBills: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const bill = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.13), cashMat);
    cashGroup.add(bill);
    cashBills.push(bill);
  }
  group.add(cashGroup);

  // 8. HERO 3D TV REMOTE CLOSE-UP PROP (Shot #10)
  const remoteHero = new THREE.Group();
  remoteHero.visible = false;
  remoteHero.position.set(1.18, 1.12, -0.35);
  const remBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.34, 0.045),
    new THREE.MeshStandardMaterial({ color: "#282c34", roughness: 0.42, metalness: 0.15 })
  );
  remBody.castShadow = true;
  remoteHero.add(remBody);
  const pwrBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.016, 16),
    new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#b91c1c", emissiveIntensity: 0.6, roughness: 0.3 })
  );
  pwrBtn.rotation.x = Math.PI / 2;
  pwrBtn.position.set(-0.028, 0.125, 0.024);
  remoteHero.add(pwrBtn);
  const dpad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.012, 20),
    new THREE.MeshStandardMaterial({ color: "#525a6a", roughness: 0.45 })
  );
  dpad.rotation.x = Math.PI / 2;
  dpad.position.set(0, 0.04, 0.023);
  remoteHero.add(dpad);
  const btnMat = new THREE.MeshStandardMaterial({ color: "#8a94a8", roughness: 0.5 });
  for (let r = 0; r < 4; r++) {
    for (let c = -1; c <= 1; c++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.012), btnMat);
      b.position.set(c * 0.03, -0.03 - r * 0.032, 0.024);
      remoteHero.add(b);
    }
  }
  group.add(remoteHero);

  // 9. PINK-PURPLE DUSK SKY BACKDROP (Shot #33 emotional beat behind Dad!)
  const duskBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ map: duskTex, side: THREE.DoubleSide })
  );
  duskBackdrop.position.set(1.3, 1.8, -3.2);
  duskBackdrop.visible = false;
  group.add(duskBackdrop);

  // 10. WARM ORANGE NIGHT LIGHTING (matches report.html: soft frontal light, warm orange tone!)
  const keyLightPos = new THREE.Vector3(0.4, 3.35, 2.8);
  const warmKey = new THREE.DirectionalLight("#ffd4a3", 2.45);
  warmKey.position.copy(keyLightPos);
  warmKey.target.position.set(-0.1, 0.9, -1.0);
  warmKey.castShadow = true;
  warmKey.shadow.mapSize.set(2048, 2048);
  warmKey.shadow.camera.near = 0.5;
  warmKey.shadow.camera.far = 14;
  warmKey.shadow.camera.left = -4.5;
  warmKey.shadow.camera.right = 4.5;
  warmKey.shadow.camera.top = 4.2;
  warmKey.shadow.camera.bottom = -3.0;
  warmKey.shadow.bias = -0.0004;
  warmKey.shadow.normalBias = 0.02;
  warmKey.shadow.radius = 3.0;
  group.add(warmKey);
  group.add(warmKey.target);

  const warmHemi = new THREE.HemisphereLight("#ffddb5", "#6a432b", 1.55);
  group.add(warmHemi);

  const ceilingBulb = new THREE.PointLight("#ffb266", 18, 12, 1.5);
  ceilingBulb.position.set(0, 3.45, -0.35);
  group.add(ceilingBulb);

  const lampPt = new THREE.PointLight("#ff9848", 12, 7.5, 1.6);
  lampPt.position.set(-2.7, 1.75, -1.55);
  group.add(lampPt);

  return {
    group,
    keyLightPos,
    setCashFlight: (progress: number) => {
      if (progress < 0 || progress > 1.15) {
        cashGroup.visible = false;
        return;
      }
      cashGroup.visible = true;
      cashBills.forEach((b, i) => {
        const u = Math.max(0, Math.min(1, progress * 1.25 - i * 0.09));
        const x = THREE.MathUtils.lerp(1.22, -1.08, u);
        const arc = Math.sin(u * Math.PI) * (0.48 + i * 0.05);
        const y = 1.05 + arc;
        const z = THREE.MathUtils.lerp(-1.05, -0.95, u) + Math.sin(u * 6 + i) * 0.08;
        b.position.set(x, y, z);
        b.rotation.set(Math.sin(u * 8 + i) * 0.35, u * 1.4 + i * 0.3, Math.cos(u * 7 + i) * 0.45);
      });
    },
    setRemoteHero: (visible: boolean, tiltPhase = 0) => {
      remoteHero.visible = visible;
      remoteHero.rotation.set(0.18 + Math.sin(tiltPhase) * 0.06, -0.28 + Math.cos(tiltPhase) * 0.08, 0.1);
    },
    setDuskBackdrop: (enabled: boolean) => {
      duskBackdrop.visible = enabled;
      roomShell.visible = !enabled;
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
