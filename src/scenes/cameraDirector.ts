// Fast-paced Camera Director for Tagalog Pinoy Clips (flexible 60–130s, default 2:05 / 126s @ 30fps, ~1.9s/shot)
// and classic 70s Shorts. Supports micro shock flashes (0.1–0.3s), escalation jump-cuts, screen/prop inserts,
// climax holds (3.7–5.0s), smooth push-ins, handheld peeks, and cut/jump_cut/shake/wipe/zoom/flash transitions.
import * as THREE from "three";

export type V3 = [number, number, number];

export type ShotAngleType =
  | "low_dutch"
  | "foreground_ots"
  | "two_shot"
  | "closeup_reaction"
  | "medium_action"
  | "wide_establish"
  // Tagalog Pinoy Drama specialized framing grammar
  | "push_in_escalation"
  | "screen_insert"
  | "prop_insert"
  | "peek_window"
  | "high_angle"
  | "micro_flash"
  | "long_hold";

export type TransitionType =
  | "cut"
  | "jump_cut"
  | "shake_transition"
  | "wipe"
  | "zoom_transition"
  | "flash_cut";

export type CutSfxKind = "none" | "pop" | "ding" | "whoosh" | "click";

export interface DirectorShot {
  id: number;
  /** Start frame (inclusive). */
  a: number;
  /** End frame (exclusive). */
  b: number;
  /** Scene/environment slug ("sala" | "window" | "kitchen" | "desk" | "stairs_router" | "street" | "garage" | ...). */
  scene: string;
  angleType: ShotAngleType;
  /** Start camera position. */
  posFrom: V3;
  /** End camera position (continuous push-in, pull-out, lateral track, or slight zoom-pan). */
  posTo: V3;
  /** Start look-at target. */
  lookFrom: V3;
  /** End look-at target. */
  lookTo: V3;
  /** Field of view in degrees (typically 32–46). */
  fov?: number;
  /** Optional end FOV for subtle whole-frame zoom/pan or zoom_transition beats. */
  fovTo?: number;
  /** Dutch tilt roll in degrees (typically 3°–8° on low_dutch, 0°–2° otherwise). */
  dutchDeg?: number;
  /** Subtle handheld float amplitude in meters (default 0.012; higher e.g. 0.032 for handheld peek). */
  handheldAmp?: number;
  /** Optional SFX-synced impact shake frames inside this shot. */
  shakeFrames?: number[];
  /** Shake intensity in meters (default 0.055). */
  shakeAmp?: number;
  /** Thin-lens Bokeh blur strength at infinity (px @ 720x1280). */
  bokehStrength: number;
  /** Optional explicit world focus point (defaults to interpolated look-at point). */
  focusPoint?: V3;
  /** Optional crossfade frames into this shot (0 = hard cut). */
  xfade?: number;
  /** Edit transition into this shot (default "cut"). */
  transition?: TransitionType;
  /** Transition visual duration in frames (e.g. 15f for 0.5s wipe, 3f for 0.1s flash_cut, 7f for zoom_transition). */
  transitionFrames?: number;
  /** Selective cut-synced SFX on entering this shot (avoids fatiguing every-cut whooshes!). */
  cutSfx?: CutSfxKind;
  /** Optional label for timeline export & QA. */
  label?: string;
}

export interface EvaluatedCamera {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
  rollRad: number;
  focusDistance: number;
  bokehStrength: number;
}

