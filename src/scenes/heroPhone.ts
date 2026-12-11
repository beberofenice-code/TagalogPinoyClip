// Camera-locked hero smartphone for phone/screen inserts inside any 3D set.
// The phone sits a fixed distance in front of the active camera so the live CanvasTexture UI
// (wallet, Auto-Pay, declined alert, group chat) stays perfectly readable while the PBR room
// behind it falls into thin-lens bokeh. ZERO outlines: it is a clean PBR device, not a character prop.
import * as THREE from "three";
import { PhoneScreenState, PhoneScreenSurface } from "../screens/diegeticScreens";

export interface HeroPhone {
  group: THREE.Group;
  surface: PhoneScreenSurface;
  /** Hide the phone. */
  hide: () => void;
  /**
   * Show the phone `dist` meters in front of the camera with a little hand tilt.
   * offset = [x, y] in meters in camera space; rollDeg / yawDeg add a hand-held feel.
   */
  showInFront: (
    cam: THREE.PerspectiveCamera,
    state: PhoneScreenState,
    opts?: { dist?: number; offset?: [number, number]; rollDeg?: number; yawDeg?: number; scale?: number }
  ) => void;
  dispose: () => void;
}

export function createHeroPhone(bodyColor = "#151820"): HeroPhone {
  const surface = new PhoneScreenSurface(512, 960);
  const group = new THREE.Group();
  group.visible = false;

  const bodyGeo = new THREE.BoxGeometry(0.46, 0.86, 0.036);
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.28, metalness: 0.55 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(body);

  const screenGeo = new THREE.PlaneGeometry(0.42, 0.79);
  const screenMat = new THREE.MeshBasicMaterial({ map: surface.texture, toneMapped: false });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.z = 0.02;
  group.add(screen);

  const tmpDir = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpUp = new THREE.Vector3();

  return {
    group,
    surface,
    hide: () => {
      group.visible = false;
    },
    showInFront: (cam, state, opts = {}) => {
      const dist = opts.dist ?? 1.9;
      const [ox, oy] = opts.offset ?? [0, 0];
      cam.updateMatrixWorld();
      cam.getWorldDirection(tmpDir);
      tmpRight.setFromMatrixColumn(cam.matrixWorld, 0);
      tmpUp.setFromMatrixColumn(cam.matrixWorld, 1);
      group.position
        .copy(cam.position)
        .addScaledVector(tmpDir, dist)
        .addScaledVector(tmpRight, ox)
        .addScaledVector(tmpUp, oy);
      group.quaternion.copy(cam.quaternion);
      group.rotateZ(THREE.MathUtils.degToRad(opts.rollDeg ?? 0));
      group.rotateY(THREE.MathUtils.degToRad(opts.yawDeg ?? 0));
      group.scale.setScalar(opts.scale ?? 1);
      group.visible = true;
      surface.update(state);
    },
    dispose: () => {
      bodyGeo.dispose();
      bodyMat.dispose();
      screenGeo.dispose();
      screenMat.dispose();
      surface.dispose();
    },
  };
}
