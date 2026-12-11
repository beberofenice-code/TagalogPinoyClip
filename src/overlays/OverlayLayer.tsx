// Crisp DOM overlay layer rendered ABOVE <ThreeCanvas> so WebGL Bokeh DOF & Bloom never blur text or UI.
//   - <PopCaptions>: centered lower-third, 1–2 words per beat, bold white sans-serif with thick black outline & shadow
//   - <CameraHUD>: optional diegetic dashcam / bodycam / CCTV overlay
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { WordTiming } from "../characters/types";

export interface CaptionBeat {
  text: string;
  s: number;
  e: number;
  accent?: boolean;
}

/** Group raw word timings into rapid 1–2 word centered lower-third caption beats. */
export function groupCaptionBeats(words: WordTiming[], maxWords = 2, maxChars = 15): CaptionBeat[] {
  const beats: CaptionBeat[] = [];
  let buf: WordTiming[] = [];
  const flush = () => {
    if (!buf.length) return;
    beats.push({
      text: buf.map((x) => x.w).join(" "),
      s: buf[0].s,
      e: buf[buf.length - 1].e,
      accent: Boolean(buf[0].speaker && buf[0].speaker !== "narrator"),
    });
    buf = [];
  };
  for (const w of words) {
    const nextText = [...buf, w].map((x) => x.w).join(" ");
    const gap = buf.length ? w.s - buf[buf.length - 1].e : 0;
    const prevEnd = buf.length ? /[.!?,;:—]$/.test(buf[buf.length - 1].w) : false;
    const speakerChanged = buf.length ? buf[0].speaker !== w.speaker : false;
    if (buf.length >= maxWords || nextText.length > maxChars || gap > 0.26 || prevEnd || speakerChanged) {
      flush();
    }
    buf.push(w);
  }
  flush();
  return beats;
}

export const PopCaptions: React.FC<{
  words?: WordTiming[];
  beats?: CaptionBeat[];
  enabled?: boolean;
  staticText?: string;
  /** "pop" = 1–2 words per beat (high-energy short); "line" = line-by-line Tagalog storytelling captions. */
  mode?: "pop" | "line";
  /** Vertical offset from bottom as % of frame height (default 17.5% = centered lower-third). */
  bottomPct?: number;
}> = ({ words = [], beats, enabled = true, staticText, mode = "pop", bottomPct = 17.5 }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  if (!enabled) return null;

  let text = staticText ?? "";
  let accent = false;
  let popScale = 1.0;

  if (!text) {
    const list = beats ?? groupCaptionBeats(words, mode === "line" ? 5 : 2, mode === "line" ? 34 : 15);
    if (!list.length) return null;
    const t = f / fps;
    const active = list.find((b) => t >= b.s && t < b.e);
    if (!active) return null;
    text = active.text;
    accent = Boolean(active.accent);
    const ageF = (t - active.s) * fps;
    popScale = ageF < 3 ? (mode === "line" ? 1.04 - 0.04 * (ageF / 3) : 1.1 - 0.1 * (ageF / 3)) : 1.0;
  }

  const k = width / 720;
  const fontSize = Math.round((mode === "line" ? 42 : 54) * k);
  const strokePx = Math.round((mode === "line" ? 10 : 13) * k);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          bottom: `${bottomPct}%`,
          left: Math.round(32 * k),
          right: Math.round(32 * k),
          textAlign: "center",
          transform: `scale(${popScale.toFixed(3)})`,
        }}
      >
        <span
          style={{
            fontFamily: "'Inter', 'Montserrat', 'Liberation Sans', 'DejaVu Sans', 'Arial Black', sans-serif",
            fontWeight: 900,
            fontSize,
            lineHeight: 1.14,
            color: accent ? "#ffe678" : "#ffffff",
            WebkitTextStroke: `${strokePx}px #08080c`,
            paintOrder: "stroke fill",
            letterSpacing: "-0.015em",
            textShadow: `0 ${Math.round(5 * k)}px ${Math.round(12 * k)}px rgba(0,0,0,0.82)`,
          }}
        >
          {text}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export interface TransitionOverlayProps {
  /** Active shot transition type ("cut" | "jump_cut" | "shake_transition" | "wipe" | "zoom_transition" | "flash_cut"). */
  transition?: string;
  /** Frames elapsed since shot start. */
  localFrame: number;
  /** Duration of transition in frames. */
  durationFrames?: number;
}