const smootherstep = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/** Evaluate continuous camera motion, Dutch roll, handheld drift, transition punch/shake, and focus distance. */
export function evaluateShotCamera(shot: DirectorShot, frame: number, fps = 30): EvaluatedCamera {
  const dur = Math.max(1, shot.b - shot.a);
  const localF = Math.max(0, frame - shot.a);
  const rawU = Math.max(0, Math.min(1, localF / dur));
  // Blend linear + smootherstep so motion never stalls at start or end of a shot
  const u = rawU * 0.68 + smootherstep(rawU) * 0.32;
  const t = frame / fps;

  const pos = new THREE.Vector3(
    shot.posFrom[0] + (shot.posTo[0] - shot.posFrom[0]) * u,
    shot.posFrom[1] + (shot.posTo[1] - shot.posFrom[1]) * u,
    shot.posFrom[2] + (shot.posTo[2] - shot.posFrom[2]) * u
  );
  const look = new THREE.Vector3(
    shot.lookFrom[0] + (shot.lookTo[0] - shot.lookFrom[0]) * u,
    shot.lookFrom[1] + (shot.lookTo[1] - shot.lookFrom[1]) * u,
    shot.lookFrom[2] + (shot.lookTo[2] - shot.lookFrom[2]) * u
  );

  // Subtle organic handheld drift (layered irrational-ratio sines)
  const hh = shot.handheldAmp ?? 0.012;
  if (hh > 0) {
    pos.x += (Math.sin(t * 1.37 + shot.id * 2.1) * 0.65 + Math.cos(t * 2.71 + shot.id) * 0.35) * hh;
    pos.y += (Math.cos(t * 1.63 + shot.id * 1.4) * 0.65 + Math.sin(t * 3.09 + shot.id) * 0.35) * hh * 0.75;
    look.x += Math.sin(t * 1.19 + shot.id) * hh * 0.45;
    look.y += Math.cos(t * 1.51 + shot.id) * hh * 0.35;
  }

  // Automatic entrance shake when transition === "shake_transition" + explicit SFX-synced shakeFrames
  const activeShakes = [...(shot.shakeFrames ?? [])];
  if (shot.transition === "shake_transition") {
    activeShakes.push(shot.a);
  }

  let shakeRoll = 0;
  if (activeShakes.length > 0) {
    const amp = shot.shakeAmp ?? (shot.transition === "shake_transition" ? 0.072 : 0.055);
    for (const sf of activeShakes) {
      const df = frame - sf;
      if (df >= 0 && df < 9) {
        const decay = Math.exp(-df * 0.42);
        const sx = Math.sin(df * 2.9 + sf) * amp * decay;
        const sy = Math.cos(df * 3.7 + sf * 0.5) * amp * 0.8 * decay;
        pos.x += sx;
        pos.y += sy;
        look.x += sx * 0.5;
        look.y += sy * 0.5;
        shakeRoll += Math.sin(df * 4.1) * 0.032 * decay;
      }
    }
  }

  // Base FOV interpolation + rapid whip-zoom punch for zoom_transition
  const fovStart = shot.fov ?? 38;
  const fovEnd = shot.fovTo ?? fovStart;
  let fov = fovStart + (fovEnd - fovStart) * u;
  if (shot.transition === "zoom_transition") {
    const zf = Math.max(3, shot.transitionFrames ?? 6);
    if (localF < zf) {
      const zu = 1 - localF / zf;
      fov += zu * zu * 14.0;
    }
  }

  const rollRad = THREE.MathUtils.degToRad(shot.dutchDeg ?? 0) + shakeRoll;

  // Compute view-axis focus distance cleanly for ThinLensBokehEffect
  const fwd = look.clone().sub(pos).normalize();
  const fpt = shot.focusPoint ? new THREE.Vector3(...shot.focusPoint) : look.clone();
  const focusDistance = Math.max(0.35, fpt.sub(pos).dot(fwd));

  return {
    position: pos,
    lookAt: look,
    fov,
    rollRad,
    focusDistance,
    bokehStrength: shot.bokehStrength,
  };
}

/** Apply an EvaluatedCamera directly onto a Three.js PerspectiveCamera (including Dutch roll). */
export function applyCameraState(cam: THREE.PerspectiveCamera, state: EvaluatedCamera) {
  cam.position.copy(state.position);
  cam.fov = state.fov;
  cam.up.set(0, 1, 0);
  cam.lookAt(state.lookAt);
  if (Math.abs(state.rollRad) > 1e-5) {
    cam.rotateZ(state.rollRad);
  }
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}

