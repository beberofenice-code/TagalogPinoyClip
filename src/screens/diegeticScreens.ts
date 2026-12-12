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

/** Pink-gold debut tarpaulin ("PRINCESS @ 18 — Isang Gabing Prinsesa"), same 768x560 frame as the certificate. */
export function createDebutTarpTexture(
  title = "PRINCESS @ 18",
  tagline = "“Isang Gabing Prinsesa”",
  footer = "DEBUT · SABADO · 7 PM"
): THREE.CanvasTexture {
  const W = 768;
  const H = 560;
  const [c, ctx] = makeCanvas(W, H);

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#F9C6DA");
  bg.addColorStop(0.55, "#E58BB4");
  bg.addColorStop(1, "#B05A9A");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Sparkles & bokeh dots
  for (let i = 0; i < 46; i++) {
    const x = (i * 197.3) % W;
    const y = (i * 131.7 + 40) % H;
    const r = 3 + ((i * 7) % 9);
    ctx.fillStyle = i % 3 === 0 ? "rgba(255, 236, 170, 0.75)" : "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold frame
  ctx.strokeStyle = "#E9C25A";
  ctx.lineWidth = 12;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Crown
  ctx.fillStyle = "#F2C94C";
  ctx.strokeStyle = "#9C6D14";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 70, 132);
  ctx.lineTo(W / 2 - 78, 62);
  ctx.lineTo(W / 2 - 34, 100);
  ctx.lineTo(W / 2, 50);
  ctx.lineTo(W / 2 + 34, 100);
  ctx.lineTo(W / 2 + 78, 62);
  ctx.lineTo(W / 2 + 70, 132);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.font = "900 92px 'Inter', 'Arial Black', sans-serif";
  ctx.strokeStyle = "#6B1F4E";
  ctx.lineWidth = 14;
  ctx.strokeText(title, W / 2, 228);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(title, W / 2, 228);

  ctx.font = "italic 700 50px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = "#FFF4C2";
  ctx.strokeStyle = "rgba(90, 20, 60, 0.6)";
  ctx.lineWidth = 6;
  ctx.strokeText(tagline, W / 2, 340);
  ctx.fillText(tagline, W / 2, 340);

  ctx.fillStyle = "#6B1F4E";
  ctx.beginPath();
  ctx.roundRect(W / 2 - 230, 420, 460, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#FFE7F2";
  ctx.font = "800 30px 'Inter', sans-serif";
  ctx.fillText(footer, W / 2, 453);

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
  /** Optional amber warning pill instead of PAID/PENDING (e.g. "⚠ JOMAR PA RIN"). */
  warn?: string;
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
      /** Optional header title (default "Mga Bayarin"). */
      title?: string;
      /** Optional header right-hand tag (default "3 TAON · AUTO-PAID"). */
      tag?: string;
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
        : `bills|${state.paidCount}|${state.highlightRow}|${state.bills?.length ?? 5}|${state.title ?? ""}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    if (state.mode === "dashboard") {
      this.drawDashboard(state.timeSec);
    } else {
      this.drawBills(state.paidCount, state.highlightRow, state.bills ?? DEFAULT_TAGALOG_BILLS, state.title, state.tag);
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

  private drawBills(
    paidCount: number,
    highlightRow: number,
    bills: BillItem[],
    title = "Mga Bayarin",
    tag = "3 TAON · AUTO-PAID"
  ) {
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
    ctx.fillText(title, 40, 48);

    ctx.fillStyle = "#93C5FD";
    ctx.font = "700 22px 'Inter', sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(tag, W - 40, 48);

    // Bill rows with bright green PAID tags (compactly aligned so 9:16 vertical shots keep labels + PAID badges 100% in frame!)
    const rowH = 92;
    const startY = 114;
    bills.forEach((item, idx) => {
      const y = startY + idx * (rowH + 10);
      const isHi = idx === highlightRow;
      const isPaid = item.paid && idx < paidCount;
      const isWarn = !!item.warn && idx < paidCount;

      ctx.fillStyle = isWarn ? (isHi ? "#4A2A10" : "#2E1F14") : isHi ? "#1D3A66" : "#13233D";
      ctx.beginPath();
      ctx.roundRect(44, y, W - 88, rowH, 14);
      ctx.fill();

      ctx.strokeStyle = isWarn ? "#F59E0B" : isHi ? "#4ADE80" : "rgba(147, 197, 253, 0.22)";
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
      ctx.fillText(item.amount, isWarn ? W - 262 : W - 224, y + 48);

      // Vivid green PAID pill badge (or amber warning pill)
      if (isWarn) {
        ctx.fillStyle = "#B45309";
        ctx.beginPath();
        ctx.roundRect(W - 242, y + 21, 180, 50, 12);
        ctx.fill();
        ctx.strokeStyle = "#FCD34D";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 21px 'Inter', 'Arial Black', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(item.warn!, W - 152, y + 48);
      } else if (isPaid) {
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
      /** Optional sender label above the bubble (group chats, e.g. "Bebeng"). */
      senderLabel?: string;
      /** Optional header status line (default "● Active now"). */
      statusText?: string;
      /** Optional reply placeholder (default "Mag-reply kay Mama..."). */
      replyHint?: string;
      /** Optional timestamp pill text. */
      timeLabel?: string;
      /** Optional avatar color. */
      avatarColor?: string;
    }
  | {
      /** Bright green e-wallet home (looks like a mobile game at a glance). */
      mode: "wallet";
      timeSec: number;
      balance?: string;
    }
  | {
      /** E-wallet Auto-Pay settings with a "Remove Auto-Pay" button. */
      mode: "autopay";
      /** Finger tap progress 0..1 (0.5 = press), >= 1 shows removed confirmation. */
      tap: number;
    }
  | {
      /** Bright red payment-declined alert. */
      mode: "declined";
      timeSec: number;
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
        : state.mode === "chat"
        ? `chat|${state.contactName}|${state.senderLabel ?? ""}|${state.visibleMessage}|${state.showTypingDots ? Math.round(state.timeSec * 12) : 0}|${Math.round((state.whipOut ?? 0) * 30)}|${state.highlightMessage ? 1 : 0}`
        : state.mode === "wallet"
        ? `wallet|${Math.round(state.timeSec * 15)}|${state.balance ?? ""}`
        : state.mode === "autopay"
        ? `autopay|${state.tap >= 1 ? "removed" : Math.round(state.tap * 40)}`
        : `declined|${Math.round(state.timeSec * 15)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    if (state.mode === "buffering") {
      this.drawBuffering(state.spinPhase, state.statusText ?? "Walang Internet Connection");
    } else if (state.mode === "chat") {
      this.drawChat(state);
    } else if (state.mode === "wallet") {
      this.drawWallet(state.timeSec, state.balance ?? "₱1,240.00");
    } else if (state.mode === "autopay") {
      this.drawAutoPay(state.tap);
    } else {
      this.drawDeclined(state.timeSec);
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
    ctx.fillStyle = state.avatarColor ?? "#A78BFA";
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
    ctx.fillText(state.statusText ?? "● Active now", 130, 112);

    // Timestamp pill
    ctx.fillStyle = "#64748B";
    ctx.font = "700 20px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.timeLabel ?? "Ngayon · 8:16 PM", W / 2, 196);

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
    if (state.senderLabel && lines.length > 0) {
      ctx.fillStyle = "#FBBF24";
      ctx.font = "800 26px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(state.senderLabel, 40, nextY);
      nextY += 38;
      ctx.font = `800 ${fontSize}px 'Inter', 'Arial', sans-serif`;
    }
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
    ctx.fillText(state.replyHint ?? "Mag-reply kay Mama...", 52, H - 56);
  }

  private statusBar(dark: boolean) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    ctx.fillStyle = dark ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.0)";
    ctx.fillRect(0, 0, W, 56);
    ctx.fillStyle = dark ? "#FFFFFF" : "#111827";
    ctx.font = "800 24px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("8:21 PM", 26, 30);
    ctx.textAlign = "right";
    ctx.fillText("5G  ▮▮▮  84%", W - 26, 30);
  }

  private drawWallet(t: number, balance: string) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0FA958");
    bg.addColorStop(0.5, "#22C55E");
    bg.addColorStop(1, "#0E7A43");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    this.statusBar(true);

    // App title + coin
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 46px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("GCash", 32, 112);
    const bob = Math.sin(t * 5.0) * 6;
    ctx.fillStyle = "#FDE047";
    ctx.strokeStyle = "#A16207";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(W - 70, 110 + bob, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#A16207";
    ctx.font = "900 32px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("₱", W - 70, 112 + bob);

    // Balance card
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.beginPath();
    ctx.roundRect(28, 168, W - 56, 200, 26);
    ctx.fill();
    ctx.fillStyle = "#15803D";
    ctx.font = "700 24px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Kita ngayong araw", 56, 212);
    ctx.fillStyle = "#052E16";
    ctx.font = "900 64px 'Inter', 'Arial Black', sans-serif";
    ctx.fillText(balance, 56, 278);
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.roundRect(56, 314, 300, 40, 20);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 22px 'Inter', sans-serif";
    ctx.fillText("→ Padala kay Mama ✓", 72, 335);

    // Game-like colorful tile grid
    const tiles = [
      ["#F59E0B", "Bills"],
      ["#3B82F6", "Send"],
      ["#EC4899", "Load"],
      ["#8B5CF6", "Auto-Pay"],
      ["#EF4444", "Hulog"],
      ["#14B8A6", "Save"],
      ["#F97316", "Rewards"],
      ["#6366F1", "More"],
    ];
    tiles.forEach(([col, label], i) => {
      const cx = 78 + (i % 4) * 119;
      const cy = 470 + Math.floor(i / 4) * 150;
      const pulse = 1 + Math.max(0, Math.sin(t * 4.0 - i * 0.7)) * 0.08;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(-44, -44, 88, 88, 24);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 20px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, cx, cy + 66);
    });

    // Bottom banner
    ctx.fillStyle = "#FDE047";
    ctx.beginPath();
    ctx.roundRect(28, H - 170, W - 56, 110, 24);
    ctx.fill();
    ctx.fillStyle = "#713F12";
    ctx.font = "900 30px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("+₱1,240 ✦ LEVEL UP!", W / 2, H - 132);
    ctx.font = "700 20px 'Inter', sans-serif";
    ctx.fillText("12 biyahe ngayong araw", W / 2, H - 94);
  }

  private drawAutoPay(tap: number) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#16A34A";
    ctx.fillRect(0, 0, W, 170);
    this.statusBar(true);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 44px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Auto-Pay", 32, 118);

    const removed = tap >= 1;
    // Linked biller card
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(24, 200, W - 48, 330, 24);
    ctx.fill();
    ctx.strokeStyle = removed ? "#CBD5E1" : "#86EFAC";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#EC4899";
    ctx.beginPath();
    ctx.arc(84, 262, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 30px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("♪", 84, 264);
    ctx.textAlign = "left";
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 30px 'Inter', sans-serif";
    ctx.fillText("Lights & Sounds", 132, 250);
    ctx.fillStyle = "#64748B";
    ctx.font = "700 21px 'Inter', sans-serif";
    ctx.fillText("Debut ni Princess · Booking", 132, 284);
    ctx.fillStyle = "#0F172A";
    ctx.font = "800 26px 'Inter', sans-serif";
    ctx.fillText("Hulog: ₱8,500.00", 52, 352);
    ctx.fillStyle = "#64748B";
    ctx.font = "700 22px 'Inter', sans-serif";
    ctx.fillText("Bayad gamit ang account ni: JOMAR", 52, 392);
    ctx.fillStyle = removed ? "#94A3B8" : "#16A34A";
    ctx.font = "900 24px 'Inter', sans-serif";
    ctx.fillText(removed ? "● NAKA-OFF" : "● ACTIVE · Next: Bukas", 52, 440);

    // Big red Remove button with press state
    const press = Math.max(0, 1 - Math.abs(tap - 0.5) * 4);
    const by = 600;
    ctx.save();
    ctx.translate(W / 2, by + 50);
    ctx.scale(1 - press * 0.06, 1 - press * 0.06);
    ctx.fillStyle = removed ? "#94A3B8" : press > 0.2 ? "#B91C1C" : "#DC2626";
    ctx.beginPath();
    ctx.roundRect(-(W - 96) / 2, -50, W - 96, 100, 50);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 36px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(removed ? "Auto-Pay Removed ✓" : "Remove Auto-Pay", 0, 2);
    ctx.restore();

    // Finger tap ripple
    if (tap > 0.25 && tap < 1) {
      const rr = 30 + (tap - 0.25) * 140;
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.9 - (tap - 0.25) * 1.2)})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(W / 2 + 40, by + 50, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (tap > 0 && tap < 1) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.beginPath();
      ctx.arc(W / 2 + 40, by + 50 + (1 - Math.min(1, tap * 2)) * 120, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    if (removed) {
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.roundRect(40, H - 190, W - 80, 96, 22);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 24px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Hindi na sisingilin ang account mo.", W / 2, H - 142);
    }
  }

  private drawDeclined(t: number) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.fillStyle = "#FFF1F2";
    ctx.fillRect(0, 0, W, H);
    this.statusBar(false);
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 34px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Lights & Sounds Booking", W / 2, 130);
    ctx.fillStyle = "#64748B";
    ctx.font = "700 22px 'Inter', sans-serif";
    ctx.fillText("Debut ni Princess · Sabado 7 PM", W / 2, 172);

    const pulse = 1 + Math.max(0, Math.sin(t * 9)) * 0.07;
    ctx.save();
    ctx.translate(W / 2, 360);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-46, -46);
    ctx.lineTo(46, 46);
    ctx.moveTo(46, -46);
    ctx.lineTo(-46, 46);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#B91C1C";
    ctx.font = "900 50px 'Inter', 'Arial Black', sans-serif";
    ctx.fillText("PAYMENT", W / 2, 560);
    ctx.fillText("DECLINED", W / 2, 618);
    ctx.fillStyle = "#7F1D1D";
    ctx.font = "700 24px 'Inter', sans-serif";
    ctx.fillText("Tinanggal na ang Auto-Pay", W / 2, 690);
    ctx.fillText("ng naka-link na account.", W / 2, 724);

    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.roundRect(48, H - 170, W - 96, 92, 46);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 30px 'Inter', sans-serif";
    ctx.fillText("Subukan Ulit", W / 2, H - 124);
  }

  dispose() {
    this.texture.dispose();
  }
}