/** Crisp DOM-level transition layer supporting wipe (0.5s), flash_cut (0.1s), and zoom vignette flash. */
export const TransitionOverlay: React.FC<TransitionOverlayProps> = ({
  transition = "cut",
  localFrame,
  durationFrames = 6,
}) => {
  if (localFrame < 0 || localFrame >= durationFrames) return null;
  const u = localFrame / Math.max(1, durationFrames);

  if (transition === "flash_cut") {
    const op = Math.max(0, 1 - u) * 0.92;
    return <AbsoluteFill style={{ pointerEvents: "none", background: "#ffffff", opacity: op }} />;
  }

  if (transition === "wipe") {
    // Smooth left-to-right dark cinematic soft-edge wipe reveal (matches 0.5s wipe into Shot #42)
    const pct = Math.round(u * 120);
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `linear-gradient(90deg, rgba(10,12,18,0) ${Math.max(0, pct - 24)}%, rgba(10,12,18,0.92) ${pct}%, rgba(10,12,18,0.98) 100%)`,
        }}
      />
    );
  }

  if (transition === "zoom_transition") {
    const op = (1 - u) * 0.35;
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(circle, rgba(147,197,253,0) 35%, rgba(15,23,42,0.85) 100%)",
          opacity: op,
        }}
      />
    );
  }

  return null;
};

/** Huge dramatic center-screen kinetic text flash (Shot #62 impact flash!). */
export const ImpactTextFlash: React.FC<{
  text: string;
  active: boolean;
  accentColor?: string;
  /** Optional full-frame backdrop (default translucent navy). e.g. "#ffffff" for a white impact frame. */
  background?: string;
  /** Optional text stroke color (default near-black). Use "none" for no stroke. */
  strokeColor?: string;
}> = ({ text, active, accentColor = "#fde047", background = "rgba(7, 11, 22, 0.72)", strokeColor = "#05070c" }) => {
  const { width } = useVideoConfig();
  if (!active || !text) return null;
  const k = width / 720;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: Math.round(36 * k),
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: "'Inter', 'Montserrat', 'Arial Black', sans-serif",
          fontWeight: 900,
          fontSize: Math.round(68 * k),
          lineHeight: 1.05,
          color: accentColor,
          WebkitTextStroke: strokeColor === "none" ? undefined : `${Math.round(14 * k)}px ${strokeColor}`,
          paintOrder: "stroke fill",
          textShadow: strokeColor === "none" ? "none" : `0 ${Math.round(8 * k)}px ${Math.round(28 * k)}px rgba(0,0,0,0.92)`,
          textTransform: "uppercase",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

export const CameraHUD: React.FC<{
  enabled?: boolean;
  mode?: "dashcam" | "bodycam" | "cctv";
  mph?: number;
  timestamp?: string;
  label?: string;
  forceRecOn?: boolean;
}> = ({
  enabled = false,
  mode = "dashcam",
  mph = 0,
  timestamp = "2026/12/07  22:14:",
  label,
  forceRecOn,
}) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  if (!enabled) return null;

  const k = width / 720;
  const sec = Math.floor(f / fps);
  const pad2 = (n: number) => String(n % 60).padStart(2, "0");
  const blinkOn = forceRecOn ?? Math.floor(f / 15) % 2 === 0;
  const camLabel =
    label ?? (mode === "dashcam" ? "CAM-01  FRONT" : mode === "bodycam" ? "AXON  BODY 3" : "CH-04  CCTV");

  const pad = Math.round(28 * k);
  const br = Math.round(26 * k);
  const bw = `${Math.max(2, Math.round(3 * k))}px solid rgba(255,255,255,0.72)`;
  const shadow = `0 ${Math.round(2 * k)}px ${Math.round(6 * k)}px rgba(0,0,0,0.92)`;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        fontFamily: "'JetBrains Mono', 'DejaVu Sans Mono', 'Courier New', monospace",
        color: "#f4f7fb",
      }}
    >
      <div style={{ position: "absolute", top: pad, left: pad, width: br, height: br, borderTop: bw, borderLeft: bw }} />
      <div style={{ position: "absolute", top: pad, right: pad, width: br, height: br, borderTop: bw, borderRight: bw }} />
      <div style={{ position: "absolute", bottom: pad, left: pad, width: br, height: br, borderBottom: bw, borderLeft: bw }} />
      <div style={{ position: "absolute", bottom: pad, right: pad, width: br, height: br, borderBottom: bw, borderRight: bw }} />

      <div
        style={{
          position: "absolute",
          top: Math.round(44 * k),
          left: Math.round(48 * k),
          display: "flex",
          alignItems: "center",
          gap: Math.round(9 * k),
          fontSize: Math.round(20 * k),
          fontWeight: 800,
          letterSpacing: "0.06em",
          textShadow: shadow,
        }}
      >
        <div
          style={{
            width: Math.round(13 * k),
            height: Math.round(13 * k),
            borderRadius: "50%",
            backgroundColor: blinkOn ? "#ff2c2c" : "#5a1414",
            boxShadow: blinkOn ? `0 0 ${Math.round(12 * k)}px #ff2c2c` : "none",
          }}
        />
        <span>REC</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: Math.round(45 * k),
          right: Math.round(48 * k),
          fontSize: Math.round(18 * k),
          fontWeight: 700,
          letterSpacing: "0.06em",
          opacity: 0.92,
          textShadow: shadow,
        }}
      >
        {camLabel}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: Math.round(44 * k),
          left: Math.round(48 * k),
          right: Math.round(48 * k),
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: Math.round(19 * k),
          fontWeight: 700,
          letterSpacing: "0.04em",
          textShadow: shadow,
        }}
      >
        <span>
          {timestamp}
          {timestamp.endsWith(":") ? pad2(12 + sec) : ""}
        </span>
        {mode === "dashcam" && (
          <span style={{ color: mph === 0 ? "#ffd859" : "#9df7c4" }}>
            {String(Math.round(mph)).padStart(2, "0")} MPH
          </span>
        )}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Kinetic on-screen stamp text (upper third): slams in with a scale overshoot and slight rotation.
 * Used for scripted on-screen text such as "AMPON KA LANG", "KINABUKASAN", "₱10,000".
 */