export interface ShotValidationReport {
  ok: boolean;
  warnings: string[];
  shotCount: number;
  avgShotSeconds: number;
  distinctAngleTypes: number;
}

/**
 * Validate shot schedule pacing:
 * - "pinoy_drama" (default): flexible 60–130s runtime, ~1.5–2.6s avg shot, permits intentional
 *   0.1–0.35s micro_flash beats, 3.5–5.5s screen/climax holds, and punch-in jump_cut escalations.
 * - "standard_70s": classic 70s (22–32 shots, 1.5–3.5s/cut, no consecutive identical angle types).
 */
export function validateShotSchedule(
  shots: DirectorShot[],
  totalFrames: number,
  fps = 30,
  mode: "pinoy_drama" | "standard_70s" = "pinoy_drama"
): ShotValidationReport {
  const warnings: string[] = [];
  const distinct = new Set<ShotAngleType>();
  const totalDur = totalFrames / fps;

  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    distinct.add(s.angleType);
    const durS = (s.b - s.a) / fps;

    if (mode === "pinoy_drama") {
      const isMicro = s.angleType === "micro_flash" || s.transition === "flash_cut";
      const isLongHold = s.angleType === "long_hold" || s.angleType === "screen_insert";
      if (!isMicro && durS < 0.45) {
        warnings.push(`Shot ${s.id} duration ${durS.toFixed(2)}s < 0.45s (tag angleType: "micro_flash" if intentional).`);
      }
      if (!isLongHold && durS > 4.4) {
        warnings.push(`Shot ${s.id} duration ${durS.toFixed(2)}s > 4.4s (tag angleType: "long_hold" if intentional).`);
      }
    } else {
      if (durS < 1.35 || durS > 3.8) {
        warnings.push(`Shot ${s.id} duration ${durS.toFixed(2)}s outside 1.5–3.5s fast-cut target.`);
      }
      if (i > 0 && shots[i - 1].angleType === s.angleType && shots[i - 1].scene === s.scene) {
        warnings.push(`Shots ${shots[i - 1].id} & ${s.id} repeat identical angleType "${s.angleType}" in same scene.`);
      }
    }

    const moveDist = Math.hypot(
      s.posTo[0] - s.posFrom[0],
      s.posTo[1] - s.posFrom[1],
      s.posTo[2] - s.posFrom[2]
    );
    const fovMove = Math.abs((s.fovTo ?? s.fov ?? 38) - (s.fov ?? 38));
    if (moveDist < 0.02 && fovMove < 0.3 && s.angleType !== "micro_flash") {
      warnings.push(`Shot ${s.id} has static camera (posFrom == posTo); add continuous push-in/glide or fovTo.`);
    }
  }

  const avgS = shots.length ? totalDur / shots.length : 0;
  if (mode === "pinoy_drama") {
    if (totalDur >= 55 && (avgS < 1.2 || avgS > 2.9)) {
      warnings.push(`Average shot duration ${avgS.toFixed(2)}s outside Pinoy drama 1.4–2.6s rapid-cut target.`);
    }
  } else {
    const minShots = Math.max(15, Math.round(totalDur / 3.5));
    const maxShots = Math.max(24, Math.round(totalDur / 2.1));
    if (totalDur >= 45 && (shots.length < minShots || shots.length > maxShots)) {
      warnings.push(
        `${Math.round(totalDur)}s Short has ${shots.length} shots; target is ${minShots}–${maxShots} shots (1.5–3.5s cuts).`
      );
    }
  }

  return {
    ok: warnings.length === 0,
    warnings,
    shotCount: shots.length,
    avgShotSeconds: avgS,
    distinctAngleTypes: distinct.size,
  };
}
