// High-DPI 2D Outfit, Hair Dome, Hat, Eyewear & Held Prop vector library.
// Every silhouette carries a bold uniform #141418 outline matching the character head and torso.
import {
  CharacterAppearance,
  EyewearKind,
  HairKind,
  HatKind,
  HeldPropKind,
  LightShading2D,
  RIG_METRICS as M,
} from "./types";

const INK = M.OUTLINE_COLOR;
const OW = M.OUTLINE_W;

function shadeHex(hex: string, factor: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((n & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

/**
 * Draw detailed 2D outfit inside the ALREADY-CLIPPED pill torso rectangle
 * [tx - tw/2 .. tx + tw/2, ty .. ty + th].
 */
export function drawOutfitDetails(
  ctx: CanvasRenderingContext2D,
  app: CharacterAppearance,
  tx: number,
  ty: number,
  tw: number,
  th: number,
  facing: -1 | 0 | 1
) {
  const shift = facing * 10;
  const cx = tx + shift;
  const primary = app.outfitColor;
  const secondary = app.outfitSecondary ?? shadeHex(primary, 0.72);
  const accent = app.outfitAccent ?? "#E4B94A";
  const thinInk = OW * 0.42;

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  switch (app.outfit) {
    case "collared_shirt": {
      // Crisp shirt placket
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.moveTo(cx, ty + 28);
      ctx.lineTo(cx, ty + th - 64);
      ctx.stroke();

      // Left & right pointed shirt collar flaps directly under chin
      ctx.fillStyle = shadeHex(primary, 1.12);
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx, ty + 30);
        ctx.lineTo(cx + s * 36, ty + 14);
        ctx.lineTo(cx + s * 44, ty + 52);
        ctx.lineTo(cx + s * 10, ty + 58);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Buttons down placket
      ctx.fillStyle = "#F2EFE9";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(cx + 8, ty + 78 + i * 34, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Chest pocket
      const px = cx - 44 * (facing >= 0 ? 1 : -1);
      ctx.fillStyle = shadeHex(primary, 0.92);
      ctx.beginPath();
      ctx.roundRect(px - 17, ty + 78, 34, 34, 4);
      ctx.fill();
      ctx.stroke();

      // Belt & buckle near bottom of pill torso
      const by = ty + th - 68;
      ctx.fillStyle = "#2A201A";
      ctx.fillRect(tx - tw, by, tw * 2, 24);
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.moveTo(tx - tw, by);
      ctx.lineTo(tx + tw, by);
      ctx.moveTo(tx - tw, by + 24);
      ctx.lineTo(tx + tw, by + 24);
      ctx.stroke();

      // Metallic belt buckle
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(cx - 17, by - 4, 34, 32, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2A201A";
      ctx.fillRect(cx - 7, by + 5, 14, 14);
      break;
    }

    case "sheriff_uniform": {
      // Lower darker uniform trousers strip below duty belt
      const by = ty + th - 70;
      ctx.fillStyle = secondary;
      ctx.fillRect(tx - tw, by + 22, tw * 2, 85);

      // Dark necktie centered under collar
      ctx.fillStyle = "#222630";
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.moveTo(cx - 8, ty + 28);
      ctx.lineTo(cx + 8, ty + 28);
      ctx.lineTo(cx + 12, ty + 140);
      ctx.lineTo(cx, ty + 158);
      ctx.lineTo(cx - 12, ty + 140);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Uniform collar flaps
      ctx.fillStyle = shadeHex(primary, 1.08);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx, ty + 32);
        ctx.lineTo(cx + s * 42, ty + 14);
        ctx.lineTo(cx + s * 50, ty + 54);
        ctx.lineTo(cx + s * 14, ty + 62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Dual buttoned breast pockets
      for (const s of [-1, 1]) {
        const px = cx + s * 42;
        ctx.fillStyle = shadeHex(primary, 0.9);
        ctx.beginPath();
        ctx.roundRect(px - 22, ty + 82, 44, 44, 5);
        ctx.fill();
        ctx.stroke();
        // Scalloped pocket flap
        ctx.fillStyle = shadeHex(primary, 1.04);
        ctx.beginPath();
        ctx.moveTo(px - 22, ty + 82);
        ctx.lineTo(px + 22, ty + 82);
        ctx.lineTo(px + 22, ty + 96);
        ctx.lineTo(px, ty + 104);
        ctx.lineTo(px - 22, ty + 96);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gold pocket button
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(px, ty + 96, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Gold 6-point sheriff star badge above left pocket!
      const bx = cx + 40;
      const byBadge = ty + 66;
      ctx.fillStyle = accent;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const r = i % 2 === 0 ? 15 : 7.5;
        const a = (i * Math.PI) / 6 - Math.PI / 2;
        const x = bx + Math.cos(a) * r;
        const y = byBadge + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Heavy leather duty belt & brass buckle
      ctx.fillStyle = "#241914";
      ctx.fillRect(tx - tw, by, tw * 2, 26);
      ctx.beginPath();
      ctx.moveTo(tx - tw, by);
      ctx.lineTo(tx + tw, by);
      ctx.moveTo(tx - tw, by + 26);
      ctx.lineTo(tx + tw, by + 26);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(cx - 20, by - 4, 40, 34, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#241914";
      ctx.fillRect(cx - 8, by + 5, 16, 16);
      break;
    }

    case "suit_waistcoat": {
      // Inner crisp white dress shirt V
      ctx.fillStyle = "#FAF8F4";
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.moveTo(cx - 34, ty + 14);
      ctx.lineTo(cx + 34, ty + 14);
      ctx.lineTo(cx, ty + 124);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Waistcoat V-vest inside suit jacket
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(cx - 42, ty + 68);
      ctx.lineTo(cx, ty + 114);
      ctx.lineTo(cx + 42, ty + 68);
      ctx.lineTo(cx + 46, ty + th - 26);
      ctx.lineTo(cx - 46, ty + th - 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Necktie / cravat
      ctx.fillStyle = "#8C2232";
      ctx.beginPath();
      ctx.moveTo(cx - 9, ty + 28);
      ctx.lineTo(cx + 9, ty + 28);
      ctx.lineTo(cx + 12, ty + 96);
      ctx.lineTo(cx, ty + 112);
      ctx.lineTo(cx - 12, ty + 96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Suit jacket lapels
      ctx.fillStyle = shadeHex(primary, 0.84);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * 34, ty + 14);
        ctx.lineTo(cx + s * 56, ty + 54);
        ctx.lineTo(cx + s * 40, ty + 76);
        ctx.lineTo(cx + s * 52, ty + 94);
        ctx.lineTo(cx + s * 22, ty + 148);
        ctx.lineTo(cx + s * 10, ty + 128);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Gold waistcoat buttons
      ctx.fillStyle = accent;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, ty + 132 + i * 28, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Curved gold pocket watch chain!
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx, ty + 160);
      ctx.quadraticCurveTo(cx + 26, ty + 188, cx + 48, ty + 174);
      ctx.stroke();

      // Metallic lapel pin
      ctx.fillStyle = accent;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx + 38, ty + 68, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case "hospital_gown": {
      // Subtle geometric hospital diamond/cross print across gown
      ctx.fillStyle = shadeHex(primary, 0.84);
      for (let row = 0; row < 5; row++) {
        for (let col = -2; col <= 2; col++) {
          const px = tx + col * 36 + (row % 2) * 18;
          const py = ty + 48 + row * 40;
          ctx.beginPath();
          ctx.moveTo(px, py - 8);
          ctx.lineTo(px + 8, py);
          ctx.lineTo(px, py + 8);
          ctx.lineTo(px - 8, py);
          ctx.closePath();
          ctx.fill();
        }
      }
      // Soft neckline binding
      ctx.strokeStyle = shadeHex(primary, 0.65);
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(cx, ty + 18, 46, 26, 0, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.stroke();
      break;
    }

    case "patterned_robe": {
      // Layered diagonal surplice robe wrap with gold embroidered trim
      ctx.fillStyle = secondary;
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.moveTo(cx - 48, ty + 10);
      ctx.lineTo(cx + 68, ty + 176);
      ctx.lineTo(cx + 68, ty + th);
      ctx.lineTo(cx - 95, ty + th);
      ctx.closePath();
      ctx.fill();

      // Gold embroidered robe trim band
      ctx.strokeStyle = accent;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - 42, ty + 14);
      ctx.lineTo(cx + 42, ty + 148);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.moveTo(cx - 49, ty + 18);
      ctx.lineTo(cx + 35, ty + 152);
      ctx.moveTo(cx - 35, ty + 10);
      ctx.lineTo(cx + 49, ty + 144);
      ctx.stroke();

      // Wide cloth sash belt
      const by = ty + th - 84;
      ctx.fillStyle = accent;
      ctx.fillRect(tx - tw, by, tw * 2, 30);
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.moveTo(tx - tw, by);
      ctx.lineTo(tx + tw, by);
      ctx.moveTo(tx - tw, by + 30);
      ctx.lineTo(tx + tw, by + 30);
      ctx.stroke();
      break;
    }

    case "armor_tunic": {
      // Brushed metal breastplate overlay with center ridge & rivets
      ctx.fillStyle = "#9BA4B0";
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.roundRect(tx - tw * 0.44, ty + 32, tw * 0.88, 134, 24);
      ctx.fill();
      ctx.stroke();
      // Specular metallic diagonal sheen
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.moveTo(tx - 44, ty + 36);
      ctx.lineTo(tx - 10, ty + 36);
      ctx.lineTo(tx - 54, ty + 162);
      ctx.lineTo(tx - 74, ty + 162);
      ctx.closePath();
      ctx.fill();
      // Leather cross-strap & belt
      ctx.strokeStyle = "#5B3620";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(tx - 70, ty + 28);
      ctx.lineTo(tx + 72, ty + 178);
      ctx.stroke();
      ctx.fillStyle = "#3E2416";
      ctx.fillRect(tx - tw, ty + th - 72, tw * 2, 24);
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.strokeRect(tx - tw, ty + th - 72, tw * 2, 24);
      break;
    }

    case "mechanic_jacket": {
      // Open casual mechanic/varsity jacket over inner graphic/solid tee + belt
      ctx.fillStyle = secondary;
      ctx.fillRect(cx - 32, ty + 14, 64, th - 64);

      // Center zipper seams
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * 32, ty + 18);
        ctx.lineTo(cx + s * 32, ty + th - 64);
        ctx.stroke();
      }
      // Jacket collar lapels
      ctx.fillStyle = shadeHex(primary, 1.14);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * 32, ty + 22);
        ctx.lineTo(cx + s * 56, ty + 48);
        ctx.lineTo(cx + s * 32, ty + 72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Name patch on chest
      ctx.fillStyle = "#F4F1EA";
      ctx.beginPath();
      ctx.roundRect(cx + 38, ty + 82, 34, 18, 4);
      ctx.fill();
      ctx.stroke();
      // Red/accent stripe on patch
      ctx.fillStyle = accent;
      ctx.fillRect(cx + 42, ty + 88, 26, 6);

      // Belt & buckle
      const by = ty + th - 62;
      ctx.fillStyle = "#222024";
      ctx.fillRect(tx - tw, by, tw * 2, 22);
      ctx.strokeRect(tx - tw, by, tw * 2, 22);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(cx - 16, by - 3, 32, 28, 4);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case "long_sleeve_casual": {
      // Protagonist's dark-blue casual long-sleeve top with soft crewneck rib & subtle side seam + dark pants hem
      ctx.fillStyle = secondary;
      ctx.fillRect(tx - tw, ty + th - 58, tw * 2, 72);
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.beginPath();
      ctx.moveTo(tx - tw, ty + th - 58);
      ctx.lineTo(tx + tw, ty + th - 58);
      ctx.stroke();

      // Crewneck collar rib directly below chin
      ctx.strokeStyle = shadeHex(primary, 0.72);
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(cx, ty + 16, 44, 24, 0, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.stroke();

      // Subtle vertical hoodie/seam line for crisp 2D clothing read
      ctx.strokeStyle = shadeHex(primary, 0.78);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - 50, ty + 48);
      ctx.lineTo(cx - 56, ty + th - 62);
      ctx.moveTo(cx + 50, ty + 48);
      ctx.lineTo(cx + 56, ty + th - 62);
      ctx.stroke();
      break;
    }

    case "sando_tank": {
      // Iconic Filipino white ribbed tank top (sando) + dark shorts lower band (Tatay)
      // Warm-light skin / shoulder cutout arcs at top corners + deep U-scoop neck
      ctx.fillStyle = secondary;
      ctx.fillRect(tx - tw, ty + th - 64, tw * 2, 80);

      // Subtle vertical cotton rib lines down white sando
      ctx.strokeStyle = "rgba(120, 128, 142, 0.22)";
      ctx.lineWidth = 3;
      for (let dx = -60; dx <= 60; dx += 18) {
        ctx.beginPath();
        ctx.moveTo(tx + dx, ty + 22);
        ctx.lineTo(tx + dx, ty + th - 64);
        ctx.stroke();
      }

      // Scoop neckline & armhole trim lines
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk * 1.1;
      ctx.beginPath();
      ctx.ellipse(cx, ty + 12, 42, 34, 0, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();

      // Armhole curves on left/right edges
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(tx + s * (tw * 0.54), ty + 52, 36, s > 0 ? Math.PI * 0.55 : -Math.PI * 0.1, s > 0 ? Math.PI * 1.1 : Math.PI * 0.45);
        ctx.stroke();
      }

      // Shorts waistband
      ctx.beginPath();
      ctx.moveTo(tx - tw, ty + th - 64);
      ctx.lineTo(tx + tw, ty + th - 64);
      ctx.stroke();
      break;
    }

    case "casual_tshirt": {
      // Kuya's bright orange everyday Filipino t-shirt + dark shorts hem + sporty chest stripe
      ctx.fillStyle = secondary;
      ctx.fillRect(tx - tw, ty + th - 58, tw * 2, 74);

      // Subtle relaxed horizontal chest band
      ctx.fillStyle = accent;
      ctx.fillRect(tx - tw, ty + 88, tw * 2, 24);
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk * 0.85;
      ctx.beginPath();
      ctx.moveTo(tx - tw, ty + 88);
      ctx.lineTo(tx + tw, ty + 88);
      ctx.moveTo(tx - tw, ty + 112);
      ctx.lineTo(tx + tw, ty + 112);
      ctx.moveTo(tx - tw, ty + th - 58);
      ctx.lineTo(tx + tw, ty + th - 58);
      ctx.stroke();

      // Crewneck rib
      ctx.strokeStyle = shadeHex(primary, 0.78);
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(cx, ty + 15, 42, 22, 0, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.stroke();
      break;
    }

    case "daster_blouse": {
      // Aling Susan's pink Filipino house blouse / daster with soft polka/floral dots & ruffled collar
      ctx.fillStyle = accent;
      for (let row = 0; row < 5; row++) {
        for (let col = -2; col <= 2; col++) {
          const px = tx + col * 38 + (row % 2) * 19;
          const py = ty + 52 + row * 40;
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Curved neckline trim
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(cx, ty + 16, 46, 28, 0, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk;
      ctx.stroke();
      break;
    }

    case "dress_apron": {
      // Mama's lavender dress with crisp beige kitchen apron, shoulder straps, waist tie & front pocket!
      const apronCol = app.outfitSecondary ?? "#E8D9BF";
      const apronShade = shadeHex(apronCol, 0.86);

      // Apron straps up to shoulders
      ctx.strokeStyle = apronCol;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(cx - 42, ty + 10);
      ctx.lineTo(cx - 42, ty + 78);
      ctx.moveTo(cx + 42, ty + 10);
      ctx.lineTo(cx + 42, ty + 78);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = thinInk * 0.9;
      for (const sx of [-42, 42]) {
        ctx.strokeRect(cx + sx - 9, ty + 8, 18, 72);
      }

      // Apron bib + full lower skirt
      ctx.fillStyle = apronCol;
      ctx.beginPath();
      ctx.roundRect(cx - 48, ty + 62, 96, 62, 8);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(cx - 72, ty + 118, 144, th - 110, 14);
      ctx.fill();
      ctx.stroke();

      // Waistband tie strip
      ctx.fillStyle = apronShade;
      ctx.fillRect(tx - tw, ty + 114, tw * 2, 16);
      ctx.beginPath();
      ctx.moveTo(tx - tw, ty + 114);
      ctx.lineTo(tx + tw, ty + 114);
      ctx.moveTo(tx - tw, ty + 130);
      ctx.lineTo(tx + tw, ty + 130);
      ctx.stroke();

      // Centered apron front pocket
      ctx.fillStyle = apronShade;
      ctx.beginPath();
      ctx.roundRect(cx - 34, ty + 150, 68, 46, [4, 4, 14, 14]);
      ctx.fill();
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

/** Draw bold-outlined 2D hair dome directly fitting the 1.12:1 head oval. */
export function drawHair2D(
  ctx: CanvasRenderingContext2D,
  hair: HairKind,
  color: string,
  hx: number,
  hy: number,
  facing: -1 | 0 | 1,
  light: LightShading2D
) {
  if (hair === "none") return;
  const rx = M.HEAD_RX * 1.03;
  const ry = M.HEAD_RY * 1.03;
  const dir = facing === 0 ? 1 : facing;

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = OW * 0.94;

  const fillWithShade = () => {
    const grad = ctx.createLinearGradient(
      hx + Math.cos((light.lightAngleDeg * Math.PI) / 180) * rx,
      hy + Math.sin((light.lightAngleDeg * Math.PI) / 180) * ry,
      hx - Math.cos((light.lightAngleDeg * Math.PI) / 180) * rx,
      hy - Math.sin((light.lightAngleDeg * Math.PI) / 180) * ry
    );
    grad.addColorStop(0, shadeHex(color, 1.18));
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, shadeHex(color, 0.72));
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.stroke();
  };

  if (hair === "dome_short") {
    // Classic clean curved dome with subtle bangs notch
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, Math.PI * 1.06, Math.PI * 1.94);
    ctx.quadraticCurveTo(hx + dir * 48, hy - ry * 0.28, hx + dir * 14, hy - ry * 0.42);
    ctx.lineTo(hx + dir * 2, hy - ry * 0.24);
    ctx.quadraticCurveTo(hx - dir * 58, hy - ry * 0.34, hx - rx * 0.98, hy - ry * 0.18);
    ctx.closePath();
    fillWithShade();
  } else if (hair === "swept_tuft") {
    // Sleek unified tousled protagonist hair (single bold-outlined silhouette with side-swept bangs & soft cowlick)
    ctx.beginPath();
    ctx.moveTo(hx - rx * 0.98, hy - ry * 0.14);
    ctx.bezierCurveTo(hx - rx * 1.04, hy - ry * 0.78, hx - rx * 0.48, hy - ry * 1.24, hx + dir * 24, hy - ry * 1.18);
    ctx.quadraticCurveTo(hx + dir * 56, hy - ry * 1.14, hx + dir * 82, hy - ry * 0.92);
    ctx.quadraticCurveTo(hx + rx * 1.02, hy - ry * 0.72, hx + rx * 0.98, hy - ry * 0.16);
    ctx.quadraticCurveTo(hx + 66, hy - ry * 0.42, hx + 26, hy - ry * 0.34);
    ctx.lineTo(hx + 12, hy - ry * 0.54);
    ctx.quadraticCurveTo(hx - 20, hy - ry * 0.34, hx - 58, hy - ry * 0.44);
    ctx.quadraticCurveTo(hx - 86, hy - ry * 0.3, hx - rx * 0.98, hy - ry * 0.14);
    ctx.closePath();
    fillWithShade();
  } else if (hair === "parted") {
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, Math.PI * 1.03, Math.PI * 1.97);
    ctx.quadraticCurveTo(hx + 58, hy - ry * 0.22, hx + 26 * dir, hy - ry * 0.56);
    ctx.quadraticCurveTo(hx - 48, hy - ry * 0.24, hx - rx * 0.99, hy - ry * 0.1);
    ctx.closePath();
    fillWithShade();
  } else if (hair === "bun") {
    ctx.beginPath();
    ctx.arc(hx, hy - ry * 1.08, 34, 0, Math.PI * 2);
    fillWithShade();
    ctx.beginPath();
    ctx.ellipse(hx, hy, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(hx, hy - ry * 0.32, hx - rx * 0.98, hy - ry * 0.16);
    ctx.closePath();
    fillWithShade();
  } else if (hair === "bowl_cut") {
    // Protagonist's iconic rounded black bowl-cut with straight bangs across forehead
    ctx.beginPath();
    ctx.ellipse(hx, hy - 4, rx * 1.05, ry * 1.06, 0, Math.PI * 1.02, Math.PI * 1.98);
    ctx.lineTo(hx + rx * 1.02, hy - ry * 0.18);
    ctx.quadraticCurveTo(hx + rx * 0.52, hy - ry * 0.28, hx + 16, hy - ry * 0.32);
    ctx.lineTo(hx + 6, hy - ry * 0.18);
    ctx.lineTo(hx - 6, hy - ry * 0.33);
    ctx.quadraticCurveTo(hx - rx * 0.56, hy - ry * 0.28, hx - rx * 1.02, hy - ry * 0.18);
    ctx.closePath();
    fillWithShade();
  } else if (hair === "short_crop_thick") {
    // Tatay / Kuya neat short dark crop sitting snugly over crown with crisp side temples
    ctx.beginPath();
    ctx.ellipse(hx, hy - 5, rx * 1.02, ry * 1.03, 0, Math.PI * 1.07, Math.PI * 1.93);
    ctx.quadraticCurveTo(hx + rx * 0.65, hy - ry * 0.44, hx + dir * 24, hy - ry * 0.52);
    ctx.quadraticCurveTo(hx - rx * 0.45, hy - ry * 0.44, hx - rx * 0.99, hy - ry * 0.22);
    ctx.closePath();
    fillWithShade();
  } else if (hair === "short_bob_grey") {
    // Aling Susan's puffy short grey auntie bob framing both cheeks
    ctx.beginPath();
    ctx.moveTo(hx - rx * 1.06, hy + ry * 0.34);
    ctx.bezierCurveTo(hx - rx * 1.18, hy - ry * 0.3, hx - rx * 1.02, hy - ry * 1.18, hx, hy - ry * 1.14);
    ctx.bezierCurveTo(hx + rx * 1.02, hy - ry * 1.18, hx + rx * 1.18, hy - ry * 0.3, hx + rx * 1.06, hy + ry * 0.34);
    ctx.quadraticCurveTo(hx + rx * 0.92, hy + ry * 0.46, hx + rx * 0.84, hy + ry * 0.14);
    ctx.quadraticCurveTo(hx + rx * 0.86, hy - ry * 0.38, hx + 18 * dir, hy - ry * 0.44);
    ctx.quadraticCurveTo(hx - rx * 0.82, hy - ry * 0.38, hx - rx * 0.84, hy + ry * 0.14);
    ctx.quadraticCurveTo(hx - rx * 0.92, hy + ry * 0.46, hx - rx * 1.06, hy + ry * 0.34);
    ctx.closePath();
    fillWithShade();
  } else if (hair === "short_bob_mama") {
    // Mama's soft short brown bob with gentle side part framing the face
    ctx.beginPath();
    ctx.moveTo(hx - rx * 1.04, hy + ry * 0.44);
    ctx.bezierCurveTo(hx - rx * 1.12, hy - ry * 0.25, hx - rx * 0.96, hy - ry * 1.12, hx, hy - ry * 1.1);
    ctx.bezierCurveTo(hx + rx * 0.96, hy - ry * 1.12, hx + rx * 1.12, hy - ry * 0.25, hx + rx * 1.04, hy + ry * 0.44);
    ctx.quadraticCurveTo(hx + rx * 0.88, hy + ry * 0.5, hx + rx * 0.84, hy + ry * 0.12);
    ctx.quadraticCurveTo(hx + rx * 0.82, hy - ry * 0.42, hx + 28, hy - ry * 0.56);
    ctx.quadraticCurveTo(hx - rx * 0.78, hy - ry * 0.3, hx - rx * 0.84, hy + ry * 0.12);
    ctx.quadraticCurveTo(hx - rx * 0.88, hy + ry * 0.5, hx - rx * 1.04, hy + ry * 0.44);
    ctx.closePath();
    fillWithShade();
  }

  ctx.restore();
}

/** Draw bold-outlined 2D hats seated naturally on the head crown. */
export function drawHat2D(
  ctx: CanvasRenderingContext2D,
  hat: HatKind,
  hatColor: string | undefined,
  hx: number,
  hy: number,
  facing: -1 | 0 | 1,
  light: LightShading2D
) {
  if (hat === "none") return;
  const rx = M.HEAD_RX;
  const ry = M.HEAD_RY;
  const crownY = hy - ry;
  const baseCol =
    hatColor ??
    (hat === "campaign_hat"
      ? "#B89566"
      : hat === "top_hat"
      ? "#262832"
      : hat === "captain_cap"
      ? "#23324D"
      : hat === "wide_brim_hat"
      ? "#C7A370"
      : "#C8A464");

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = OW * 0.94;

  const makeGrad = (x0: number, y0: number, x1: number, y1: number, col: string) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    const lrad = (light.lightAngleDeg * Math.PI) / 180;
    const isLeftLit = Math.cos(lrad) < 0;
    g.addColorStop(0, shadeHex(col, isLeftLit ? 1.16 : 0.76));
    g.addColorStop(0.5, col);
    g.addColorStop(1, shadeHex(col, isLeftLit ? 0.74 : 1.16));
    return g;
  };

  if (hat === "campaign_hat") {
    // Ranger / Sheriff Montana-peak campaign hat with crisp flat wide brim & ribbon band!
    const brimY = crownY + 42;
    // Back underside of flat brim
    ctx.fillStyle = shadeHex(baseCol, 0.72);
    ctx.beginPath();
    ctx.ellipse(hx, brimY + 2, rx * 1.48, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tall pinched 4-dent crown
    ctx.fillStyle = makeGrad(hx - 78, crownY - 96, hx + 78, brimY, baseCol);
    ctx.beginPath();
    ctx.moveTo(hx - 82, brimY - 2);
    ctx.lineTo(hx - 54, crownY - 74);
    ctx.quadraticCurveTo(hx - 24, crownY - 98, hx, crownY - 76);
    ctx.quadraticCurveTo(hx + 24, crownY - 98, hx + 54, crownY - 74);
    ctx.lineTo(hx + 82, brimY - 2);
    ctx.quadraticCurveTo(hx, brimY + 14, hx - 82, brimY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark hatband ribbon
    ctx.fillStyle = "#3A271B";
    ctx.beginPath();
    ctx.moveTo(hx - 78, brimY - 24);
    ctx.quadraticCurveTo(hx, brimY - 12, hx + 78, brimY - 24);
    ctx.lineTo(hx + 82, brimY - 3);
    ctx.quadraticCurveTo(hx, brimY + 11, hx - 82, brimY - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp crown center crease line
    ctx.strokeStyle = shadeHex(baseCol, 0.52);
    ctx.lineWidth = OW * 0.45;
    ctx.beginPath();
    ctx.moveTo(hx, crownY - 74);
    ctx.lineTo(hx, brimY - 24);
    ctx.stroke();

    // Front brim edge lip
    ctx.strokeStyle = INK;
    ctx.lineWidth = OW * 0.9;
    ctx.beginPath();
    ctx.moveTo(hx - rx * 1.48, brimY + 1);
    ctx.quadraticCurveTo(hx, brimY + 28, hx + rx * 1.48, brimY + 1);
    ctx.stroke();
  } else if (hat === "top_hat") {
    const brimY = crownY + 34;
    // Curved brim
    ctx.fillStyle = shadeHex(baseCol, 0.82);
    ctx.beginPath();
    ctx.ellipse(hx, brimY, rx * 1.18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flared cylinder crown
    ctx.fillStyle = makeGrad(hx - 76, crownY - 132, hx + 76, brimY, baseCol);
    ctx.beginPath();
    ctx.moveTo(hx - 70, brimY - 2);
    ctx.lineTo(hx - 82, crownY - 126);
    ctx.quadraticCurveTo(hx, crownY - 140, hx + 82, crownY - 126);
    ctx.lineTo(hx + 70, brimY - 2);
    ctx.quadraticCurveTo(hx, brimY + 14, hx - 70, brimY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Satin ribbon band
    ctx.fillStyle = "#8C2634";
    ctx.beginPath();
    ctx.moveTo(hx - 72, brimY - 32);
    ctx.quadraticCurveTo(hx, brimY - 18, hx + 72, brimY - 32);
    ctx.lineTo(hx + 70, brimY - 4);
    ctx.quadraticCurveTo(hx, brimY + 12, hx - 70, brimY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === "captain_cap") {
    const brimY = crownY + 46;
    // Structured octagonal/peaked officer crown
    ctx.fillStyle = makeGrad(hx - 96, crownY - 66, hx + 96, brimY, baseCol);
    ctx.beginPath();
    ctx.moveTo(hx - 92, brimY - 12);
    ctx.lineTo(hx - 108, crownY - 34);
    ctx.quadraticCurveTo(hx, crownY - 68, hx + 108, crownY - 34);
    ctx.lineTo(hx + 92, brimY - 12);
    ctx.quadraticCurveTo(hx, brimY + 10, hx - 92, brimY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold braided band
    ctx.fillStyle = "#E4B94A";
    ctx.beginPath();
    ctx.moveTo(hx - 90, brimY - 20);
    ctx.quadraticCurveTo(hx, brimY - 4, hx + 90, brimY - 20);
    ctx.lineTo(hx + 92, brimY - 6);
    ctx.quadraticCurveTo(hx, brimY + 10, hx - 92, brimY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy dark visor peak shifted slightly toward facing
    const vx = hx + facing * 14;
    ctx.fillStyle = "#181C24";
    ctx.beginPath();
    ctx.ellipse(vx, brimY + 4, 84, 22, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold emblem on crown front
    ctx.fillStyle = "#F0C852";
    ctx.beginPath();
    ctx.arc(hx + facing * 6, crownY - 22, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hat === "wide_brim_hat") {
    const brimY = crownY + 40;
    // Upturned cowboy/explorer curved brim
    ctx.fillStyle = shadeHex(baseCol, 0.78);
    ctx.beginPath();
    ctx.moveTo(hx - rx * 1.56, brimY - 8);
    ctx.quadraticCurveTo(hx, brimY + 34, hx + rx * 1.56, brimY - 8);
    ctx.quadraticCurveTo(hx, brimY - 14, hx - rx * 1.56, brimY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Creased pinch crown
    ctx.fillStyle = makeGrad(hx - 78, crownY - 86, hx + 78, brimY, baseCol);
    ctx.beginPath();
    ctx.moveTo(hx - 78, brimY);
    ctx.quadraticCurveTo(hx - 74, crownY - 72, hx - 34, crownY - 76);
    ctx.quadraticCurveTo(hx, crownY - 56, hx + 34, crownY - 76);
    ctx.quadraticCurveTo(hx + 74, crownY - 72, hx + 78, brimY);
    ctx.quadraticCurveTo(hx, brimY + 14, hx - 78, brimY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Leather hatband
    ctx.fillStyle = "#5B3420";
    ctx.beginPath();
    ctx.moveTo(hx - 76, brimY - 22);
    ctx.quadraticCurveTo(hx, brimY - 8, hx + 76, brimY - 22);
    ctx.lineTo(hx + 78, brimY - 2);
    ctx.quadraticCurveTo(hx, brimY + 12, hx - 78, brimY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hat === "conical_hat") {
    const brimY = crownY + 46;
    ctx.fillStyle = makeGrad(hx - 170, crownY - 82, hx + 170, brimY, baseCol);
    ctx.beginPath();
    ctx.moveTo(hx - 178, brimY + 8);
    ctx.quadraticCurveTo(hx - 46, crownY - 38, hx, crownY - 84);
    ctx.quadraticCurveTo(hx + 46, crownY - 38, hx + 178, brimY + 8);
    ctx.quadraticCurveTo(hx, brimY + 26, hx - 178, brimY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle radial bamboo weave lines
    ctx.strokeStyle = "rgba(40,26,14,0.35)";
    ctx.lineWidth = 2.6;
    for (const s of [-0.65, -0.32, 0.32, 0.65]) {
      ctx.beginPath();
      ctx.moveTo(hx, crownY - 80);
      ctx.lineTo(hx + s * 170, brimY + 12);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/** Draw eyewear (forehead sunglasses perched on hair/forehead, or round spectacles). */
export function drawEyewear2D(
  ctx: CanvasRenderingContext2D,
  eyewear: EyewearKind,
  sunglassTint: string,
  hx: number,
  hy: number,
  facing: -1 | 0 | 1
) {
  if (eyewear === "none") return;
  const shift = facing * 14;
  const cx = hx + shift;

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (eyewear === "forehead_sunglasses") {
    // Perched high on the forehead / hair edge with bold #141418 frame and crisp glossy lens sheen!
    const sy = hy - M.HEAD_RY * 0.56;
    const lensW = 42;
    const lensH = 29;
    const gap = 14;

    // Frame temples wrapping gently to sides of head
    ctx.strokeStyle = INK;
    ctx.lineWidth = OW * 0.85;
    ctx.beginPath();
    ctx.moveTo(cx - gap - lensW - 22, sy + 5);
    ctx.lineTo(cx - gap - lensW + 2, sy - 2);
    ctx.moveTo(cx + gap + lensW - 2, sy - 2);
    ctx.lineTo(cx + gap + lensW + 22, sy + 5);
    ctx.stroke();

    // Bridge bar
    ctx.beginPath();
    ctx.moveTo(cx - gap, sy - 4);
    ctx.quadraticCurveTo(cx, sy - 11, cx + gap, sy - 4);
    ctx.stroke();

    for (const s of [-1, 1]) {
      const lx = cx + s * (gap + lensW * 0.5);
      // Dark tinted lens
      ctx.fillStyle = sunglassTint;
      ctx.strokeStyle = INK;
      ctx.lineWidth = OW * 0.78;
      ctx.beginPath();
      ctx.roundRect(lx - lensW * 0.5, sy - lensH * 0.5, lensW, lensH, [9, 9, 15, 15]);
      ctx.fill();
      ctx.stroke();

      // Diagonal crisp cyan-white lens reflection streaks
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "rgba(180, 230, 255, 0.36)";
      ctx.beginPath();
      ctx.moveTo(lx - 14, sy - 18);
      ctx.lineTo(lx - 3, sy - 18);
      ctx.lineTo(lx - 18, sy + 18);
      ctx.lineTo(lx - 26, sy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.moveTo(lx + 1, sy - 18);
      ctx.lineTo(lx + 7, sy - 18);
      ctx.lineTo(lx - 8, sy + 18);
      ctx.lineTo(lx - 13, sy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (eyewear === "round_glasses") {
    const gy = hy - 2;
    const sp = 36;
    ctx.strokeStyle = INK;
    ctx.lineWidth = OW * 0.52;
    for (const s of [-1, 1]) {
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.beginPath();
      ctx.arc(cx + s * sp, gy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - sp + 24, gy);
    ctx.lineTo(cx + sp - 24, gy);
    ctx.stroke();
  }

  ctx.restore();
}

/** Draw bold-outlined held 2D character prop gripped by the ball hands. */
export function drawHeldProp2D(
  ctx: CanvasRenderingContext2D,
  prop: HeldPropKind,
  x: number,
  y: number,
  angleRad: number
) {
  if (prop === "none") return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  ctx.lineWidth = OW * 0.72;

  if (prop === "coffee_cup") {
    // Soft curling steam wisps above warm ceramic mug
    ctx.save();
    ctx.strokeStyle = "rgba(255, 248, 235, 0.55)";
    ctx.lineWidth = 4.5;
    for (const dx of [-10, 8]) {
      ctx.beginPath();
      ctx.moveTo(dx, -38);
      ctx.bezierCurveTo(dx - 9, -56, dx + 10, -70, dx - 2, -88);
      ctx.stroke();
    }
    ctx.restore();

    // Ceramic mug handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = OW * 0.7;
    ctx.beginPath();
    ctx.arc(27, -2, 13, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    // Mug body (warm off-white / cream ceramic with soft shading & crisp outline)
    const g = ctx.createLinearGradient(-28, -26, 28, 26);
    g.addColorStop(0, "#FFF9EE");
    g.addColorStop(0.6, "#EDE3D2");
    g.addColorStop(1, "#C9BDA9");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-27, -28, 54, 58, [5, 5, 13, 13]);
    ctx.fill();
    ctx.stroke();

    // Dark rich coffee surface ellipse at rim
    ctx.fillStyle = "#4A2C1C";
    ctx.beginPath();
    ctx.ellipse(0, -25, 23, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "clipboard") {
    // Wooden clipboard with white checklist paper & silver clip
    ctx.fillStyle = "#9C693F";
    ctx.beginPath();
    ctx.roundRect(-38, -48, 76, 98, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FAF8F2";
    ctx.lineWidth = OW * 0.42;
    ctx.beginPath();
    ctx.roundRect(-28, -34, 56, 72, 3);
    ctx.fill();
    ctx.stroke();

    // Lined text rows on paper
    ctx.strokeStyle = "#8C93A0";
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-18, -14 + i * 14);
      ctx.lineTo(18, -14 + i * 14);
      ctx.stroke();
    }

    // Metal clip
    ctx.fillStyle = "#CBD3DE";
    ctx.strokeStyle = INK;
    ctx.lineWidth = OW * 0.55;
    ctx.beginPath();
    ctx.roundRect(-18, -54, 36, 20, 5);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "rod") {
    // Wooden/iron rod or pickaxe handle gripped across two hands
    ctx.fillStyle = "#7B5030";
    ctx.beginPath();
    ctx.roundRect(-8, -98, 16, 196, 6);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "wrench") {
    // Classic chrome open-end C-jaw mechanic wrench
    ctx.fillStyle = "#C6D0DC";
    ctx.beginPath();
    ctx.roundRect(-8, -56, 16, 106, 6);
    ctx.fill();
    ctx.stroke();
    // Open U-shaped wrench jaw at top
    ctx.beginPath();
    ctx.moveTo(-14, -52);
    ctx.quadraticCurveTo(-28, -68, -16, -90);
    ctx.lineTo(-7, -86);
    ctx.lineTo(-9, -68);
    ctx.lineTo(9, -68);
    ctx.lineTo(7, -86);
    ctx.lineTo(16, -90);
    ctx.quadraticCurveTo(28, -68, 14, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (prop === "lantern_mini") {
    ctx.fillStyle = "#32353E";
    ctx.beginPath();
    ctx.roundRect(-22, -26, 44, 58, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFE084";
    ctx.beginPath();
    ctx.roundRect(-14, -14, 28, 34, 5);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "gold_nugget") {
    ctx.fillStyle = "#F5C642";
    ctx.beginPath();
    ctx.moveTo(-24, 6);
    ctx.lineTo(-14, -20);
    ctx.lineTo(14, -22);
    ctx.lineTo(26, 2);
    ctx.lineTo(10, 22);
    ctx.lineTo(-16, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (prop === "tv_remote") {
    // Tatay's signature floating TV remote with red power button, keypad & D-pad
    ctx.fillStyle = "#2E323C";
    ctx.beginPath();
    ctx.roundRect(-24, -64, 48, 128, 12);
    ctx.fill();
    ctx.stroke();

    // Red power button top-left
    ctx.fillStyle = "#E53935";
    ctx.beginPath();
    ctx.arc(-10, -46, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // D-pad ring
    ctx.fillStyle = "#4F5666";
    ctx.beginPath();
    ctx.arc(0, -14, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D8DEE9";
    ctx.beginPath();
    ctx.arc(0, -14, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Number buttons grid
    ctx.fillStyle = "#7D8596";
    for (let r = 0; r < 3; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.fillRect(c * 11 - 3.5, 14 + r * 13, 7, 7);
      }
    }
  } else if (prop === "chicharon_bag") {
    // Kuya's crinkly Filipino CHICHARON snack bag (red-gold packaging)
    ctx.fillStyle = "#D93829";
    ctx.beginPath();
    ctx.moveTo(-38, -54);
    ctx.lineTo(38, -54);
    ctx.lineTo(32, -40);
    ctx.quadraticCurveTo(44, 0, 34, 42);
    ctx.lineTo(40, 54);
    ctx.lineTo(-40, 54);
    ctx.lineTo(-34, 42);
    ctx.quadraticCurveTo(-44, 0, -32, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Yellow central snack label band
    ctx.fillStyle = "#FFD147";
    ctx.beginPath();
    ctx.roundRect(-30, -24, 60, 46, 8);
    ctx.fill();
    ctx.stroke();

    // Bold crispy text & pork-rind icon dots
    ctx.fillStyle = "#8C1C13";
    ctx.font = "900 13px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CHICHA", 0, -6);
    ctx.fillText("RON!", 0, 10);
  } else if (prop === "wooden_ladle") {
    // Mama's floating Filipino wooden ladle (sandok)
    ctx.fillStyle = "#B87A42";
    // Long handle
    ctx.beginPath();
    ctx.roundRect(-8, -88, 16, 118, 7);
    ctx.fill();
    ctx.stroke();
    // Rounded wooden scoop bowl at bottom
    ctx.fillStyle = "#9C6230";
    ctx.beginPath();
    ctx.ellipse(0, 42, 32, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Inner bowl shading
    ctx.fillStyle = "#7D4C22";
    ctx.beginPath();
    ctx.ellipse(0, 44, 21, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === "smartphone" || prop === "smartphone_buffering") {
    // Dark smartphone with glowing chat or buffering screen
    ctx.fillStyle = "#1B1E26";
    ctx.beginPath();
    ctx.roundRect(-28, -52, 56, 104, 11);
    ctx.fill();
    ctx.stroke();

    // Glowing screen
    ctx.fillStyle = prop === "smartphone_buffering" ? "#172030" : "#DDF0FF";
    ctx.beginPath();
    ctx.roundRect(-22, -42, 44, 82, 5);
    ctx.fill();

    if (prop === "smartphone_buffering") {
      // White buffering spinner ring!
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, -4, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, -4, 13, -Math.PI * 0.4, Math.PI * 0.65);
      ctx.stroke();
    } else {
      // Crisp chat bubbles on phone screen
      ctx.fillStyle = "#2F80ED";
      ctx.beginPath();
      ctx.roundRect(-16, -26, 28, 12, 5);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(-12, -8, 28, 14, 5);
      ctx.fill();
    }
  } else if (prop === "duffel_bag") {
    // Protagonist's single packed travel bag ("Isang bag lang")
    ctx.fillStyle = "#364152";
    ctx.beginPath();
    ctx.roundRect(-52, -30, 104, 68, 18);
    ctx.fill();
    ctx.stroke();

    // Carry handle arc
    ctx.strokeStyle = INK;
    ctx.lineWidth = OW * 0.85;
    ctx.beginPath();
    ctx.arc(0, -30, 24, Math.PI, 0);
    ctx.stroke();

    // Front zippered pocket & strap bands
    ctx.fillStyle = "#262E3B";
    ctx.lineWidth = OW * 0.55;
    ctx.fillRect(-32, -30, 12, 68);
    ctx.fillRect(20, -30, 12, 68);
    ctx.strokeRect(-32, -30, 12, 68);
    ctx.strokeRect(20, -30, 12, 68);
    ctx.fillStyle = "#4A586E";
    ctx.beginPath();
    ctx.roundRect(-18, -8, 36, 30, 6);
    ctx.fill();
    ctx.stroke();
  } else if (prop === "peso_bills") {
    // Crisp green Philippine peso bill stack (flying cash / load money)
    ctx.fillStyle = "#3FA65C";
    ctx.beginPath();
    ctx.roundRect(-42, -22, 84, 44, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#A5E8B4";
    ctx.beginPath();
    ctx.roundRect(-34, -14, 68, 28, 3);
    ctx.fill();
    ctx.fillStyle = "#1E5930";
    ctx.font = "900 22px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("₱500", 0, 1);
  } else if (prop === "bilao_puto" || prop === "bilao_bundle") {
    // Woven bamboo bilao tray heaped with soft white puto (cheese-topped), seen at a 3/4 tilt
    const rx = 74;
    const ry = 30;
    ctx.fillStyle = "#C8954F";
    ctx.beginPath();
    ctx.ellipse(0, 8, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Woven rim ring + cross-hatch weave
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 8, rx - 9, ry - 5, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#DDB06A";
    ctx.fillRect(-rx, -ry, rx * 2, ry * 3);
    ctx.strokeStyle = "rgba(122, 78, 32, 0.55)";
    ctx.lineWidth = 2.2;
    for (let k = -rx * 2; k < rx * 2; k += 11) {
      ctx.beginPath();
      ctx.moveTo(k, -ry);
      ctx.lineTo(k + 40, ry * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(k + 40, -ry);
      ctx.lineTo(k, ry * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = OW * 0.72;
    if (prop === "bilao_puto") {
      // Heaped puto cakes (back row first for painter's order)
      const cakes: Array<[number, number]> = [
        [-38, -2], [-12, -6], [14, -6], [40, -2],
        [-26, 10], [0, 8], [26, 10],
        [-12, 20], [14, 20],
      ];
      for (const [cx, cy] of cakes) {
        ctx.fillStyle = "#FFFDF6";
        ctx.lineWidth = OW * 0.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 6, 15, 8, 0, Math.PI, 0);
        ctx.lineTo(cx + 15, cy + 2);
        ctx.ellipse(cx, cy + 2, 15, 6, 0, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFD24A";
        ctx.beginPath();
        ctx.ellipse(cx, cy - 8, 6, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Departure bundle: Nanay's recipe notebook + two ₱100 bills on the empty bilao
      ctx.fillStyle = "#8E3B2E";
      ctx.lineWidth = OW * 0.55;
      ctx.beginPath();
      ctx.roundRect(-34, -16, 58, 40, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F3E6CC";
      ctx.font = "900 11px 'Inter', 'Arial Black', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("RESIPE", -5, 0);
      ctx.fillText("NI NANAY", -5, 12);
      ctx.fillStyle = "#7C5BB0";
      ctx.beginPath();
      ctx.roundRect(22, -4, 40, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#EEE3FF";
      ctx.font = "900 10px 'Inter', 'Arial Black', sans-serif";
      ctx.fillText("₱100", 42, 8);
    }
  } else if (prop === "recipe_notebook") {
    // Nanay's worn recipe notebook (kuwaderno)
    ctx.fillStyle = "#8E3B2E";
    ctx.beginPath();
    ctx.roundRect(-40, -52, 80, 104, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F3E6CC";
    ctx.lineWidth = OW * 0.4;
    ctx.beginPath();
    ctx.roundRect(-28, -30, 56, 34, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#5B2219";
    ctx.font = "900 12px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("RESIPE", 0, -20);
    ctx.fillText("NI NANAY", 0, -6);
  } else if (prop === "order_box") {
    // Corrugated "Puto ni Nanay Pining" delivery order box
    ctx.fillStyle = "#C99A62";
    ctx.beginPath();
    ctx.roundRect(-56, -40, 112, 80, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(90, 58, 26, 0.7)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-56, -22);
    ctx.lineTo(56, -22);
    ctx.stroke();
    ctx.fillStyle = "#FFF6E4";
    ctx.beginPath();
    ctx.roundRect(-38, -12, 76, 40, 4);
    ctx.fill();
    ctx.fillStyle = "#B4362A";
    ctx.font = "900 12px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PUTO NI", 0, 0);
    ctx.fillText("NANAY", 0, 15);
  } else if (prop === "part2_sign") {
    // Series retention cliffhanger cardboard sign: "FOLLOW FOR PART 2"
    ctx.fillStyle = "#F5E6C8";
    ctx.beginPath();
    ctx.roundRect(-162, -62, 324, 124, 14);
    ctx.fill();
    ctx.stroke();

    // Inner accent border
    ctx.strokeStyle = "#C9482B";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-148, -48, 296, 96, 8);
    ctx.stroke();

    ctx.fillStyle = "#141418";
    ctx.font = "900 34px 'Inter', 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("FOLLOW FOR", 0, -16);
    ctx.fillStyle = "#D93829";
    ctx.font = "900 42px 'Inter', 'Arial Black', sans-serif";
    ctx.fillText("PART 2", 0, 26);
  }

  ctx.restore();
}
