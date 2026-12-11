// Crisp high-DPI 2D facial expressions, mustaches/facial hair, and lip-sync phonemes.
// Follows the viral clean look: NO blush circles, NO eye catchlights on standard eyes, bold readable lines.
import { ExpressionName, FacialHairKind, Phoneme, RIG_METRICS as M } from "./types";

const INK = M.OUTLINE_COLOR;
const MOUTH_DARK = "#521E28";
const TONGUE_PINK = "#E56D78";
const WHITE = "#FFFFFF";
const STAR_GOLD = "#FFE670";

function drawTaperedBrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w1: number,
  w2: number
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * w1 * 0.5, y1 + ny * w1 * 0.5);
  ctx.lineTo(x2 + nx * w2 * 0.5, y2 + ny * w2 * 0.5);
  ctx.lineTo(x2 - nx * w2 * 0.5, y2 - ny * w2 * 0.5);
  ctx.lineTo(x1 - nx * w1 * 0.5, y1 - ny * w1 * 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x1, y1, w1 * 0.5, 0, Math.PI * 2);
  ctx.arc(x2, y2, w2 * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerR: number, innerR: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawFacialHair(
  ctx: CanvasRenderingContext2D,
  kind: FacialHairKind,
  mx: number,
  my: number,
  color: string,
  u: number
) {
  if (kind === "none") return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2 * u;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (kind === "mustache_bushy") {
    // Classic rounded walrus/sheriff mustache sitting cleanly over the upper lip
    ctx.beginPath();
    ctx.moveTo(mx - 22 * u, my + 3 * u);
    ctx.bezierCurveTo(mx - 24 * u, my - 12 * u, mx - 6 * u, my - 15 * u, mx, my - 9 * u);
    ctx.bezierCurveTo(mx + 6 * u, my - 15 * u, mx + 24 * u, my - 12 * u, mx + 22 * u, my + 3 * u);
    ctx.quadraticCurveTo(mx + 10 * u, my - 2 * u, mx, my + 1 * u);
    ctx.quadraticCurveTo(mx - 10 * u, my - 2 * u, mx - 22 * u, my + 3 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle vertical hair tick details inside mustache
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.6 * u;
    for (const dx of [-12, -5, 5, 12]) {
      ctx.beginPath();
      ctx.moveTo(mx + dx * u, my - 9 * u);
      ctx.lineTo(mx + dx * 1.08 * u, my - 2 * u);
      ctx.stroke();
    }
  } else if (kind === "mustache_handlebar") {
    ctx.beginPath();
    ctx.moveTo(mx, my - 7 * u);
    ctx.bezierCurveTo(mx + 12 * u, my - 13 * u, mx + 26 * u, my - 2 * u, mx + 30 * u, my - 9 * u);
    ctx.bezierCurveTo(mx + 33 * u, my - 1 * u, mx + 18 * u, my + 6 * u, mx, my - 1 * u);
    ctx.bezierCurveTo(mx - 18 * u, my + 6 * u, mx - 33 * u, my - 1 * u, mx - 30 * u, my - 9 * u);
    ctx.bezierCurveTo(mx - 26 * u, my - 2 * u, mx - 12 * u, my - 13 * u, mx, my - 7 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === "mustache_chevron") {
    ctx.beginPath();
    ctx.moveTo(mx - 19 * u, my + 1 * u);
    ctx.lineTo(mx - 14 * u, my - 9 * u);
    ctx.quadraticCurveTo(mx, my - 12 * u, mx + 14 * u, my - 9 * u);
    ctx.lineTo(mx + 19 * u, my + 1 * u);
    ctx.quadraticCurveTo(mx, my - 4 * u, mx - 19 * u, my + 1 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === "beard_full") {
    ctx.beginPath();
    ctx.arc(mx, my - 8 * u, 42 * u, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.quadraticCurveTo(mx, my + 16 * u, mx + 40 * u, my - 1 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawOpenDMouth(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  rx: number,
  ry: number,
  u: number,
  withTongue: boolean
) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = MOUTH_DARK;
  ctx.fill();

  // Clip interior for crisp white teeth bar + tongue
  ctx.save();
  ctx.clip();
  ctx.fillStyle = WHITE;
  ctx.fillRect(mx - rx - 2, my - 1, rx * 2 + 4, 4.4 * u);
  if (withTongue) {
    ctx.fillStyle = TONGUE_PINK;
    ctx.beginPath();
    ctx.ellipse(mx + 2 * u, my + ry * 0.72, rx * 0.48, ry * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4 * u;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

export function drawFace2D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: {
    expression: ExpressionName;
    phoneme: Phoneme;
    facing: -1 | 0 | 1;
    lookX: number;
    lookY: number;
    blink: boolean;
    browBounce: number;
    hasBrimHat: boolean;
    facialHair: FacialHairKind;
    facialHairColor: string;
    thickBrows?: boolean;
  }
) {
  const u = M.HEAD_W / 100; // 2.46 design px per % of head width
  const shiftX = opts.facing * 9.5 * u;
  const fx = cx + shiftX;
  const ey = cy - 1.5 * u;
  const isWideShock = opts.expression === "surprised_wide" || opts.expression === "wide_shock";
  const eyeSpacing = isWideShock ? 13.8 * u : 14.5 * u;
  const browBaseY = ey - (opts.hasBrimHat ? 12.6 : 16.5) * u - opts.browBounce * 4.0 * u;
  const lw = 3.9 * u;
  const browMul = opts.thickBrows ? 1.58 : 1.0;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // ---------------- EYES & BROWS ----------------
  for (const side of [-1, 1] as const) {
    const ex = fx + side * eyeSpacing;
    const lx = ex + opts.lookX * 3.2 * u;
    const ly = ey + opts.lookY * 2.2 * u;

    if (opts.blink && opts.expression !== "wide_shock" && opts.expression !== "eyes_closed_relief") {
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(ex - 8.5 * u, ey);
      ctx.lineTo(ex + 8.5 * u, ey);
      ctx.stroke();
    } else {
      switch (opts.expression) {
        case "dot_blank":
        case "dot_frown":
        case "gossip_whisper": {
          // Signature Tagalog Pinoy Clip crisp round black dot eyes!
          const dotR = opts.expression === "dot_frown" ? 5.6 * u : 5.2 * u;
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(lx, ly, dotR, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "deadpan_half_lid":
        case "skeptical_smirk":
        case "smug_grin": {
          // Flat upper eyelid bar + dark half-disc underneath
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(lx, ly - 0.8 * u, 7.2 * u, 6.6 * u, 0, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(ex - 9.4 * u, ey - 1.2 * u);
          ctx.lineTo(ex + 9.4 * u, ey - 1.2 * u);
          ctx.stroke();
          break;
        }
        case "angry_furrow":
        case "yell_teeth_bared": {
          // Narrowed fierce lidded eye tilted inward
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(lx, ly + 0.5 * u, 6.8 * u, 6.0 * u, 0, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = lw * 1.1;
          ctx.beginPath();
          ctx.moveTo(ex - side * 9.5 * u, ey + 2.6 * u);
          ctx.lineTo(ex + side * 9.5 * u, ey - 2.8 * u);
          ctx.stroke();
          break;
        }
        case "happy_mustache_laugh":
        case "warm_smile":
        case "eyes_closed_relief": {
          // Expressive upward arc (^ ^) or peaceful closed serene arc
          ctx.strokeStyle = INK;
          ctx.lineWidth = lw * (opts.expression === "eyes_closed_relief" ? 0.96 : 1.1);
          ctx.beginPath();
          ctx.ellipse(ex, ey + 4 * u, 8.2 * u, 6.4 * u, 0, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
          break;
        }
        case "downcast_sad": {
          // Gentle downward-looking closed eyelids (Mama unable to meet eyes)
          ctx.strokeStyle = INK;
          ctx.lineWidth = lw * 0.95;
          ctx.beginPath();
          ctx.ellipse(ex, ey - 1 * u, 8.0 * u, 5.6 * u, 0, Math.PI * 0.14, Math.PI * 0.86);
          ctx.stroke();
          break;
        }
        case "mock_laugh": {
          // Tight mocking (> <) squinting eyes
          ctx.strokeStyle = INK;
          ctx.lineWidth = lw * 1.08;
          ctx.beginPath();
          ctx.moveTo(ex - side * 8.2 * u, ey - 5.2 * u);
          ctx.lineTo(ex + side * 6.8 * u, ey);
          ctx.lineTo(ex - side * 8.2 * u, ey + 5.2 * u);
          ctx.stroke();
          break;
        }
        case "starry_excited_grin": {
          // Big dark oval eye with bright 4-point golden star sparkle inside!
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(lx, ly, 8.6 * u, 10.2 * u, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = STAR_GOLD;
          drawFourPointStar(ctx, lx, ly - 0.5 * u, 7.6 * u, 2.5 * u);
          ctx.fillStyle = WHITE;
          drawFourPointStar(ctx, lx, ly - 0.5 * u, 4.4 * u, 1.5 * u);
          break;
        }
        case "worried_grimace": {
          // Compact tense oval dots slightly squinted
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(lx, ly, 4.8 * u, 6.4 * u, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "surprised_wide":
        case "wide_shock": {
          // Big wide white sclera circles with bold outline and pinpoint shock pupils
          const eyeR = opts.expression === "wide_shock" ? 13.0 * u : 11.2 * u;
          const pupilR = opts.expression === "wide_shock" ? 2.8 * u : 3.6 * u;
          ctx.fillStyle = WHITE;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.4 * u;
          ctx.beginPath();
          ctx.arc(ex, ey, eyeR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(lx, ly, pupilR, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
      }
    }

    // Eyebrows (tapered thick-to-thin strokes; skip on pure deadpan dot_blank unless thickBrows)
    if (opts.expression === "dot_blank" && !opts.thickBrows) {
      continue;
    }

    let innerOff = 0;
    let outerOff = -1;
    if (opts.expression === "deadpan_half_lid" || opts.expression === "dot_blank") {
      innerOff = side === 1 ? -1.5 : 0.5;
      outerOff = side === 1 ? -1.5 : 0.2;
    } else if (opts.expression === "dot_frown") {
      innerOff = 4.6;
      outerOff = -2.2;
    } else if (opts.expression === "skeptical_smirk" || opts.expression === "smug_grin") {
      innerOff = side === 1 ? -4.8 : 1.2;
      outerOff = side === 1 ? -3.0 : -0.5;
    } else if (opts.expression === "gossip_whisper") {
      innerOff = -3.8;
      outerOff = -1.2;
    } else if (opts.expression === "angry_furrow" || opts.expression === "yell_teeth_bared") {
      innerOff = opts.expression === "yell_teeth_bared" ? 7.8 : 6.2;
      outerOff = -4.2;
    } else if (
      opts.expression === "happy_mustache_laugh" ||
      opts.expression === "warm_smile" ||
      opts.expression === "eyes_closed_relief" ||
      opts.expression === "mock_laugh"
    ) {
      innerOff = -3.2;
      outerOff = -1.6;
    } else if (opts.expression === "starry_excited_grin") {
      innerOff = -5.5;
      outerOff = -3.0;
    } else if (opts.expression === "worried_grimace" || opts.expression === "downcast_sad") {
      innerOff = -4.4;
      outerOff = 3.8;
    } else if (opts.expression === "surprised_wide" || opts.expression === "wide_shock") {
      innerOff = -8.2;
      outerOff = -6.2;
    }

    drawTaperedBrow(
      ctx,
      ex - side * 8.8 * u,
      browBaseY + innerOff * u,
      ex + side * 8.8 * u,
      browBaseY + outerOff * u,
      4.9 * u * browMul,
      2.6 * u * browMul
    );
  }

  // ---------------- MOUTH & PHONEMES ----------------
  const mx = cx + shiftX * 1.1;
  const my = cy + 20.5 * u;
  const mw = 4.0 * u;

  // Draw mouth first, then mustache over upper lip so laughing/speaking mouths pop out naturally under it!
  if (opts.phoneme !== "rest" && opts.expression !== "yell_teeth_bared") {
    if (opts.phoneme === "A") {
      drawOpenDMouth(ctx, mx, my - 2 * u, 13.5 * u, 10.5 * u, u, true);
    } else if (opts.phoneme === "E") {
      // Wide crisp teeth grin rectangle
      ctx.fillStyle = WHITE;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.3 * u;
      ctx.beginPath();
      ctx.roundRect(mx - 14 * u, my - 4.8 * u, 28 * u, 9.6 * u, 4 * u);
      ctx.fill();
      ctx.stroke();
    } else if (opts.phoneme === "O") {
      ctx.fillStyle = MOUTH_DARK;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5 * u;
      ctx.beginPath();
      ctx.ellipse(mx, my + 1.5 * u, 8.2 * u, 10.2 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (opts.phoneme === "M") {
      ctx.strokeStyle = INK;
      ctx.lineWidth = mw;
      ctx.beginPath();
      ctx.moveTo(mx - 9.5 * u, my);
      ctx.quadraticCurveTo(mx, my + 1.2 * u, mx + 9.5 * u, my);
      ctx.stroke();
    }
  } else {
    switch (opts.expression) {
      case "dot_blank":
      case "deadpan_half_lid": {
        ctx.strokeStyle = INK;
        ctx.lineWidth = mw;
        ctx.beginPath();
        ctx.moveTo(mx - 7.5 * u, my + 0.5 * u);
        ctx.lineTo(mx + 7.5 * u, my - 0.6 * u);
        ctx.stroke();
        break;
      }
      case "dot_frown":
      case "downcast_sad": {
        ctx.strokeStyle = INK;
        ctx.lineWidth = mw * 0.95;
        ctx.beginPath();
        ctx.ellipse(mx, my + 5.8 * u, 8.5 * u, 4.2 * u, 0, Math.PI * 1.16, Math.PI * 1.84);
        ctx.stroke();
        break;
      }
      case "skeptical_smirk":
      case "smug_grin": {
        ctx.strokeStyle = INK;
        ctx.lineWidth = mw;
        ctx.beginPath();
        ctx.moveTo(mx - 9 * u, my + 1.5 * u);
        ctx.quadraticCurveTo(mx + 2 * u, my + 3.0 * u, mx + 11.5 * u, my - 4.2 * u);
        ctx.stroke();
        break;
      }
      case "gossip_whisper": {
        ctx.fillStyle = MOUTH_DARK;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2 * u;
        ctx.beginPath();
        ctx.ellipse(mx + (opts.facing >= 0 ? 4 : -4) * u, my + 1.2 * u, 5.8 * u, 6.6 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "angry_furrow": {
        ctx.strokeStyle = INK;
        ctx.lineWidth = mw;
        ctx.beginPath();
        ctx.ellipse(mx, my + 5.5 * u, 9.5 * u, 4.8 * u, 0, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        break;
      }
      case "yell_teeth_bared": {
        // Dramatic shouting mouth with wide bared upper + lower teeth (Tatay yelling!)
        ctx.fillStyle = MOUTH_DARK;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.6 * u;
        ctx.beginPath();
        ctx.roundRect(mx - 17.5 * u, my - 8.5 * u, 35 * u, 19.5 * u, 7 * u);
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = WHITE;
        ctx.fillRect(mx - 18 * u, my - 8.5 * u, 36 * u, 5.8 * u);
        ctx.fillRect(mx - 18 * u, my + 5.6 * u, 36 * u, 5.6 * u);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8 * u;
        for (const k of [-10, -3.5, 3.5, 10]) {
          ctx.beginPath();
          ctx.moveTo(mx + k * u, my - 8.5 * u);
          ctx.lineTo(mx + k * u, my - 2.6 * u);
          ctx.moveTo(mx + k * u, my + 5.6 * u);
          ctx.lineTo(mx + k * u, my + 11.2 * u);
          ctx.stroke();
        }
        ctx.restore();
        ctx.beginPath();
        ctx.roundRect(mx - 17.5 * u, my - 8.5 * u, 35 * u, 19.5 * u, 7 * u);
        ctx.stroke();
        break;
      }
      case "happy_mustache_laugh":
      case "mock_laugh": {
        drawOpenDMouth(ctx, mx, my - 0.5 * u, 16.5 * u, 12.2 * u, u, true);
        break;
      }
      case "starry_excited_grin": {
        drawOpenDMouth(ctx, mx, my - 2 * u, 17.5 * u, 12.5 * u, u, true);
        break;
      }
      case "warm_smile":
      case "eyes_closed_relief": {
        ctx.strokeStyle = INK;
        ctx.lineWidth = mw;
        ctx.beginPath();
        ctx.ellipse(mx, my - 3.5 * u, 10.5 * u, 6.2 * u, 0, Math.PI * 0.14, Math.PI * 0.86);
        ctx.stroke();
        break;
      }
      case "worried_grimace": {
        // Gritted wavy/boxy grimace teeth + sweat drop
        ctx.fillStyle = WHITE;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2 * u;
        ctx.beginPath();
        ctx.roundRect(mx - 14.5 * u, my - 4.8 * u, 29 * u, 9.6 * u, 4.5 * u);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1.9 * u;
        for (const k of [-7.5, 0, 7.5]) {
          ctx.beginPath();
          ctx.moveTo(mx + k * u, my - 4.6 * u);
          ctx.lineTo(mx + k * u, my + 4.6 * u);
          ctx.stroke();
        }
        // Subtle blue sweat drop at temple
        const sx = cx + (opts.facing <= 0 ? 35 : -35) * u;
        const sy = cy - 16 * u;
        ctx.fillStyle = "#9CD6FF";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 7.5 * u);
        ctx.quadraticCurveTo(sx + 5.5 * u, sy + 1 * u, sx, sy + 6.5 * u);
        ctx.quadraticCurveTo(sx - 5.5 * u, sy + 1 * u, sx, sy - 7.5 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "surprised_wide":
      case "wide_shock": {
        ctx.fillStyle = MOUTH_DARK;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.4 * u;
        ctx.beginPath();
        ctx.ellipse(
          mx,
          my + 2 * u,
          (opts.expression === "wide_shock" ? 7.2 : 8.5) * u,
          (opts.expression === "wide_shock" ? 9.6 : 11.0) * u,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
        break;
      }
    }
  }

  // Facial hair (happy_mustache_laugh guarantees a crisp expressive mustache even if none set!)
  const activeFacialHair: FacialHairKind =
    opts.facialHair !== "none"
      ? opts.facialHair
      : opts.expression === "happy_mustache_laugh"
      ? "mustache_bushy"
      : "none";
  if (activeFacialHair !== "none") {
    drawFacialHair(ctx, activeFacialHair, mx, my - 2.5 * u, opts.facialHairColor, u);
  }

  ctx.restore();
}
