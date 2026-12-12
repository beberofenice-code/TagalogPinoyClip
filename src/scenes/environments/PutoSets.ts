// "Puto ni Nanay" 3D sets & set dressing (clean stylized PBR, ZERO environment outlines):
//   - decoratePutoKitchen: tiered aluminium puto steamer, live blue gas flame, rising steam, 3D bilao of puto,
//     dawn / memory mood lights on top of the stock FilipinoKitchenEnv
//   - decorateStreetDawn: concrete kanal (gutter) + flying/landed 3D bilao for the hook throw
//   - decorateSalaTv: live "Kwentong Tagumpay" TV program screen on the sala TV
//   - buildKarinderyaEnv: terminal karinderya (night: dishwashing, borrowed stove, sleeping bench) and
//     the sunny "Puto ni Nanay Pining" pwesto (day: bilao stacks, queue to the kanto, jeepneys)
//   - buildPlantOfficeEnv: plant office with the OLD BILAO hanging on the wall, order boxes, plant window
//   - HeroPhone: floating 3D smartphone running PutoPhoneSurface (chat / call / viral video)
import * as THREE from "three";
import { PutoPhoneState, PutoPhoneSurface, SalesDashboardSurface, TvProgramSurface, createSignTexture } from "../../screens/putoScreens";
import { createCinderBlockPBR, createConcreteFloorPBR, createPaintedWallPBR, createWoodPlankPBR } from "../pbrTextures";
import { BuiltEnvironment } from "./GarageEnv";

type Disposable = { dispose: () => void };

function wovenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#d4a560";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 16) {
      const odd = ((x + y) / 16) % 2 === 0;
      ctx.fillStyle = odd ? "#c99550" : "#e0b874";
      ctx.fillRect(x + 1, y + 1, 14, 14);
      ctx.strokeStyle = "rgba(110,70,30,0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (odd) {
        ctx.moveTo(x + 2, y + 5);
        ctx.lineTo(x + 14, y + 5);
        ctx.moveTo(x + 2, y + 11);
        ctx.lineTo(x + 14, y + 11);
      } else {
        ctx.moveTo(x + 5, y + 2);
        ctx.lineTo(x + 5, y + 14);
        ctx.moveTo(x + 11, y + 2);
        ctx.lineTo(x + 11, y + 14);
      }
      ctx.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

function softPuffTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.5, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Woven bamboo bilao tray (radius ~0.3 m), optionally heaped with puto. Lies flat in local XZ. */
export function makeBilaoMesh(withPuto: boolean, disposables: Disposable[], radius = 0.3): THREE.Group {
  const g = new THREE.Group();
  const tex = wovenTexture();
  const trayMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82 });
  const rimMat = new THREE.MeshStandardMaterial({ color: "#a8743a", roughness: 0.7 });
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.94, 0.018, 40), trayMat);
  tray.castShadow = true;
  tray.receiveShadow = true;
  g.add(tray);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.018, 10, 48), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.012;
  rim.castShadow = true;
  g.add(rim);
  disposables.push(tex, trayMat, rimMat, tray.geometry, rim.geometry);

  if (withPuto) {
    const putoMat = new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 0.62 });
    const cheeseMat = new THREE.MeshStandardMaterial({ color: "#ffcf3d", roughness: 0.45 });
    const putoGeo = new THREE.CylinderGeometry(0.036, 0.03, 0.034, 18);
    const cheeseGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.006, 12);
    disposables.push(putoMat, cheeseMat, putoGeo, cheeseGeo);
    const rings: Array<[number, number]> = [
      [0, 1],
      [0.085, 6],
      [0.17, 12],
      [0.245, 17],
    ];
    for (const [rr, n] of rings) {
      for (let k = 0; k < n; k++) {
        if (rr * radius / 0.3 > radius - 0.035) continue;
        const a = (k / n) * Math.PI * 2 + rr * 3;
        const r = rr * (radius / 0.3);
        const p = new THREE.Mesh(putoGeo, putoMat);
        p.position.set(Math.cos(a) * r, 0.026, Math.sin(a) * r);
        p.castShadow = true;
        g.add(p);
        const ch = new THREE.Mesh(cheeseGeo, cheeseMat);
        ch.position.set(p.position.x, 0.045, p.position.z);
        g.add(ch);
      }
    }
  }
  return g;
}

