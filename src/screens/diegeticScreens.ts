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

/** Framed pasiyam memorial portrait: "In Loving Memory — <name> • <years>" with a soft cartoon portrait. */
export function createMemorialFrameTexture(name = "Lola Ising Reyes", years = "1941 – 2026"): THREE.CanvasTexture {
  const W = 768;
  const H = 560;
  const [c, ctx] = makeCanvas(W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#F8F1E2");
  bg.addColorStop(1, "#E9DCC1");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#1E1A17";
  ctx.lineWidth = 16;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.strokeStyle = "#B88930";
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  // Portrait oval (left) — simple white-oval cartoon Lola with grey bun, matching the cast style
  const px = 210;
  const py = 285;
  ctx.fillStyle = "#D9CDB4";
  ctx.beginPath();
  ctx.ellipse(px, py, 128, 168, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7A5A2A";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "#5A3E8C";
  ctx.beginPath();
  ctx.ellipse(px, py + 132, 84, 58, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#141418";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(px, py - 8, 72, 64, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#B9BEC8";
  ctx.beginPath();
  ctx.ellipse(px, py - 64, 74, 28, 0, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px, py - 92, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141418";
  for (const ex of [-24, 24]) {
    ctx.beginPath();
    ctx.arc(px + ex, py - 10, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(px, py + 12, 20, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Black mourning ribbon on the top-left corner
  ctx.fillStyle = "#141418";
  ctx.beginPath();
  ctx.moveTo(40, 40);
  ctx.lineTo(150, 40);
  ctx.lineTo(40, 150);
  ctx.closePath();
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#5A4630";
  ctx.font = "italic 700 34px Georgia, 'Times New Roman', serif";
  ctx.fillText("In Loving Memory", 530, 160);
  ctx.fillStyle = "#1F2638";
  ctx.font = "900 50px Georgia, 'Times New Roman', serif";
  ctx.fillText("Lola Ising", 530, 248);
  ctx.font = "900 50px Georgia, 'Times New Roman', serif";
  ctx.fillText(name.replace(/^Lola Ising\s*/, "") || "Reyes", 530, 306);
  ctx.fillStyle = "#8C2626";
  ctx.font = "800 36px 'Inter', sans-serif";
  ctx.fillText(years, 530, 384);
  ctx.strokeStyle = "#B88930";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(400, 430);
  ctx.lineTo(660, 430);
  ctx.stroke();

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
      /** Optional portal chrome (title / right badge / patient sub-header / total row). */
      title?: string;
      headerRight?: string;
      subHeader?: string;
      total?: string;
      /** Rows-only gaussian blur in canvas px (foreshadow: portal visible but unreadable). */
      blurPx?: number;
      /** Rack-focus: whole-screen blur in px (0 = sharp). */
      screenBlurPx?: number;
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
        : `bills|${state.paidCount}|${state.highlightRow}|${state.bills?.length ?? 5}|${state.title ?? ""}|${state.total ?? ""}|${Math.round(state.blurPx ?? 0)}|${Math.round((state.screenBlurPx ?? 0) * 2)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    if (state.mode === "dashboard") {
      this.drawDashboard(state.timeSec);
    } else {
      this.drawBills(state.paidCount, state.highlightRow, state.bills ?? DEFAULT_TAGALOG_BILLS, state);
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
    opts: Partial<Extract<ComputerScreenState, { mode: "bills" }>> = {}
  ) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    if (opts.title) {
      this.drawPortal(paidCount, highlightRow, bills, opts);
      return;
    }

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

  /** Hospital billing portal: header, patient/payor line, rows with PAID pills, total. */
  private drawPortal(
    paidCount: number,
    highlightRow: number,
    bills: BillItem[],
    opts: Partial<Extract<ComputerScreenState, { mode: "bills" }>>
  ) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.save();
    ctx.filter = (opts.screenBlurPx ?? 0) > 0.2 ? `blur(${(opts.screenBlurPx ?? 0).toFixed(1)}px)` : "none";

    ctx.fillStyle = "#F3F6FA";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#0E7C66";
    ctx.fillRect(0, 0, W, 86);
    // hospital cross badge
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(30, 28, 30, 10);
    ctx.fillRect(40, 18, 10, 30);
    ctx.font = "900 34px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(opts.title ?? "Hospital Billing Portal", 78, 44);
    if (opts.headerRight) {
      ctx.textAlign = "right";
      ctx.font = "800 20px 'Inter', sans-serif";
      ctx.fillStyle = "#C9F2E6";
      ctx.fillText(opts.headerRight, W - 30, 44);
    }
    if (opts.subHeader) {
      ctx.fillStyle = "#DCEFEA";
      ctx.fillRect(0, 86, W, 56);
      ctx.fillStyle = "#0B3D33";
      ctx.font = "800 25px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(opts.subHeader, 30, 115);
    }

    // Rows (optionally blurred into colourful unreadable tiles for the Act 3 foreshadow)
    const rowsBlur = opts.blurPx ?? 0;
    ctx.save();
    if (rowsBlur > 0.2) ctx.filter = `blur(${rowsBlur.toFixed(1)}px)`;
    const tileCols = ["#F59E0B", "#3B82F6", "#EC4899", "#10B981"];
    const rowH = 86;
    const startY = 158;
    bills.forEach((item, idx) => {
      const y = startY + idx * (rowH + 10);
      const isHi = idx === highlightRow;
      const isPaid = item.paid && idx < paidCount;
      ctx.fillStyle = isHi ? "#E7FBF3" : "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(26, y, W - 52, rowH, 12);
      ctx.fill();
      ctx.strokeStyle = isHi ? "#16A34A" : "#D5DEE8";
      ctx.lineWidth = isHi ? 5 : 2;
      ctx.stroke();
      // coloured category tile at row start (what reads as "game tiles" when blurred)
      ctx.fillStyle = tileCols[idx % tileCols.length];
      ctx.beginPath();
      ctx.roundRect(42, y + 14, 58, 58, 12);
      ctx.fill();
      ctx.textAlign = "left";
      ctx.fillStyle = "#0F172A";
      ctx.font = "800 29px 'Inter', sans-serif";
      ctx.fillText(item.label, 118, y + 32);
      ctx.fillStyle = "#64748B";
      ctx.font = "600 20px 'Inter', sans-serif";
      ctx.fillText(item.sublabel, 118, y + 62);
      ctx.textAlign = "right";
      ctx.fillStyle = "#0F172A";
      ctx.font = "900 30px 'Inter', sans-serif";
      ctx.fillText(item.amount, W - 218, y + 44);
      if (isPaid) {
        ctx.fillStyle = "#16A34A";
        ctx.beginPath();
        ctx.roundRect(W - 196, y + 18, 152, 50, 12);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 26px 'Inter', 'Arial Black', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✓ PAID", W - 120, y + 44);
      } else {
        ctx.fillStyle = "#CBD5E1";
        ctx.beginPath();
        ctx.roundRect(W - 196, y + 18, 152, 50, 12);
        ctx.fill();
      }
    });
    if (opts.total) {
      const y = startY + bills.length * (rowH + 10) + 4;
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.roundRect(26, y, W - 52, 62, 12);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 30px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("TOTAL", 50, y + 32);
      ctx.textAlign = "right";
      ctx.fillStyle = "#4ADE80";
      ctx.font = "900 34px 'Inter', sans-serif";
      ctx.fillText(opts.total, W - 50, y + 32);
    }
    ctx.restore();
    ctx.restore();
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
    }
  | {
      /** Family group chat: title + one incoming message + floating laugh reacts. */
      mode: "group_chat";
      title: string;
      sender: string;
      message: string;
      /** 0..1 reveal of the laughing reacts. */
      reacts: number;
    }
  | {
      /** Lock screen with a red notification badge count. */
      mode: "lock_badge";
      count: number;
      timeText?: string;
    }
  | {
      /** Smart gate admin app; revoke 0..1 animates the toggle + red REVOKE confirmation. */
      mode: "gate_app";
      revoke: number;
      /** Highlight the REVOKE button (thumb-free tap pulse). */
      tapPulse?: number;
    }
  | {
      /** Big red lock "ACCESS REVOKED" error screen. */
      mode: "access_revoked";
      timeSec: number;
    }
  | {
      /** Incoming SMS buzz banner over a dark lock screen. */
      mode: "incoming";
      contactName: string;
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
        ? `chat|${state.contactName}|${state.visibleMessage.length}|${state.showTypingDots ? Math.round(state.timeSec * 12) : 0}|${Math.round((state.whipOut ?? 0) * 30)}|${state.highlightMessage ? 1 : 0}`
        : state.mode === "group_chat"
        ? `gc|${state.title}|${Math.round(state.reacts * 20)}`
        : state.mode === "lock_badge"
        ? `lock|${state.count}`
        : state.mode === "gate_app"
        ? `gate|${Math.round(state.revoke * 30)}|${Math.round((state.tapPulse ?? 0) * 20)}`
        : state.mode === "access_revoked"
        ? `rev|${Math.round(state.timeSec * 8)}`
        : `inc|${state.contactName}|${Math.round(state.timeSec * 15)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    if (state.mode === "buffering") {
      this.drawBuffering(state.spinPhase, state.statusText ?? "Walang Internet Connection");
    } else if (state.mode === "chat") {
      this.drawChat(state);
    } else if (state.mode === "group_chat") {
      this.drawGroupChat(state);
    } else if (state.mode === "lock_badge") {
      this.drawLockBadge(state.count, state.timeText ?? "7:42 AM");
    } else if (state.mode === "gate_app") {
      this.drawGateApp(state.revoke, state.tapPulse ?? 0);
    } else if (state.mode === "access_revoked") {
      this.drawAccessRevoked(state.timeSec);
    } else {
      this.drawIncoming(state.contactName, state.timeSec);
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
    ctx.fillText(`Mag-reply kay ${state.contactName}...`, 52, H - 56);
  }

  private statusBar(timeText: string, dark = true) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    ctx.fillStyle = dark ? "#E2E8F0" : "#0F172A";
    ctx.font = "800 24px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(timeText, 28, 34);
    ctx.textAlign = "right";
    ctx.fillText("▮▮▮ 78%", W - 28, 34);
  }

  private drawGroupChat(state: Extract<PhoneScreenState, { mode: "group_chat" }>) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(0, 0, W, 170);
    this.statusBar("7:41 AM");
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.font = "900 30px 'Inter', sans-serif";
    ctx.fillText(state.title, 28, 100);
    ctx.fillStyle = "#BFDBFE";
    ctx.font = "700 20px 'Inter', sans-serif";
    ctx.fillText("23 members", 28, 140);

    // older bubble
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.roundRect(28, 210, 330, 70, 22);
    ctx.fill();
    ctx.fillStyle = "#475569";
    ctx.font = "600 22px 'Inter', sans-serif";
    ctx.fillText("Tito Boy: Pasiyam mamaya 6PM", 46, 246);

    // sender + main message
    ctx.fillStyle = "#64748B";
    ctx.font = "800 22px 'Inter', sans-serif";
    ctx.fillText(state.sender, 32, 322);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(28, 340, W - 70, 150, 26);
    ctx.fill();
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 40px 'Inter', sans-serif";
    ctx.textBaseline = "top";
    const words = state.message.split(" ");
    let line = "";
    let ly = 368;
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (ctx.measureText(next).width > W - 120 && line) {
        ctx.fillText(line, 52, ly);
        line = w;
        ly += 50;
      } else line = next;
    }
    ctx.fillText(line, 52, ly);
    ctx.textBaseline = "middle";

    // laughing react bubbles pop in one by one
    const n = Math.floor(state.reacts * 3.999);
    for (let i = 0; i < n; i++) {
      const rx = 70 + i * 92;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(rx, 520, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#CBD5E1";
      ctx.stroke();
      ctx.font = "44px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("😂", rx, 522);
    }
    if (n > 0) {
      ctx.fillStyle = "#64748B";
      ctx.font = "800 22px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`${n} HaHa`, 70 + n * 92 - 20, 522);
    }
  }

  private drawLockBadge(count: number, timeText: string) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1E293B");
    bg.addColorStop(1, "#0F172A");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 96px 'Inter', sans-serif";
    ctx.fillText(timeText.replace(/ (AM|PM)$/, ""), W / 2, 210);
    ctx.font = "700 26px 'Inter', sans-serif";
    ctx.fillStyle = "#94A3B8";
    ctx.fillText("Sabado, Disyembre 12", W / 2, 290);
    // Messenger-ish app icon with huge red badge
    ctx.fillStyle = "#2563EB";
    ctx.beginPath();
    ctx.roundRect(W / 2 - 90, 430, 180, 180, 44);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(W / 2, 515, 58, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.arc(W / 2 + 92, 438, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 62px 'Inter', sans-serif";
    ctx.fillText(String(count), W / 2 + 92, 442);
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "800 28px 'Inter', sans-serif";
    ctx.fillText(`${count} bagong mensahe`, W / 2, 700);
  }

  private drawGateApp(revoke: number, tapPulse: number) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.fillStyle = "#0B1220";
    ctx.fillRect(0, 0, W, H);
    this.statusBar("9:47 PM");
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "left";
    ctx.font = "900 40px 'Inter', sans-serif";
    ctx.fillText("SmartGate Home", 30, 112);
    ctx.fillStyle = "#38BDF8";
    ctx.font = "700 22px 'Inter', sans-serif";
    ctx.fillText("Admin: Carlo Reyes", 30, 156);

    const rows = [
      { label: "Carlo (Admin)", on: true },
      { label: "Boy's Fortuner", on: revoke < 0.5 },
      { label: "Paolo's Car", on: true },
      { label: "Guest Remote", on: true },
    ];
    rows.forEach((r, i) => {
      const y = 210 + i * 118;
      const hot = i === 1;
      ctx.fillStyle = hot ? (revoke >= 0.5 ? "#3B1218" : "#13233D") : "#111A2E";
      ctx.beginPath();
      ctx.roundRect(24, y, W - 48, 100, 18);
      ctx.fill();
      if (hot) {
        ctx.strokeStyle = revoke >= 0.5 ? "#EF4444" : "#38BDF8";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.fillStyle = "#F1F5F9";
      ctx.font = "800 28px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(r.label, 50, y + 50);
      // toggle
      const tx = W - 130;
      const ty = y + 30;
      const knob = hot ? 1 - Math.min(1, revoke * 2) : r.on ? 1 : 0;
      ctx.fillStyle = r.on && !(hot && revoke >= 0.5) ? "#22C55E" : "#EF4444";
      ctx.beginPath();
      ctx.roundRect(tx, ty, 90, 42, 21);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(tx + 21 + knob * 48, ty + 21, 17, 0, Math.PI * 2);
      ctx.fill();
    });

    // REVOKE button
    const by = 700;
    const pulse = 1 + Math.sin(tapPulse * Math.PI) * 0.08;
    ctx.save();
    ctx.translate(W / 2, by + 50);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = revoke >= 0.5 ? "#B91C1C" : "#DC2626";
    ctx.beginPath();
    ctx.roundRect(-190, -50, 380, 100, 26);
    ctx.fill();
    ctx.strokeStyle = "#FCA5A5";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 46px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(revoke >= 0.5 ? "✓ REVOKED" : "REVOKE", 0, 2);
    ctx.restore();
  }

  private drawAccessRevoked(t: number) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const flash = 0.5 + 0.5 * Math.sin(t * 9);
    ctx.fillStyle = "#1A0508";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = `rgba(220, 38, 38, ${0.18 + flash * 0.16})`;
    ctx.fillRect(0, 0, W, H);
    this.statusBar("9:48 PM");
    // lock icon
    const cx = W / 2;
    ctx.strokeStyle = "#FCA5A5";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(cx, 300, 70, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#EF4444";
    ctx.beginPath();
    ctx.roundRect(cx - 110, 290, 220, 170, 26);
    ctx.fill();
    ctx.fillStyle = "#1A0508";
    ctx.beginPath();
    ctx.arc(cx, 360, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 8, 360, 16, 46);
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.font = "900 54px 'Inter', 'Arial Black', sans-serif";
    ctx.fillText("ACCESS", cx, 560);
    ctx.fillText("REVOKED", cx, 622);
    ctx.fillStyle = "#FECACA";
    ctx.font = "800 26px 'Inter', sans-serif";
    ctx.fillText("Vehicle: Boy's Fortuner", cx, 700);
    ctx.fillText("ABC 1234", cx, 740);
    ctx.fillStyle = "#94A3B8";
    ctx.font = "700 21px 'Inter', sans-serif";
    ctx.fillText("Contact admin: Carlo Reyes", cx, 820);
  }

  private drawIncoming(contactName: string, t: number) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0D172A");
    bg.addColorStop(1, "#060B16");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#E2E8F0";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 96px 'Inter', sans-serif";
    ctx.fillText("10:02", W / 2, 200);
    // buzzing banner
    const jig = Math.sin(t * 60) * 5;
    ctx.save();
    ctx.translate(jig, 0);
    ctx.fillStyle = "#1E3A6E";
    ctx.beginPath();
    ctx.roundRect(28, 330, W - 56, 150, 28);
    ctx.fill();
    ctx.strokeStyle = "#60A5FA";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#A78BFA";
    ctx.beginPath();
    ctx.arc(100, 405, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 40px 'Inter', sans-serif";
    ctx.fillText(contactName.slice(0, 1), 100, 408);
    ctx.textAlign = "left";
    ctx.font = "900 38px 'Inter', sans-serif";
    ctx.fillText(contactName, 164, 384);
    ctx.fillStyle = "#93C5FD";
    ctx.font = "700 24px 'Inter', sans-serif";
    ctx.fillText("1 bagong mensahe · ngayon", 164, 430);
    ctx.restore();
  }

  dispose() {
    this.texture.dispose();
  }
}
