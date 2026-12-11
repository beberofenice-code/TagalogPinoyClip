// Reusable floating hero smartphone (clean PBR body, ZERO outlines) with a live PhoneScreenSurface face.
// Drop it into any set for phone inserts (family GC, notification badge, SmartGate app, Access Revoked).
import * as THREE from "three";
import { PhoneScreenState, PhoneScreenSurface } from "../screens/diegeticScreens";

export interface HeroPhone {
  group: THREE.Group;
  setState: (visible: boolean, state?: PhoneScreenState) => void;
  setTransform: (pos: [number, number, number], scale?: number, rotY?: number, rotZ?: number) => void;
  dispose: () => void;
}

export function createHeroPhone(bodyColor = "#1b1f27"): HeroPhone {
  const surface = new PhoneScreenSurface(512, 960);
  const group = new THREE.Group();
  group.visible = false;

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.32, metalness: 0.55 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.032), bodyMat);
  body.castShadow = true;
  group.add(body);

  const bezel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.83),
    new THREE.MeshStandardMaterial({ color: "#05070b", roughness: 0.2 })
  );
  bezel.position.z = 0.0165;
  group.add(bezel);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.79), new THREE.MeshBasicMaterial({ map: surface.texture }));
  screen.position.z = 0.018;
  group.add(screen);

  const glow = new THREE.PointLight("#7fb6ff", 2.2, 1.6, 1.8);
  glow.position.set(0, 0, 0.35);
  group.add(glow);

  return {
    group,
    setState: (visible, state) => {
      group.visible = visible;
      if (visible && state) surface.update(state);
    },
    setTransform: (pos, scale = 1, rotY = 0, rotZ = 0) => {
      group.position.set(pos[0], pos[1], pos[2]);
      group.scale.setScalar(scale);
      group.rotation.set(0, rotY, rotZ);
    },
    dispose: () => {
      body.geometry.dispose();
      bezel.geometry.dispose();
      screen.geometry.dispose();
      bodyMat.dispose();
      surface.dispose();
    },
  };
}
