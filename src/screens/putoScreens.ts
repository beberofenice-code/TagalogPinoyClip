// "Puto ni Nanay" live code-animated diegetic surfaces (crisp CanvasTextures mapped onto 3D meshes):
//   - PutoPhoneSurface: Kuya's Messenger chat, incoming / ongoing / silent call screen, viral video feed
//   - TvProgramSurface: "Kwentong Tagumpay" TV feature with Nilo's 2D portrait + scrolling ticker
//   - SalesDashboardSurface: "Puto ni Nanay Pining" business overview (stores 1 -> 15, orders chart)
//   - createSignTexture: painted stall / karinderya / plant signboards
import * as THREE from "three";
import { renderCharacterCanvas } from "../characters/characterCanvas";
import { CharacterAppearance, CharacterFrameState } from "../characters/types";

const FONT = "'Inter', 'Montserrat', 'Liberation Sans', 'DejaVu Sans', 'Arial', sans-serif";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("putoScreens: no 2D context");
  return [c, ctx];
}

function toTexture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) {
      out.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}

/** Painted signboard texture (karinderya, puto stall, plant office logo). */
export function createSignTexture(opts: {
  lines: string[];
  bg: string;
  fg: string;
  accent?: string;
  width?: number;
  height?: number;
  sub?: string;
}): THREE.CanvasTexture {
  const W = opts.width ?? 1024;
  const H = opts.height ?? 256;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = opts.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = opts.accent ?? "#ffffff";
  ctx.lineWidth = H * 0.045;
  ctx.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const n = opts.lines.length + (opts.sub ? 0.6 : 0);
  const lineH = (H * 0.72) / n;
  let y = H * 0.14 + lineH * 0.5;
  for (const ln of opts.lines) {
    let size = lineH * 0.86;
    ctx.font = `900 ${size}px ${FONT}`;
    while (ctx.measureText(ln).width > W * 0.86 && size > 10) {
      size -= 2;
      ctx.font = `900 ${size}px ${FONT}`;
    }
    ctx.fillStyle = opts.fg;
    ctx.fillText(ln, W / 2, y);
    y += lineH;
  }
  if (opts.sub) {
    ctx.font = `700 ${lineH * 0.42}px ${FONT}`;
    ctx.fillStyle = opts.accent ?? opts.fg;
    ctx.fillText(opts.sub, W / 2, y - lineH * 0.2);
  }
  return toTexture(c);
}

// ---------------------------------------------------------------------------------------------
// Phone
// ---------------------------------------------------------------------------------------------
export type PutoPhoneState =
  | {
      mode: "chat";
      contactName: string;
      messages: string[];
      /** Characters revealed of the LAST message (live typing). */
      revealChars?: number;
      showTypingDots?: boolean;
      /** Show "Seen" receipt without reply (Nilo ignoring). */
      seen?: boolean;
      timeSec: number;
    }
  | {
      mode: "call";
      caller: string;
      /** "incoming" ringing, "ongoing" timer, "silent" muted line. */
      phase: "incoming" | "ongoing" | "silent";
      elapsedSec: number;
      timeSec: number;
    }
  | {
      mode: "video";
      /** 0..1 growth of views/likes. */
      viral: number;
      timeSec: number;
    };