/** Tiered aluminium puto steamer with lid. Origin = burner top. */
function makeSteamer(disposables: Disposable[]): THREE.Group {
  const g = new THREE.Group();
  const alu = new THREE.MeshStandardMaterial({ color: "#d5dbe3", metalness: 0.82, roughness: 0.26 });
  const dark = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.5 });
  disposables.push(alu, dark);
  const tiers = [0.13, 0.27, 0.41];
  tiers.forEach((y, k) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.13, 32), alu);
    t.position.y = y - 0.06;
    t.castShadow = true;
    t.receiveShadow = true;
    g.add(t);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.242, 0.008, 8, 40), alu);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    g.add(band);
    disposables.push(t.geometry, band.geometry);
    if (k === 0) {
      for (const sx of [-1, 1]) {
        const h = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.03), dark);
        h.position.set(sx * 0.27, y - 0.03, 0);
        g.add(h);
        disposables.push(h.geometry);
      }
    }
  });
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.245, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.32), alu);
  lid.position.y = 0.38;
  lid.castShadow = true;
  g.add(lid);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), dark);
  knob.position.y = 0.49;
  g.add(knob);
  disposables.push(lid.geometry, knob.geometry);
  return g;
}

/** Ring of blue gas flame tongues (HDR emissive so selective bloom catches it). */
function makeFlameRing(disposables: Disposable[]): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#4f8cff").multiplyScalar(2.6), toneMapped: false });
  const inner = new THREE.MeshBasicMaterial({ color: new THREE.Color("#b9d4ff").multiplyScalar(2.2), toneMapped: false });
  const geo = new THREE.ConeGeometry(0.014, 0.06, 6);
  disposables.push(mat, inner, geo);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    const f = new THREE.Mesh(geo, k % 3 === 0 ? inner : mat);
    f.position.set(Math.cos(a) * 0.12, 0.03, Math.sin(a) * 0.12);
    f.rotation.z = Math.cos(a) * -0.35;
    f.rotation.x = Math.sin(a) * 0.35;
    g.add(f);
  }
  return g;
}

/** Rising steam puffs (camera-facing sprites). */
export class SteamPuffs {
  readonly group = new THREE.Group();
  private sprites: THREE.Sprite[] = [];
  constructor(disposables: Disposable[], count = 9) {
    const tex = softPuffTexture();
    disposables.push(tex);
    for (let k = 0; k < count; k++) {
      const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.5, color: "#fff7ee" });
      disposables.push(m);
      const s = new THREE.Sprite(m);
      this.sprites.push(s);
      this.group.add(s);
    }
  }
  update(t: number, intensity: number) {
    this.group.visible = intensity > 0.01;
    this.sprites.forEach((s, k) => {
      const p = (t * 0.32 + k / this.sprites.length) % 1;
      const sway = Math.sin(t * 1.3 + k * 2.1) * 0.06 * (0.4 + p);
      s.position.set(sway + (k % 3 - 1) * 0.05, p * 0.85, Math.cos(k * 1.7) * 0.04);
      const sc = 0.16 + p * 0.42;
      s.scale.set(sc, sc, sc);
      (s.material as THREE.SpriteMaterial).opacity = intensity * 0.55 * Math.sin(Math.PI * Math.min(1, p * 1.15));
    });
  }
}

// ---------------------------------------------------------------------------------------------
// Kitchen dressing
// ---------------------------------------------------------------------------------------------
export interface PutoKitchenControls {
  setFlame: (on: boolean, t: number) => void;
  setSteam: (intensity: number, t: number) => void;
  setCounterBilao: (visible: boolean) => void;
  setMood: (mood: "dawn" | "memory") => void;
  dispose: () => void;
}

export const KITCHEN_STOVE_X = -0.68;

