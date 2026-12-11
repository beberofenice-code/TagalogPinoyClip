// Crisp code-animated 3D screen & wall signage CanvasTextures for Tagalog Pinoy Clips.
// Mapped onto 3D monitors, smartphones, framed certificates, and wall clocks so UI text stays
// 100% razor-sharp, never garbled across camera angles, and animates in lockstep with narration.
import * as THREE from "three";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("diegeticScreens: failed to create 2D canvas");
  return [c, ctx];
}

/** Framed living-room wall certificate ("ENGINEER Kuya, B.S.") — stays crisp across every angle. */
export function createWallCertificateTexture(
  title = "ENGINEER",
  recipient = "Kuya, B.S.",
  subtitle = "Bachelor of Science in Civil Engineering"
): THREE.CanvasTexture {
  const W = 768;
  const H = 560;
  const [c, ctx] = makeCanvas(W, H);

  // Warm cream diploma parchment
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#FCF6E6");
  bg.addColorStop(1, "#EFE2C4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Double gold ceremonial border
  ctx.strokeStyle = "#B88930";
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.strokeStyle = "#5A3D18";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  // Corner flourish dots
  ctx.fillStyle = "#B88930";
  for (const [cx, cy] of [
    [54, 54],
    [W - 54, 54],
    [54, H - 54],
    [W - 54, H - 54],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#6E5228";
  ctx.font = "700 24px Georgia, 'Times New Roman', serif";
  ctx.fillText("REPUBLIC OF THE PHILIPPINES  ·  BOARD CERTIFICATE", W / 2, 102);

  ctx.fillStyle = "#1F2638";
  ctx.font = "900 72px 'Inter', 'Arial Black', sans-serif";
  ctx.fillText(title, W / 2, 198);

  ctx.fillStyle = "#8C2626";
  ctx.font = "800 58px Georgia, 'Times New Roman', serif";
  ctx.fillText(recipient, W / 2, 294);

  ctx.fillStyle = "#3E382E";
  ctx.font = "600 26px 'Inter', sans-serif";
  ctx.fillText(subtitle, W / 2, 366);

  // Signature lines
  ctx.strokeStyle = "#5A4D3C";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(120, 446);
  ctx.lineTo(300, 446);
  ctx.moveTo(468, 446);
  ctx.lineTo(648, 446);
  ctx.stroke();

  // Red & gold wax ribbon seal centered at bottom
  ctx.fillStyle = "#C63628";
  ctx.beginPath();
  ctx.moveTo(W / 2 - 22, 444);
  ctx.lineTo(W / 2 - 34, 510);
  ctx.lineTo(W / 2 - 10, 496);
  ctx.lineTo(W / 2, 444);
  ctx.moveTo(W / 2 + 22, 444);
  ctx.lineTo(W / 2 + 34, 510);
  ctx.lineTo(W / 2 + 10, 496);
  ctx.lineTo(W / 2, 444);
  ctx.fill();

  ctx.fillStyle = "#E4B23A";
  ctx.beginPath();
  ctx.arc(W / 2, 442, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#9C6D14";
  ctx.lineWidth = 4;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Crisp analog living-room wall clock texture (default 8:00 PM). */
export function createWallClockTexture(hour = 8, minute = 0): THREE.CanvasTexture {
  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  const cx = S / 2;
  const cy = S / 2;
  const R = 236;

  ctx.fillStyle = "#FAF6EC";
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#2E241C";
  ctx.lineWidth = 18;
  ctx.stroke();

  // Hour ticks & numbers
  ctx.fillStyle = "#1E1A16";
  ctx.font = "800 38px 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    const tx = cx + Math.cos(a) * (R - 46);
    const ty = cy + Math.sin(a) * (R - 46);
    ctx.fillText(String(h), tx, ty);
    ctx.strokeStyle = "#5A4B3C";
    ctx.lineWidth = h % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (R - 22), cy + Math.sin(a) * (R - 22));
    ctx.lineTo(cx + Math.cos(a) * (R - 10), cy + Math.sin(a) * (R - 10));
    ctx.stroke();
  }

  // Hour hand
  const hAng = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#1A1816";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hAng) * 116, cy + Math.sin(hAng) * 116);
  ctx.stroke();

  // Minute hand
  const mAng = (minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(mAng) * 168, cy + Math.sin(mAng) * 168);
  ctx.stroke();

  // Red center pin
  ctx.fillStyle = "#C93528";
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export interface BillItem {
  label: string;
  sublabel: string;
  amount: string;
  paid: boolean;
}

export const DEFAULT_TAGALOG_BILLS: BillItem[] = [
  { label: "Kuryente (Aircon / Bahay)", sublabel: "Meralco · Due 15th", amount: "₱6,850.00", paid: true },
  { label: "Tuition ni Bunso", sublabel: "Semester Balance", amount: "₱8,400.00", paid: true },
  { label: "Gamot sa Highblood ni Mama", sublabel: "Monthly Maintenance", amount: "₱3,200.00", paid: true },
  { label: "Fiber Internet / Wi-Fi", sublabel: "Account #4091-PH", amount: "₱1,899.00", paid: true },
  { label: "Tubig & Groceries", sublabel: "Maynilad + Palengke", amount: "₱4,650.00", paid: true },
];

export type ComputerScreenState =
  | {
      mode: "dashboard";
      timeSec: number;
    }
  | {
      mode: "bills";
      /** Number of rows stamped green PAID (0..bills.length). */
      paidCount: number;
      /** Active row highlight index (-1 = none). */
      highlightRow: number;
      /** Optional custom bill rows. */
      bills?: BillItem[];
    };

/** Live code-animated 3D desktop monitor texture (Work Dashboard & 'Mga Bayarin' PAID list). */
export class ComputerScreenSurface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;
  private lastKey = "";

  constructor(width = 1024, height = 640) {
    [this.canvas, this.ctx] = makeCanvas(width, height);
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
  }

  update(state: ComputerScreenState) {
    const key =
      state.mode === "dashboard"
        ? `dash|${Math.round(state.timeSec * 15)}`
        : `bills|${state.paidCount}|${state.highlightRow}|${state.bills?.length ?? 5}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    if (state.mode === "dashboard") {
      this.drawDashboard(state.timeSec);
    } else {
      this.drawBills(state.paidCount, state.highlightRow, state.bills ?? DEFAULT_TAGALOG_BILLS);
    }
    this.texture.needsUpdate = true;
  }

  private drawDashboard(t: number) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    // Deep slate-navy SaaS dashboard backdrop (matches Shot #17 blue dashboard with bar + line charts)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0C182D");
    bg.addColorStop(1, "#08101E");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top bar
    ctx.fillStyle = "#112240";
    ctx.fillRect(0, 0, W, 62);
    ctx.fillStyle = "#4FC3F7";
    ctx.beginPath();
    ctx.arc(36, 31, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#E8F4FF";
    ctx.font = "800 24px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("WORKFLOW STUDIO · ANALYTICS & CLIENT INVOICES", 62, 32);

    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.roundRect(W - 185, 16, 155, 30, 15);
    ctx.fill();
    ctx.fillStyle = "#062110";
    ctx.font = "800 16px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("● ONLINE WORK", W - 108, 32);

    // Three KPI summary cards
    const kpis = [
      { title: "MONTHLY INCOME", val: "₱48,500", delta: "+14.2%", col: "#38BDF8" },
      { title: "ACTIVE CLIENTS", val: "6 PROJECTS", delta: "ON TRACK", col: "#60A5FA" },
      { title: "HOUSEHOLD BUDGET", val: "100% PAID", delta: "AUTO-DEBIT", col: "#34D399" },
    ];
    kpis.forEach((k, i) => {
      const x = 34 + i * 326;
      const y = 86;
      ctx.fillStyle = "#132645";
      ctx.beginPath();
      ctx.roundRect(x, y, 304, 118, 14);
      ctx.fill();
      ctx.strokeStyle = "rgba(96, 165, 250, 0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#8BB2DC";
      ctx.font = "700 16px 'Inter', sans-serif";
      ctx.fillText(k.title, x + 20, y + 30);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 36px 'Inter', sans-serif";
      ctx.fillText(k.val, x + 20, y + 72);

      ctx.fillStyle = k.col;
      ctx.font = "700 16px 'Inter', sans-serif";
      ctx.fillText(k.delta, x + 20, y + 102);
    });

    // Left panel: Animated blue bar chart
    ctx.fillStyle = "#10203B";
    ctx.beginPath();
    ctx.roundRect(34, 228, 466, 376, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    ctx.stroke();

    ctx.fillStyle = "#CFE5FF";
    ctx.font = "800 20px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("WEEKLY HOURS & DELIVERABLES", 58, 264);

    const bars = [0.46, 0.72, 0.58, 0.85, 0.68, 0.92, 0.78];
    bars.forEach((bh, i) => {
      const animH = (bh + Math.sin(t * 2.4 + i * 0.9) * 0.04) * 240;
      const bx = 66 + i * 58;
      const by = 564 - animH;
      const grad = ctx.createLinearGradient(0, by, 0, 564);
      grad.addColorStop(0, "#38BDF8");
      grad.addColorStop(1, "#1D4ED8");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(bx, by, 38, animH, [8, 8, 2, 2]);
      ctx.fill();
    });

    // Right panel: Glowing cyan trend line chart
    ctx.fillStyle = "#10203B";
    ctx.beginPath();
    ctx.roundRect(524, 228, 466, 376, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    ctx.stroke();

    ctx.fillStyle = "#CFE5FF";
    ctx.font = "800 20px 'Inter', sans-serif";
    ctx.fillText("CLIENT REVENUE TREND", 548, 264);

    // Grid lines
    ctx.strokeStyle = "rgba(148, 185, 232, 0.14)";
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 5; g++) {
      const gy = 320 + g * 58;
      ctx.beginPath();
      ctx.moveTo(552, gy);
      ctx.lineTo(962, gy);
      ctx.stroke();
    }

    const pts = [0.22, 0.34, 0.28, 0.52, 0.48, 0.69, 0.64, 0.86];
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    pts.forEach((py, i) => {
      const x = 560 + i * 56;
      const y = 556 - (py + Math.sin(t * 2.0 + i) * 0.025) * 235;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Glowing chart nodes
    pts.forEach((py, i) => {
      const x = 560 + i * 56;
      const y = 556 - (py + Math.sin(t * 2.0 + i) * 0.025) * 235;
      ctx.fillStyle = "#E0F7FF";
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  private drawBills(paidCount: number, highlightRow: number, bills: BillItem[]) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    // Clean dark-blue banking / bills portal matching Shots #38-#40 ('Mga Bayarin' + bright green PAID badges!)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0F1B2E");
    bg.addColorStop(1, "#0A1322");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Header bar
    ctx.fillStyle = "#162A4A";
    ctx.fillRect(0, 0, W, 94);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 42px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Mga Bayarin", 40, 48);

    ctx.fillStyle = "#93C5FD";
    ctx.font = "700 22px 'Inter', sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("3 TAON · AUTO-PAID", W - 40, 48);

    // Bill rows with bright green PAID tags (compactly aligned so 9:16 vertical shots keep labels + PAID badges 100% in frame!)
    const rowH = 92;
    const startY = 114;
    bills.forEach((item, idx) => {
      const y = startY + idx * (rowH + 10);
      const isHi = idx === highlightRow;
      const isPaid = item.paid && idx < paidCount;

      ctx.fillStyle = isHi ? "#1D3A66" : "#13233D";
      ctx.beginPath();
      ctx.roundRect(44, y, W - 88, rowH, 14);
      ctx.fill();

      ctx.strokeStyle = isHi ? "#4ADE80" : "rgba(147, 197, 253, 0.22)";
      ctx.lineWidth = isHi ? 4 : 2;
      ctx.stroke();

      // Label + sublabel
      ctx.textAlign = "left";
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 28px 'Inter', sans-serif";
      ctx.fillText(item.label, 68, y + 34);

      ctx.fillStyle = "#94B3D8";
      ctx.font = "600 19px 'Inter', sans-serif";
      ctx.fillText(item.sublabel, 68, y + 66);

      // Peso amount
      ctx.textAlign = "right";
      ctx.fillStyle = "#E2EFFF";
      ctx.font = "800 28px 'Inter', sans-serif";
      ctx.fillText(item.amount, W - 224, y + 48);

      // Vivid green PAID pill badge
      if (isPaid) {
        ctx.fillStyle = "#16A34A";
        ctx.beginPath();
        ctx.roundRect(W - 202, y + 21, 140, 50, 12);
        ctx.fill();
        ctx.strokeStyle = "#86EFAC";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 26px 'Inter', 'Arial Black', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✓ PAID", W - 132, y + 48);
      } else {
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.roundRect(W - 202, y + 21, 140, 50, 12);
        ctx.fill();
        ctx.fillStyle = "#CBD5E1";
        ctx.font = "800 22px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("PENDING", W - 132, y + 48);
      }
    });
  }

  dispose() {
    this.texture.dispose();
  }
}

export type PhoneScreenState =
  | {
      mode: "buffering";
      /** Continuous spinner phase (radians). */
      spinPhase: number;
      statusText?: string;
    }
  | {
      mode: "chat";
      contactName: string;
      /** Visible message text (slice character-by-character for live typing!). */
      visibleMessage: string;
      /** Show animated 3-dot typing indicator bubble below message. */
      showTypingDots: boolean;
      /** Time seconds for bouncing typing dots. */
      timeSec: number;
      /** Optional bubble whip-away progress 0..1 (Shot #65). */
      whipOut?: number;
      /** Optional dramatic close-up text highlight. */
      highlightMessage?: boolean;
    };

/** Live code-animated 3D Smartphone Screen texture (Buffering Spinner & Mama's Typing SMS Chat). */
export class PhoneScreenSurface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;
  private lastKey = "";

  constructor(width = 512, height = 960) {
    [this.canvas, this.ctx] = makeCanvas(width, height);
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
  }

  update(state: PhoneScreenState) {
    const key =
      state.mode === "buffering"
        ? `buf|${Math.round(state.spinPhase * 20)}|${state.statusText ?? ""}`
        : `chat|${state.contactName}|${state.visibleMessage.length}|${state.showTypingDots ? Math.round(state.timeSec * 12) : 0}|${Math.round((state.whipOut ?? 0) * 30)}|${state.highlightMessage ? 1 : 0}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    if (state.mode === "buffering") {
      this.drawBuffering(state.spinPhase, state.statusText ?? "Walang Internet Connection");
    } else {
      this.drawChat(state);
    }
    this.texture.needsUpdate = true;
  }

  private drawBuffering(spinPhase: number, statusText: string) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.fillStyle = "#10151F";
    ctx.fillRect(0, 0, W, H);

    // Status bar with red crossed-out Wi-Fi alert
    ctx.fillStyle = "#1A2233";
    ctx.fillRect(0, 0, W, 74);
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "800 26px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("8:14 PM", 28, 38);

    ctx.fillStyle = "#EF4444";
    ctx.textAlign = "right";
    ctx.fillText("✕ NO WI-FI", W - 28, 38);

    // Large spinning buffering ring in center (Shot #56)
    const cx = W / 2;
    const cy = H * 0.44;
    const R = 84;
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, R, spinPhase, spinPhase + Math.PI * 1.15);
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 34px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Loading...", cx, cy + 150);

    ctx.fillStyle = "#F87171";
    ctx.font = "700 24px 'Inter', sans-serif";
    ctx.fillText(statusText, cx, cy + 202);
  }

  private drawChat(state: Extract<PhoneScreenState, { mode: "chat" }>) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    // Cool night-mode messaging background (matches cool-tone shots #61-#65!)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0D172A");
    bg.addColorStop(1, "#09101E");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top Messenger / SMS header ("Mama")
    ctx.fillStyle = "#162542";
    ctx.fillRect(0, 0, W, 148);

    // Avatar circle
    ctx.fillStyle = "#A78BFA";
    ctx.beginPath();
    ctx.arc(76, 86, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 36px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.contactName.slice(0, 1).toUpperCase(), 76, 88);

    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 40px 'Inter', sans-serif";
    ctx.fillText(state.contactName, 130, 72);

    ctx.fillStyle = "#4ADE80";
    ctx.font = "700 22px 'Inter', sans-serif";
    ctx.fillText("● Active now", 130, 112);

    // Timestamp pill
    ctx.fillStyle = "#64748B";
    ctx.font = "700 20px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Ngayon · 8:16 PM", W / 2, 196);

    // Optional whip-away horizontal slide (Shot #65)
    const whipX = (state.whipOut ?? 0) * W * 1.25;
    ctx.save();
    ctx.translate(whipX, 0);

    // Word-wrap visible message inside crisp incoming chat bubble
    const msg = state.visibleMessage;
    const bubbleW = W - 82;
    const padX = 28;
    const padY = 26;
    const fontSize = state.highlightMessage ? 40 : 34;
    const lineH = state.highlightMessage ? 52 : 46;
    ctx.font = `800 ${fontSize}px 'Inter', 'Arial', sans-serif`;

    const words = msg.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(next).width > bubbleW - padX * 2 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = next;
      }
    }
    if (cur) lines.push(cur);

    let nextY = 242;
    if (lines.length > 0) {
      const bh = lines.length * lineH + padY * 2;
      ctx.fillStyle = state.highlightMessage ? "#2563EB" : "#1E3A6E";
      ctx.beginPath();
      ctx.roundRect(32, nextY, bubbleW, bh, [10, 26, 26, 26]);
      ctx.fill();
      ctx.strokeStyle = state.highlightMessage ? "#93C5FD" : "#3B82F6";
      ctx.lineWidth = state.highlightMessage ? 5 : 3;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      lines.forEach((ln, i) => {
        ctx.fillText(ln, 32 + padX, nextY + padY + i * lineH);
      });
      nextY += bh + 28;
    }

    // Animated three-dot typing indicator bubble ("Mama is typing...") for Shot #64 cliffhanger!
    if (state.showTypingDots) {
      ctx.fillStyle = "#1B2E52";
      ctx.beginPath();
      ctx.roundRect(32, nextY, 168, 76, [10, 28, 28, 28]);
      ctx.fill();
      ctx.strokeStyle = "#60A5FA";
      ctx.lineWidth = 3;
      ctx.stroke();

      for (let d = 0; d < 3; d++) {
        const bounce = Math.max(0, Math.sin(state.timeSec * 6.5 - d * 1.1)) * 12;
        ctx.fillStyle = "#E0F2FE";
        ctx.beginPath();
        ctx.arc(76 + d * 40, nextY + 42 - bounce, 11, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#93C5FD";
      ctx.font = "700 22px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`${state.contactName} is typing...`, 38, nextY + 92);
    }

    ctx.restore();

    // Bottom input bar chrome
    ctx.fillStyle = "#111D33";
    ctx.fillRect(0, H - 108, W, 108);
    ctx.fillStyle = "#1E2E4D";
    ctx.beginPath();
    ctx.roundRect(24, H - 84, W - 48, 56, 28);
    ctx.fill();
    ctx.fillStyle = "#64748B";
    ctx.font = "600 24px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Mag-reply kay Mama...", 52, H - 56);
  }

  dispose() {
    this.texture.dispose();
  }
}