export class PutoPhoneSurface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;
  private lastKey = "";

  constructor(width = 540, height = 1020) {
    [this.canvas, this.ctx] = makeCanvas(width, height);
    this.texture = toTexture(this.canvas);
  }

  update(state: PutoPhoneState) {
    const key =
      state.mode === "chat"
        ? `chat|${state.contactName}|${state.messages.length}|${state.revealChars ?? -1}|${
            state.showTypingDots ? Math.round(state.timeSec * 10) : 0
          }|${state.seen ? 1 : 0}`
        : state.mode === "call"
        ? `call|${state.phase}|${Math.round(state.timeSec * 10)}`
        : `video|${Math.round(state.viral * 120)}|${Math.round(state.timeSec * 10)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    if (state.mode === "chat") this.drawChat(state);
    else if (state.mode === "call") this.drawCall(state);
    else this.drawVideo(state);
    this.texture.needsUpdate = true;
  }

  private statusBar(dark: boolean, clock = "9:41") {
    const ctx = this.ctx;
    const W = this.canvas.width;
    ctx.fillStyle = dark ? "#e9eef7" : "#111827";
    ctx.font = `700 26px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(clock, 34, 34);
    ctx.textAlign = "right";
    ctx.fillText("▮▮▮ 78%", W - 30, 34);
  }

  private drawChat(s: Extract<PutoPhoneState, { mode: "chat" }>) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.fillStyle = "#0f1420";
    ctx.fillRect(0, 0, W, H);
    this.statusBar(true, "11:47 PM");

    // Header with avatar + name
    ctx.fillStyle = "#172033";
    ctx.fillRect(0, 64, W, 112);
    ctx.fillStyle = "#e8743b";
    ctx.beginPath();
    ctx.arc(70, 120, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `900 30px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(s.contactName.split(" ").map((x) => x[0]).join("").slice(0, 2), 70, 121);
    ctx.textAlign = "left";
    ctx.font = `800 32px ${FONT}`;
    ctx.fillText(s.contactName, 122, 108);
    ctx.font = `500 22px ${FONT}`;
    ctx.fillStyle = "#4ade80";
    ctx.fillText("● Active now", 122, 142);

    // Messages (incoming, left aligned)
    let y = 220;
    ctx.font = `600 30px ${FONT}`;
    s.messages.forEach((msg, i) => {
      const isLast = i === s.messages.length - 1;
      const text = isLast && s.revealChars !== undefined ? msg.slice(0, Math.max(0, s.revealChars)) : msg;
      if (!text) return;
      const lines = wrapLines(ctx, text, W - 170);
      const bw = Math.min(W - 110, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44);
      const bh = lines.length * 40 + 30;
      ctx.fillStyle = "#273449";
      ctx.beginPath();
      ctx.roundRect(36, y, bw, bh, 26);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      lines.forEach((l, k) => ctx.fillText(l, 58, y + 34 + k * 40));
      y += bh + 18;
    });

    if (s.showTypingDots) {
      ctx.fillStyle = "#273449";
      ctx.beginPath();
      ctx.roundRect(36, y, 120, 58, 29);
      ctx.fill();
      for (let k = 0; k < 3; k++) {
        const bob = Math.sin(s.timeSec * 9 - k * 0.9) * 6;
        ctx.fillStyle = "#cbd5e1";
        ctx.beginPath();
        ctx.arc(70 + k * 26, y + 29 + bob, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      y += 76;
    }
    if (s.seen) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = `600 22px ${FONT}`;
      ctx.textAlign = "right";
      ctx.fillText("Seen ✓✓", W - 40, y + 10);
      ctx.textAlign = "left";
    }

    // Composer bar
    ctx.fillStyle = "#172033";
    ctx.fillRect(0, H - 110, W, 110);
    ctx.fillStyle = "#273449";
    ctx.beginPath();
    ctx.roundRect(30, H - 86, W - 60, 62, 31);
    ctx.fill();
    ctx.fillStyle = "#64748b";
    ctx.font = `500 26px ${FONT}`;
    ctx.fillText("Aa", 62, H - 54);
  }

  private drawCall(s: Extract<PutoPhoneState, { mode: "call" }>) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, s.phase === "silent" ? "#141821" : "#1e2a4a");
    g.addColorStop(1, s.phase === "silent" ? "#07090d" : "#0b1022");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    this.statusBar(true, "8:16 PM");

    const cx = W / 2;
    const cy = 330;
    if (s.phase === "incoming") {
      for (let k = 0; k < 3; k++) {
        const p = (s.timeSec * 0.9 + k / 3) % 1;
        ctx.strokeStyle = `rgba(96,165,250,${(1 - p) * 0.55})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, 92 + p * 120, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#e8743b";
    ctx.beginPath();
    ctx.arc(cx, cy, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `900 72px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("KR", cx, cy + 4);

    ctx.font = `800 46px ${FONT}`;
    ctx.fillText(s.caller, cx, 500);
    ctx.font = `500 30px ${FONT}`;
    ctx.fillStyle = "#cbd5e1";
    const secs = Math.max(0, Math.floor(s.elapsedSec));
    const timer = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
    ctx.fillText(
      s.phase === "incoming" ? "Tumatawag..." : s.phase === "ongoing" ? timer : `${timer}  ·  ...`,
      cx,
      552
    );

    if (s.phase === "incoming") {
      // Decline / Accept buttons
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(cx - 130, H - 190, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(cx + 130, H - 190 + Math.sin(s.timeSec * 10) * 6, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `900 40px ${FONT}`;
      ctx.fillText("✕", cx - 130, H - 188);
      ctx.fillText("✆", cx + 130, H - 188 + Math.sin(s.timeSec * 10) * 6);
    } else {
      // In-call controls
      const labels = ["Mute", "Speaker", "Video"];
      labels.forEach((lb, k) => {
        const x = cx + (k - 1) * 150;
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.beginPath();
        ctx.arc(x, H - 330, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `600 22px ${FONT}`;
        ctx.fillText(lb, x, H - 250);
      });
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(cx, H - 150, 60, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `900 40px ${FONT}`;
      ctx.fillText("✕", cx, H - 148);
    }
  }

  private drawVideo(s: Extract<PutoPhoneState, { mode: "video" }>) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    // Video frame: sunny stall scene illustration
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.6);
    sky.addColorStop(0, "#7cc4f2");
    sky.addColorStop(1, "#d8eefa");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#8a8f99";
    ctx.fillRect(0, H * 0.62, W, H * 0.38);
    // Stall
    ctx.fillStyle = "#b5341f";
    ctx.fillRect(40, 250, W - 80, 70);
    ctx.fillStyle = "#fff4d6";
    ctx.font = `900 34px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PUTO NI NANAY PINING", W / 2, 286);
    ctx.fillStyle = "#e9d2a8";
    ctx.fillRect(60, 320, W - 120, 300);
    ctx.fillStyle = "#7a4b25";
    ctx.fillRect(40, 600, W - 80, 40);
    // Bilao rows with puto
    for (let r = 0; r < 2; r++) {
      for (let k = 0; k < 3; k++) {
        const bx = 130 + k * 140;
        const by = 560 - r * 10;
        ctx.fillStyle = "#c8954f";
        ctx.beginPath();
        ctx.ellipse(bx, by, 62, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let p = 0; p < 4; p++) {
          ctx.fillStyle = "#fffdf6";
          ctx.beginPath();
          ctx.ellipse(bx - 30 + p * 20, by - 8, 11, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffd24a";
          ctx.beginPath();
          ctx.ellipse(bx - 30 + p * 20, by - 12, 4, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    // Driver eating, close to the lens (simple flat cutout)
    const bob = Math.sin(s.timeSec * 6) * 6;
    ctx.fillStyle = "#3f6fb5";
    ctx.beginPath();
    ctx.roundRect(W / 2 - 110, 720 + bob, 220, 320, 90);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#141418";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(W / 2, 660 + bob, 110, 96, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#141418";
    ctx.beginPath();
    ctx.arc(W / 2 - 38, 640 + bob, 10, 0, Math.PI * 2);
    ctx.arc(W / 2 + 38, 640 + bob, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W / 2, 690 + bob, 30, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    // Puto being eaten
    ctx.fillStyle = "#fffdf6";
    ctx.beginPath();
    ctx.ellipse(W / 2 + 120, 700 + bob, 34, 24, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Social overlay UI
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(0, 0, W, 90);
    ctx.fillStyle = "#fff";
    ctx.font = `800 28px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillText("@drayber_ni_juan", 28, 48);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(W - 170, 22, 140, 46, 10);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `900 24px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("TRENDING", W - 100, 46);

    const views = Math.round(1200 + s.viral * s.viral * 2_398_800);
    const likes = Math.round(80 + s.viral * s.viral * 312_000);
    const fmt = (n: number) =>
      n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1)}K` : `${n}`;
    ctx.textAlign = "center";
    ctx.font = `900 64px ${FONT}`;
    ctx.fillStyle = "#ff4d6d";
    ctx.fillText("♥", W - 62, H - 330);
    ctx.fillStyle = "#fff";
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText(fmt(likes), W - 62, H - 284);
    ctx.fillText("❝❞", W - 62, H - 220);
    ctx.fillText(fmt(Math.round(likes * 0.08)), W - 62, H - 186);

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, H - 150, W, 150);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "left";
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText("Pinakamalambot na puto sa terminal!! grabe!!", 28, H - 104);
    ctx.font = `600 24px ${FONT}`;
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(`▶ ${fmt(views)} views  ·  #PutoNiNanayPining`, 28, H - 60);

    // Floating hearts as it goes viral
    const nh = Math.floor(3 + s.viral * 9);
    for (let k = 0; k < nh; k++) {
      const p = (s.timeSec * 0.55 + k * 0.137) % 1;
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.fillStyle = k % 2 ? "#ff4d6d" : "#ff8fa3";
      ctx.font = `900 ${34 + (k % 3) * 8}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText("♥", W - 70 + Math.sin(p * 9 + k) * 26, H - 380 - p * 420);
    }
    ctx.globalAlpha = 1;
  }

  dispose() {
    this.texture.dispose();
  }
}

// ---------------------------------------------------------------------------------------------
// TV program feature
// ---------------------------------------------------------------------------------------------
export class TvProgramSurface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;
  private portrait: HTMLCanvasElement;
  private lastKey = "";

  constructor(guest: CharacterAppearance, guestState: CharacterFrameState, width = 1024, height = 576) {
    [this.canvas, this.ctx] = makeCanvas(width, height);
    this.texture = toTexture(this.canvas);
    const [pc, pctx] = makeCanvas(900, 1350);
    renderCharacterCanvas(pctx, guest, guestState);
    this.portrait = pc;
  }

  update(timeSec: number) {
    const key = `${Math.round(timeSec * 15)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    // Studio backdrop
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#1d3a8a");
    g.addColorStop(1, "#5b1f6e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.18;
    for (let k = 0; k < 9; k++) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(120 + k * 110, 120 + Math.sin(timeSec * 0.8 + k) * 18, 60, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Feature photo panel: bilao display + Nilo portrait
    ctx.fillStyle = "#f4e3c1";
    ctx.beginPath();
    ctx.roundRect(W * 0.5, 52, W * 0.44, H * 0.62, 18);
    ctx.fill();
    ctx.fillStyle = "#c8954f";
    ctx.beginPath();
    ctx.ellipse(W * 0.72, H * 0.6, 170, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    const zoom = 1 + timeSec * 0.006;
    const pw = 260 * zoom;
    const ph = 390 * zoom;
    ctx.drawImage(this.portrait, 0, 0, 900, 1100, W * 0.72 - pw / 2, 64, pw, ph * (1100 / 1350));

    // Show logo
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.roundRect(36, 44, 380, 70, 12);
    ctx.fill();
    ctx.fillStyle = "#1e1b4b";
    ctx.font = `900 34px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("KWENTONG TAGUMPAY", 56, 80);
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText("Mula bangketa", 44, 190);
    ctx.fillText("hanggang", 44, 240);
    ctx.fillStyle = "#facc15";
    ctx.font = `900 64px ${FONT}`;
    ctx.fillText("15 TINDAHAN", 44, 306);

    // Lower third
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(0, H * 0.74, W * 0.24, 56);
    ctx.fillStyle = "#fff";
    ctx.font = `900 30px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("● LIVE", W * 0.12, H * 0.74 + 29);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(W * 0.24, H * 0.74, W * 0.76, 56);
    ctx.fillStyle = "#111827";
    ctx.textAlign = "left";
    ctx.font = `900 30px ${FONT}`;
    ctx.fillText("NILO · May-ari, Puto ni Nanay Pining", W * 0.26, H * 0.74 + 29);

    // Ticker
    ctx.fillStyle = "#0b1022";
    ctx.fillRect(0, H * 0.74 + 56, W, H - (H * 0.74 + 56));
    ctx.fillStyle = "#e2e8f0";
    ctx.font = `700 28px ${FONT}`;
    const ticker =
      "  ★  Dating naglalako sa terminal, may sarili nang planta  ★  Resipe ng yumaong ina, ipinagpatuloy  ★  Pila hanggang kanto  ";
    const tw = ctx.measureText(ticker).width;
    const off = (timeSec * 140) % tw;
    ctx.fillText(ticker + ticker, -off, H * 0.74 + 56 + (H - (H * 0.74 + 56)) / 2);
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}

// ---------------------------------------------------------------------------------------------
// Sales dashboard
// ---------------------------------------------------------------------------------------------
export class SalesDashboardSurface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;
  private lastKey = "";

  constructor(width = 1024, height = 640) {
    [this.canvas, this.ctx] = makeCanvas(width, height);
    this.texture = toTexture(this.canvas);
  }

  /** growth 0..1 drives stores 1 -> 15, orders chart, grocery partners. */
  update(growth: number, timeSec: number) {
    const key = `${Math.round(growth * 200)}|${Math.round(timeSec * 6)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const gr = Math.max(0, Math.min(1, growth));

    ctx.fillStyle = "#0f1b2d";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#16263f";
    ctx.fillRect(0, 0, W, 78);
    ctx.fillStyle = "#facc15";
    ctx.font = `900 34px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Puto ni Nanay Pining", 32, 40);
    ctx.fillStyle = "#94a3b8";
    ctx.font = `600 22px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText("Business Overview · 3 Taon", W - 32, 40);

    // KPI cards
    const stores = Math.max(1, Math.round(1 + gr * 14));
    const kpis: Array<[string, string, string]> = [
      ["MGA TINDAHAN", `${stores}`, "#4ade80"],
      ["ORDERS / ARAW", `${Math.round(120 + gr * gr * 8800).toLocaleString("en-US")}`, "#60a5fa"],
      ["GROCERY PARTNERS", `${Math.round(gr * gr * 42)}`, "#f472b6"],
    ];
    kpis.forEach(([label, val, col], k) => {
      const x = 32 + k * 326;
      ctx.fillStyle = "#1c2e4a";
      ctx.beginPath();
      ctx.roundRect(x, 102, 304, 150, 16);
      ctx.fill();
      ctx.fillStyle = "#94a3b8";
      ctx.font = `700 22px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillText(label, x + 22, 136);
      ctx.fillStyle = col;
      ctx.font = `900 72px ${FONT}`;
      ctx.fillText(val, x + 22, 204);
    });

    // Monthly orders bar chart growing
    const bx = 32;
    const by = 282;
    const bw = W - 64;
    const bh = H - by - 32;
    ctx.fillStyle = "#1c2e4a";
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 16);
    ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `700 22px ${FONT}`;
    ctx.fillText("Benta kada buwan", bx + 22, by + 32);
    const n = 18;
    const shown = Math.max(1, Math.round(gr * n));
    for (let k = 0; k < n; k++) {
      const v = Math.pow((k + 1) / n, 2.2);
      const x = bx + 30 + k * ((bw - 60) / n);
      const hh = (bh - 80) * v;
      ctx.fillStyle = k < shown ? (k === shown - 1 ? "#facc15" : "#4ade80") : "#26395a";
      ctx.beginPath();
      ctx.roundRect(x, by + bh - 20 - hh, (bw - 60) / n - 10, hh, 5);
      ctx.fill();
    }
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}