export function decoratePutoKitchen(group: THREE.Group): PutoKitchenControls {
  const disposables: Disposable[] = [];
  const steamer = makeSteamer(disposables);
  steamer.position.set(KITCHEN_STOVE_X, 1.0, -1.34);
  group.add(steamer);

  const flame = makeFlameRing(disposables);
  flame.position.set(KITCHEN_STOVE_X, 0.985, -1.34);
  group.add(flame);
  const flameLight = new THREE.PointLight("#6aa0ff", 3.5, 1.6, 1.8);
  flameLight.position.set(KITCHEN_STOVE_X, 1.02, -1.15);
  group.add(flameLight);

  const steam = new SteamPuffs(disposables, 10);
  steam.group.position.set(KITCHEN_STOVE_X, 1.52, -1.34);
  group.add(steam.group);

  const bilao = makeBilaoMesh(true, disposables, 0.3);
  bilao.position.set(0.62, 0.935, -1.28);
  group.add(bilao);
  const bilao2 = makeBilaoMesh(true, disposables, 0.26);
  bilao2.position.set(1.32, 0.935, -1.3);
  bilao2.rotation.y = 0.6;
  group.add(bilao2);

  // Dawn: cool blue fill from the (off-screen) window + memory: soft golden halo
  const dawnFill = new THREE.DirectionalLight("#8fb2ff", 0.0);
  dawnFill.position.set(-4, 2.6, 2.5);
  group.add(dawnFill);
  const memoryGlow = new THREE.PointLight("#ffb870", 0.0, 6, 1.4);
  memoryGlow.position.set(-0.4, 2.2, 0.6);
  group.add(memoryGlow);

  return {
    setFlame: (on, t) => {
      flame.visible = on;
      flameLight.intensity = on ? 3.2 + Math.sin(t * 23) * 0.6 : 0;
      flame.scale.setScalar(on ? 1 + Math.sin(t * 31) * 0.08 : 1);
    },
    setSteam: (intensity, t) => steam.update(t, intensity),
    setCounterBilao: (visible) => {
      bilao.visible = visible;
      bilao2.visible = visible;
    },
    setMood: (mood) => {
      dawnFill.intensity = mood === "dawn" ? 1.1 : 0;
      memoryGlow.intensity = mood === "memory" ? 9 : 0;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

// ---------------------------------------------------------------------------------------------
// Street dawn dressing (kanal + thrown bilao)
// ---------------------------------------------------------------------------------------------
export interface StreetDawnControls {
  /** progress <0 hides; 0..1 flight from Kuya's gate into the kanal; >=1 landed in the gutter. */
  setBilaoThrow: (progress: number) => void;
  dispose: () => void;
}

export const KANAL_Z = 0.42;
export const THROW_FROM: [number, number, number] = [-0.95, 1.25, -1.05];
export const THROW_TO: [number, number, number] = [0.95, 0.035, KANAL_Z];

export function decorateStreetDawn(group: THREE.Group): StreetDawnControls {
  const disposables: Disposable[] = [];
  const concrete = new THREE.MeshStandardMaterial({ color: "#5d626c", roughness: 0.92 });
  const water = new THREE.MeshStandardMaterial({ color: "#1b2530", roughness: 0.08, metalness: 0.2 });
  disposables.push(concrete, water);
  // Open concrete kanal running along the curb
  const lipA = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 0.06), concrete);
  lipA.position.set(0, 0.04, KANAL_Z - 0.2);
  const lipB = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 0.06), concrete);
  lipB.position.set(0, 0.04, KANAL_Z + 0.2);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(16, 0.36), water);
  bed.rotation.x = -Math.PI / 2;
  bed.position.set(0, 0.012, KANAL_Z);
  bed.receiveShadow = true;
  group.add(lipA, lipB, bed);
  disposables.push(lipA.geometry, lipB.geometry, bed.geometry);

  const bilao = makeBilaoMesh(true, disposables, 0.24);
  group.add(bilao);
  const scatter: THREE.Mesh[] = [];
  const putoMat = new THREE.MeshStandardMaterial({ color: "#f4efe2", roughness: 0.7 });
  const putoGeo = new THREE.CylinderGeometry(0.034, 0.028, 0.03, 14);
  disposables.push(putoMat, putoGeo);
  for (let k = 0; k < 7; k++) {
    const p = new THREE.Mesh(putoGeo, putoMat);
    p.position.set(THROW_TO[0] - 0.5 + k * 0.17, 0.03, KANAL_Z + Math.sin(k * 2.3) * 0.1);
    p.rotation.z = Math.sin(k) * 0.9;
    p.castShadow = true;
    scatter.push(p);
    group.add(p);
  }

  return {
    setBilaoThrow: (progress) => {
      bilao.visible = progress >= 0;
      scatter.forEach((s) => (s.visible = progress >= 0.92));
      if (progress < 0) return;
      const u = Math.min(1, progress);
      const x = THROW_FROM[0] + (THROW_TO[0] - THROW_FROM[0]) * u;
      const z = THROW_FROM[2] + (THROW_TO[2] - THROW_FROM[2]) * u;
      const y = THROW_FROM[1] + (THROW_TO[1] - THROW_FROM[1]) * u + Math.sin(Math.PI * u) * 0.75;
      bilao.position.set(x, y, z);
      bilao.rotation.set(u < 1 ? u * 5.5 : 0.32, u * 3.2, u < 1 ? u * 2.4 : -0.12);
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

// ---------------------------------------------------------------------------------------------
// Sala TV program
// ---------------------------------------------------------------------------------------------
/** World centre of the sala TV screen face (TV on right wall at x=3.15 facing -X). */
export const SALA_TV_SCREEN: [number, number, number] = [3.11, 1.02, 0.45];

export function decorateSalaTv(group: THREE.Group, tv: TvProgramSurface): { setOn: (on: boolean) => void; dispose: () => void } {
  const mat = new THREE.MeshBasicMaterial({ map: tv.texture, toneMapped: false });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.675), mat);
  plane.position.set(...SALA_TV_SCREEN);
  plane.rotation.y = -Math.PI / 2;
  group.add(plane);
  const glow = new THREE.PointLight("#7aa2ff", 3.2, 4.5, 1.6);
  glow.position.set(SALA_TV_SCREEN[0] - 0.6, 1.05, 0.45);
  group.add(glow);
  return {
    setOn: (on) => {
      plane.visible = on;
      glow.intensity = on ? 3.2 : 0;
    },
    dispose: () => {
      mat.dispose();
      plane.geometry.dispose();
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Hero phone
// ---------------------------------------------------------------------------------------------
export class HeroPhone {
  readonly group = new THREE.Group();
  readonly surface = new PutoPhoneSurface(540, 1020);
  private glow: THREE.PointLight;
  private disposables: Disposable[] = [];

  constructor() {
    const bodyMat = new THREE.MeshStandardMaterial({ color: "#16191f", metalness: 0.5, roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.036), bodyMat);
    body.castShadow = true;
    this.group.add(body);
    const scrMat = new THREE.MeshBasicMaterial({ map: this.surface.texture, toneMapped: false });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.8), scrMat);
    scr.position.z = 0.0195;
    this.group.add(scr);
    this.glow = new THREE.PointLight("#8fb8ff", 2.5, 2.2, 1.6);
    this.glow.position.set(0, 0, 0.35);
    this.group.add(this.glow);
    this.disposables.push(bodyMat, body.geometry, scrMat, scr.geometry, this.surface);
    this.group.visible = false;
  }

  set(visible: boolean, state?: PutoPhoneState, pos?: [number, number, number], scale = 1, rotY = 0, rotZ = 0) {
    this.group.visible = visible;
    if (!visible) return;
    if (state) this.surface.update(state);
    if (pos) this.group.position.set(...pos);
    this.group.scale.setScalar(scale);
    this.group.rotation.set(0, rotY, rotZ);
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose());
  }
}