export const KineticStamp: React.FC<{
  text: string;
  /** Local frame since this stamp started (<0 hides). */
  localFrame: number;
  durationFrames: number;
  color?: string;
  topPct?: number;
  fontPx?: number;
  rotateDeg?: number;
}> = ({ text, localFrame, durationFrames, color = "#ffffff", topPct = 16, fontPx = 74, rotateDeg = -4 }) => {
  const { width } = useVideoConfig();
  if (localFrame < 0 || localFrame >= durationFrames || !text) return null;
  const k = width / 720;
  const inT = Math.min(1, localFrame / 5);
  const scale = localFrame < 5 ? 1.6 - 0.75 * inT : 0.85 + 0.15 * Math.min(1, (localFrame - 5) / 4) + Math.max(0, (localFrame - 9) * 0.003);
  const outA = localFrame > durationFrames - 4 ? (durationFrames - localFrame) / 4 : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: `${topPct}%`,
          left: 0,
          right: 0,
          textAlign: "center",
          transform: `scale(${scale.toFixed(3)}) rotate(${rotateDeg}deg)`,
          opacity: outA,
        }}
      >
        <span
          style={{
            fontFamily: "'Inter', 'Montserrat', 'Liberation Sans', 'Arial Black', sans-serif",
            fontWeight: 900,
            fontSize: Math.round(fontPx * k),
            lineHeight: 1.0,
            color,
            WebkitTextStroke: `${Math.round(15 * k)}px #08080c`,
            paintOrder: "stroke fill",
            letterSpacing: "-0.02em",
            textShadow: `0 ${Math.round(7 * k)}px ${Math.round(18 * k)}px rgba(0,0,0,0.85)`,
          }}
        >
          {text}
        </span>
      </div>
    </AbsoluteFill>
  );
};