// ---------------------------------------------------------------------------------------------
// Karinderya / Puto stall by the terminal
// ---------------------------------------------------------------------------------------------
export interface KarinderyaEnv extends BuiltEnvironment {
  phone: HeroPhone;
  mode: "night" | "day";
  setSteam: (intensity: number, t: number) => void;
}

export const STALL_COUNTER_TOP_Y = 0.95;
export const BENCH_SEAT_Y = 0.46;
export const BENCH_POS: [number, number, number] = [-1.55, 0, 0.35];

function jeepneyTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e9eef2";
  ctx.fillRect(0, 0, 512, 256);
  const stripes = ["#d92b2b", "#f7c11e", "#1f6fd1", "#2aa84a"];
  stripes.forEach((col, k) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, 150 + k * 18, 512, 10);
  });
  ctx.fillStyle = "#1b2430";
  for (let k = 0; k < 6; k++) ctx.fillRect(24 + k * 80, 40, 64, 70);
  ctx.fillStyle = "#d92b2b";
  ctx.font = "900 34px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TERMINAL — BAYAN", 256, 238);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildKarinderyaEnv(mode: "night" | "day"): KarinderyaEnv {
  const group = new THREE.Group();
  group.name = `env_karinderya_${mode}`;
  const disposables: Disposable[] = [];
  const night = mode === "night";

  const ground = createConcreteFloorPBR(6, 6);
  const block = createCinderBlockPBR(night ? "#5f5b58" : "#8b8580", 4, 2);
  const wood = createWoodPlankPBR("#8a5a33", "#4a2c15", 2, 1);
  disposables.push(
    ground.map, ground.roughnessMap, ground.normalMap,
    block.map, block.roughnessMap, block.normalMap,
    wood.map, wood.roughnessMap, wood.normalMap
  );

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ map: ground.map, roughnessMap: ground.roughnessMap, normalMap: ground.normalMap, color: night ? "#4a4f58" : "#9da2a8", roughness: 0.8 })
  );
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  group.add(road);

  // Stall back wall + side walls
  const wallMat = new THREE.MeshStandardMaterial({ map: block.map, roughnessMap: block.roughnessMap, normalMap: block.normalMap, roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 0.18), wallMat);
  back.position.set(0, 1.5, -1.95);
  back.receiveShadow = true;
  group.add(back);
  for (const sx of [-2.2, 2.2]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.0, 1.6), wallMat);
    side.position.set(sx, 1.5, -1.2);
    side.castShadow = true;
    side.receiveShadow = true;
    group.add(side);
    disposables.push(side.geometry);
  }

  // Counter
  const woodMat = new THREE.MeshStandardMaterial({ map: wood.map, roughnessMap: wood.roughnessMap, normalMap: wood.normalMap, roughness: 0.6 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 0.62), woodMat);
  counter.position.set(0, 0.45, -0.95);
  counter.castShadow = true;
  counter.receiveShadow = true;
  group.add(counter);
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.05, 0.7), new THREE.MeshStandardMaterial({ color: night ? "#2f3a44" : "#e9edf0", roughness: 0.35 }));
  top.position.set(0, STALL_COUNTER_TOP_Y - 0.025, -0.95);
  top.receiveShadow = true;
  group.add(top);

  // Striped awning
  const awnC = document.createElement("canvas");
  awnC.width = 512;
  awnC.height = 64;
  const actx = awnC.getContext("2d")!;
  for (let k = 0; k < 16; k++) {
    actx.fillStyle = k % 2 ? "#f6f1e6" : night ? "#2f7d4f" : "#d23a2a";
    actx.fillRect(k * 32, 0, 32, 64);
  }
  const awnTex = new THREE.CanvasTexture(awnC);
  awnTex.colorSpace = THREE.SRGBColorSpace;
  const awnMat = new THREE.MeshStandardMaterial({ map: awnTex, roughness: 0.8, side: THREE.DoubleSide });
  const awning = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.3), awnMat);
  awning.position.set(0, 2.72, -0.55);
  awning.rotation.x = -Math.PI / 2 + 0.38;
  awning.castShadow = true;
  group.add(awning);
  disposables.push(awnTex, awnMat, awning.geometry);

  // Signboard
  const signTex = night
    ? createSignTexture({ lines: ["KARINDERYA"], sub: "ni Aling Doring · Ulam · Kanin · Kape", bg: "#1d4d33", fg: "#fff7dc", accent: "#ffd166", width: 1024, height: 448 })
    : createSignTexture({ lines: ["PUTO NI", "NANAY PINING"], sub: "Malambot · Laging Bagong Luto", bg: "#b5281c", fg: "#fff4d6", accent: "#ffd166", width: 1024, height: 448 });
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.55, emissive: new THREE.Color("#ffffff"), emissiveMap: signTex, emissiveIntensity: night ? 0.35 : 0.08 });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.875, 0.06), signMat);
  sign.position.set(0, 2.38, -1.82);
  group.add(sign);
  disposables.push(signTex, signMat, sign.geometry);

  // Counter dressing
  let steamRef: SteamPuffs | null = null;
  if (night) {
    const steel = new THREE.MeshStandardMaterial({ color: "#c7ced8", metalness: 0.8, roughness: 0.25 });
    const plate = new THREE.MeshStandardMaterial({ color: "#f4f4f0", roughness: 0.35 });
    disposables.push(steel, plate);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.2, 28), steel);
    basin.position.set(1.05, STALL_COUNTER_TOP_Y + 0.1, -0.95);
    basin.castShadow = true;
    group.add(basin);
    for (let k = 0; k < 8; k++) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.015, 24), plate);
      p.position.set(1.62, STALL_COUNTER_TOP_Y + 0.01 + k * 0.018, -0.9);
      group.add(p);
      disposables.push(p.geometry);
    }
    const steamer = makeSteamer(disposables);
    steamer.position.set(-0.85, STALL_COUNTER_TOP_Y + 0.03, -1.05);
    steamer.scale.setScalar(0.85);
    group.add(steamer);
    const flame = makeFlameRing(disposables);
    flame.position.set(-0.85, STALL_COUNTER_TOP_Y + 0.01, -1.05);
    group.add(flame);
    disposables.push(basin.geometry);
    steamRef = new SteamPuffs(disposables, 9);
    steamRef.group.position.set(-0.85, STALL_COUNTER_TOP_Y + 0.5, -1.05);
    group.add(steamRef.group);
  } else {
    for (let k = 0; k < 4; k++) {
      const b = makeBilaoMesh(true, disposables, 0.27);
      b.position.set(-1.25 + k * 0.82, STALL_COUNTER_TOP_Y + 0.005, -0.95 + (k % 2) * 0.06);
      b.rotation.y = k * 0.7;
      group.add(b);
    }
  }

  // Wooden bench (where Nilo slept)
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.42), woodMat);
  seat.position.y = BENCH_SEAT_Y - 0.035;
  seat.castShadow = true;
  seat.receiveShadow = true;
  bench.add(seat);
  for (const lx of [-0.75, 0.75]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, BENCH_SEAT_Y - 0.07, 0.36), woodMat);
    leg.position.set(lx, (BENCH_SEAT_Y - 0.07) / 2, 0);
    leg.castShadow = true;
    bench.add(leg);
    disposables.push(leg.geometry);
  }
  bench.position.set(...BENCH_POS);
  group.add(bench);
  disposables.push(seat.geometry);

  // Jeepneys at the terminal behind
  const jTex = jeepneyTexture();
  const jMat = new THREE.MeshStandardMaterial({ map: jTex, roughness: 0.45, metalness: 0.25 });
  const jSide = new THREE.MeshStandardMaterial({ color: "#d7dde3", roughness: 0.4, metalness: 0.4 });
  disposables.push(jTex, jMat, jSide);
  for (const [jx, jz, ry] of [
    [-4.6, -5.4, 0.15],
    [3.9, -6.2, -0.2],
    [5.4, -2.6, -1.2],
  ] as Array<[number, number, number]>) {
    const j = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.7, 1.7), [jSide, jSide, jSide, jSide, jMat, jMat]);
    j.position.set(jx, 1.15, jz);
    j.rotation.y = ry;
    j.castShadow = true;
    group.add(j);
    disposables.push(j.geometry);
  }

  // Lights
  let keyLightPos: THREE.Vector3;
  if (night) {
    keyLightPos = new THREE.Vector3(0.6, 3.6, 1.6);
    const key = new THREE.DirectionalLight("#ffcf94", 1.7);
    key.position.copy(keyLightPos);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0004;
    group.add(key);
    group.add(new THREE.HemisphereLight("#4a62a0", "#1b1a20", 1.05));
    const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd9a0").multiplyScalar(3), toneMapped: false });
    disposables.push(bulbMat);
    for (const bx of [-1.1, 1.1]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), bulbMat);
      bulb.position.set(bx, 2.35, -0.4);
      group.add(bulb);
      const pl = new THREE.PointLight("#ffb766", 9, 6, 1.5);
      pl.position.set(bx, 2.25, -0.3);
      group.add(pl);
      disposables.push(bulb.geometry);
    }
  } else {
    keyLightPos = new THREE.Vector3(2.6, 6.0, 3.2);
    const sun = new THREE.DirectionalLight("#fff1d6", 3.0);
    sun.position.copy(keyLightPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.camera.left = -8;
    sun.shadow.camera.right = 8;
    sun.shadow.camera.top = 8;
    sun.shadow.camera.bottom = -8;
    group.add(sun);
    group.add(new THREE.HemisphereLight("#bfe0ff", "#8a7a66", 1.6));
  }

  const phone = new HeroPhone();
  group.add(phone.group);

  disposables.push(road.geometry, road.material as THREE.Material, wallMat, back.geometry, woodMat, counter.geometry, top.geometry, top.material as THREE.Material);

  return {
    group,
    keyLightPos,
    phone,
    mode,
    setSteam: (intensity, t) => steamRef?.update(t, intensity),
    dispose: () => {
      phone.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Plant office (hero old bilao on the wall)
// ---------------------------------------------------------------------------------------------
export interface PlantOfficeEnv extends BuiltEnvironment {
  phone: HeroPhone;
  dashboard: SalesDashboardSurface;
  setNight: (night: boolean) => void;
  /** 0..1 spotlight on the wall bilao (reveal beat). */
  setBilaoSpot: (k: number) => void;
}

export const OFFICE_WALL_BILAO: [number, number, number] = [-0.95, 1.95, -1.62];
export const OFFICE_DESK_POS: [number, number, number] = [0.55, 0, -0.95];

function plantWindowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#e8eef2");
  g.addColorStop(1, "#c9d3da");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  // Stainless steamer racks + steam
  for (let k = 0; k < 6; k++) {
    const x = 60 + k * 160;
    ctx.fillStyle = "#aab4be";
    ctx.fillRect(x, 200, 120, 220);
    ctx.fillStyle = "#8d98a4";
    for (let r = 0; r < 5; r++) ctx.fillRect(x, 210 + r * 42, 120, 6);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.arc(x + 60, 170, 40, 0, Math.PI * 2);
    ctx.arc(x + 40, 130, 28, 0, Math.PI * 2);
    ctx.fill();
  }
  // Conveyor with order boxes
  ctx.fillStyle = "#3b4450";
  ctx.fillRect(0, 440, 1024, 26);
  for (let k = 0; k < 9; k++) {
    ctx.fillStyle = "#c99a62";
    ctx.fillRect(20 + k * 115, 404, 80, 38);
    ctx.fillStyle = "#b4362a";
    ctx.fillRect(34 + k * 115, 416, 52, 12);
  }
  ctx.fillStyle = "#1f2937";
  ctx.font = "900 40px 'Inter', sans-serif";
  ctx.fillText("PLANTA — LINYA 1", 30, 60);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildPlantOfficeEnv(): PlantOfficeEnv {
  const group = new THREE.Group();
  group.name = "env_plant_office";
  const disposables: Disposable[] = [];

  const wallPBR = createPaintedWallPBR("#efe3cf", 3, 2);
  const floorPBR = createWoodPlankPBR("#9b6b43", "#5a3a20", 4, 4);
  disposables.push(wallPBR.map, wallPBR.roughnessMap, wallPBR.normalMap, floorPBR.map, floorPBR.roughnessMap, floorPBR.normalMap);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ map: floorPBR.map, roughnessMap: floorPBR.roughnessMap, normalMap: floorPBR.normalMap, roughness: 0.55 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ map: wallPBR.map, roughnessMap: wallPBR.roughnessMap, normalMap: wallPBR.normalMap, roughness: 0.88 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 4.2), wallMat);
  back.position.set(0, 2.1, -1.7);
  back.receiveShadow = true;
  group.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.2), wallMat);
  left.rotation.y = Math.PI / 2;
  left.position.set(-3.2, 2.1, 1.5);
  left.receiveShadow = true;
  group.add(left);
  disposables.push(floor.geometry, floor.material as THREE.Material, wallMat, back.geometry, left.geometry);

  // Hero: the OLD BILAO hanging on the wall (with nail + string) under a small picture light
  const wallBilao = makeBilaoMesh(false, disposables, 0.36);
  wallBilao.rotation.x = Math.PI / 2;
  wallBilao.position.set(OFFICE_WALL_BILAO[0], OFFICE_WALL_BILAO[1], OFFICE_WALL_BILAO[2] + 0.04);
  group.add(wallBilao);
  const nailMat = new THREE.MeshStandardMaterial({ color: "#555a62", metalness: 0.8, roughness: 0.3 });
  const nail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), nailMat);
  nail.rotation.x = Math.PI / 2;
  nail.position.set(OFFICE_WALL_BILAO[0], OFFICE_WALL_BILAO[1] + 0.5, OFFICE_WALL_BILAO[2] + 0.03);
  group.add(nail);
  disposables.push(nailMat, nail.geometry);
  const plaqueTex = createSignTexture({ lines: ["ANG UNANG BILAO"], sub: "Terminal · 6 taon na ang nakalipas", bg: "#3b2a1a", fg: "#ffe6b0", accent: "#d6a75c", width: 768, height: 192 });
  const plaqueMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.4, metalness: 0.2 });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.155, 0.02), plaqueMat);
  plaque.position.set(OFFICE_WALL_BILAO[0], OFFICE_WALL_BILAO[1] - 0.5, OFFICE_WALL_BILAO[2] + 0.02);
  group.add(plaque);
  disposables.push(plaqueTex, plaqueMat, plaque.geometry);
  const spot = new THREE.SpotLight("#ffe1b0", 0, 4.0, 0.42, 0.55, 1.4);
  spot.position.set(OFFICE_WALL_BILAO[0], OFFICE_WALL_BILAO[1] + 1.4, OFFICE_WALL_BILAO[2] + 1.0);
  spot.target.position.set(...OFFICE_WALL_BILAO);
  group.add(spot, spot.target);

  // Company logo board
  const logoTex = createSignTexture({ lines: ["PUTO NI NANAY PINING"], sub: "Planta · Opisina", bg: "#b5281c", fg: "#fff4d6", accent: "#ffd166", width: 1024, height: 256 });
  const logoMat = new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.45 });
  const logo = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.375, 0.03), logoMat);
  logo.position.set(0.7, 2.62, -1.66);
  group.add(logo);
  disposables.push(logoTex, logoMat, logo.geometry);

  // Interior window into the plant floor (right side of back wall)
  const winTex = plantWindowTexture();
  const winMat = new THREE.MeshBasicMaterial({ map: winTex, toneMapped: true });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), winMat);
  win.position.set(1.05, 1.55, -1.68);
  group.add(win);
  const frameMat = new THREE.MeshStandardMaterial({ color: "#3a3f47", metalness: 0.6, roughness: 0.35 });
  for (const [w, h, x, y] of [
    [2.3, 0.05, 1.05, 2.12],
    [2.3, 0.05, 1.05, 0.98],
    [0.05, 1.2, -0.08, 1.55],
    [0.05, 1.2, 2.18, 1.55],
  ] as Array<[number, number, number, number]>) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), frameMat);
    f.position.set(x, y, -1.66);
    group.add(f);
    disposables.push(f.geometry);
  }
  disposables.push(winTex, winMat, win.geometry, frameMat);

  // Desk + monitor with live sales dashboard
  const deskMat = new THREE.MeshStandardMaterial({ color: "#5b3b22", roughness: 0.5 });
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.75), deskMat);
  desk.position.set(OFFICE_DESK_POS[0], 0.76, OFFICE_DESK_POS[2]);
  desk.castShadow = true;
  desk.receiveShadow = true;
  group.add(desk);
  const deskFront = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 0.04), deskMat);
  deskFront.position.set(OFFICE_DESK_POS[0], 0.38, OFFICE_DESK_POS[2] + 0.36);
  deskFront.castShadow = true;
  group.add(deskFront);
  disposables.push(deskMat, desk.geometry, deskFront.geometry);
  const dashboard = new SalesDashboardSurface(1024, 640);
  dashboard.update(1, 0);
  const monMat = new THREE.MeshBasicMaterial({ map: dashboard.texture, toneMapped: false });
  const mon = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.4), monMat);
  mon.position.set(OFFICE_DESK_POS[0] + 0.38, 1.08, OFFICE_DESK_POS[2] - 0.18);
  mon.rotation.y = -0.35;
  group.add(mon);
  const monBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.03), new THREE.MeshStandardMaterial({ color: "#1a1d23", roughness: 0.4 }));
  monBack.position.set(mon.position.x + 0.006, 1.08, mon.position.z - 0.018);
  monBack.rotation.y = -0.35;
  group.add(monBack);
  disposables.push(dashboard, monMat, mon.geometry, monBack.geometry, monBack.material as THREE.Material);

  // Stacks of order boxes
  const boxTex = createSignTexture({ lines: ["PUTO NI", "NANAY PINING"], bg: "#c99a62", fg: "#8a2418", accent: "#8a5a2a", width: 512, height: 384 });
  const boxSide = new THREE.MeshStandardMaterial({ color: "#c99a62", roughness: 0.85 });
  const boxFront = new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.85 });
  disposables.push(boxTex, boxSide, boxFront);
  const boxGeo = new THREE.BoxGeometry(0.5, 0.36, 0.4);
  disposables.push(boxGeo);
  const stacks: Array<[number, number, number]> = [
    [2.05, -0.55, 4],
    [2.6, -0.25, 3],
    [2.25, 0.05, 2],
    [-2.3, -0.9, 3],
  ];
  for (const [bx, bz, n] of stacks) {
    for (let k = 0; k < n; k++) {
      const b = new THREE.Mesh(boxGeo, [boxSide, boxSide, boxSide, boxSide, boxFront, boxSide]);
      b.position.set(bx + Math.sin(k * 1.3) * 0.03, 0.18 + k * 0.36, bz);
      b.rotation.y = Math.sin(k + bx) * 0.12;
      b.castShadow = true;
      b.receiveShadow = true;
      group.add(b);
    }
  }

  // Lights
  const keyLightPos = new THREE.Vector3(1.2, 3.6, 2.6);
  const key = new THREE.DirectionalLight("#fff0da", 2.3);
  key.position.copy(keyLightPos);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  group.add(key);
  const hemi = new THREE.HemisphereLight("#fff4e4", "#6e4f35", 1.35);
  group.add(hemi);
  const deskLamp = new THREE.PointLight("#ffbf73", 0, 4, 1.5);
  deskLamp.position.set(OFFICE_DESK_POS[0] - 0.5, 1.4, OFFICE_DESK_POS[2] + 0.2);
  group.add(deskLamp);

  const phone = new HeroPhone();
  group.add(phone.group);

  return {
    group,
    keyLightPos,
    phone,
    dashboard,
    setNight: (night) => {
      key.intensity = night ? 0.7 : 2.3;
      hemi.intensity = night ? 0.45 : 1.35;
      deskLamp.intensity = night ? 10 : 0;
      winMat.color.set(night ? "#3a4256" : "#ffffff");
    },
    setBilaoSpot: (k) => {
      spot.intensity = 14 * k;
    },
    dispose: () => {
      phone.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
