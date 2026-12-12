#!/usr/bin/env node
// Export timeline.json + shots_qa.json directly from a TypeScript story module (e.g. src/scenes/starterStory.ts).
// Validates fast-paced 70s (1:10) shot cadence (22-32 shots, 1.5-3.5s per cut, varied camera angles).
// Usage: node templates/scripts/export_timeline.mjs --story src/scenes/starterStory.ts --out out/starter/timeline.json
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const getArg = (flag, def) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const storyPath = path.resolve(getArg("--story", "src/scenes/pinoyClipStory.ts"));
const outPath = path.resolve(getArg("--out", "out/pinoy_clip/timeline.json"));
const src = fs.readFileSync(storyPath, "utf8");

function extractNum(name, def) {
  const m = src.match(new RegExp(`export\\s+const\\s+${name}\\s*=\\s*([^;\\n]+)`));
  if (!m) return def;
  const expr = m[1].replace(/\/\/.*$/, "").trim();
  if (/^\d+(\.\d+)?$/.test(expr)) return Number(expr);
  return def;
}

let fps, durationS, totalFrames;
let shots = [];
let flashes = [];
const events = {};
let musicSections = null;

if (args.includes("--eval")) {
  // Evaluate the story module with esbuild (supports helper-generated shot lists, not just object literals).
  const { build } = await import("esbuild");
  const os = await import("node:os");
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "story-")), "story.mjs");
  await build({ entryPoints: [storyPath], bundle: true, platform: "node", format: "esm", outfile: tmp, logLevel: "error" });
  const mod = await import(pathToFileURL(tmp).href);
  fps = mod.FPS ?? 30;
  totalFrames = mod.TOTAL_FRAMES ?? Math.round(fps * (mod.DURATION_S ?? 126));
  durationS = totalFrames / fps;
  for (const sh of mod.SHOTS ?? []) {
    const shakes = [...(sh.shakeFrames ?? [])];
    if (sh.transition === "shake_transition") shakes.push(sh.a);
    shots.push({
      id: sh.id, a: sh.a, b: sh.b, scene: sh.scene, angleType: sh.angleType ?? "two_shot",
      xfade: sh.xfade ?? 0, transition: sh.transition ?? "cut", transitionFrames: sh.transitionFrames ?? 0,
      cutSfx: sh.cutSfx ?? "", label: sh.label ?? `shot_${sh.id}`, shakeFrames: shakes,
    });
  }
  flashes = (mod.FLASH_FRAMES ?? []).map((f) => ({ f, dur: 4 }));
  Object.assign(events, mod.SFX_EVENTS ?? {});
  if (mod.MUSIC_SECTIONS) musicSections = mod.MUSIC_SECTIONS;
} else {
fps = extractNum("FPS", 30);
durationS = extractNum("DURATION_S", 126);
totalFrames = extractNum("TOTAL_FRAMES", Math.round(fps * durationS));

// Parse PINOY_SHOTS / STARTER_SHOTS / SHOTS array entries
const shotBlockRe = /\{[^{}]*\bid\s*:\s*(\d+)[^{}]*\ba\s*:\s*(\d+)[^{}]*\bb\s*:\s*(\d+)[^{}]*\}/gs;
for (const m of src.matchAll(shotBlockRe)) {
  const raw = m[0];
  const id = Number(m[1]);
  const a = Number(m[2]);
  const b = Number(m[3]);
  const scene = (raw.match(/\bscene\s*:\s*["']([^"']+)["']/) || [])[1] || "default";
  const angleType = (raw.match(/\bangleType\s*:\s*["']([^"']+)["']/) || [])[1] || "two_shot";
  const xfade = Number((raw.match(/\bxfade\s*:\s*(\d+)/) || [])[1] || 0);
  const transition = (raw.match(/\btransition\s*:\s*["']([^"']+)["']/) || [])[1] || "cut";
  const transitionFrames = Number((raw.match(/\btransitionFrames\s*:\s*(\d+)/) || [])[1] || 0);
  const cutSfx = (raw.match(/\bcutSfx\s*:\s*["']([^"']+)["']/) || [])[1] || "";
  const label = (raw.match(/\blabel\s*:\s*["']([^"']+)["']/) || [])[1] || `shot_${id}`;
  const shakeM = raw.match(/\bshakeFrames\s*:\s*\[([^\]]*)\]/);
  const shakes = shakeM ? shakeM[1].split(",").map((x) => Number(x.trim())).filter(Number.isFinite) : [];
  if (transition === "shake_transition") shakes.push(a);
  shots.push({ id, a, b, scene, angleType, xfade, transition, transitionFrames, cutSfx, label, shakeFrames: shakes });
}

// Parse FLASH_FRAMES
const flashM = src.match(/export\s+const\s+FLASH_FRAMES\s*=\s*\[([^\]]*)\]/);
flashes = flashM
  ? flashM[1]
      .split(",")
      .map((x) => Number(x.trim()))
      .filter(Number.isFinite)
      .map((f) => ({ f, dur: 4 }))
  : [];

// Parse SFX_EVENTS map
const evBlock = src.match(/export\s+const\s+SFX_EVENTS[^=]*=\s*\{([\s\S]*?)\};/);
if (evBlock) {
  for (const m of evBlock[1].matchAll(/([A-Z0-9_]+)\s*:\s*(\d+)/g)) {
    events[m[1]] = Number(m[2]);
  }
}
}
shots.sort((x, y) => x.id - y.id);

const kicks = [];
for (const s of shots) {
  for (const sf of s.shakeFrames) kicks.push([sf, 7]);
}

const timeline = {
  fps,
  width: 720,
  height: 1280,
  total_frames: totalFrames,
  duration_s: Number((totalFrames / fps).toFixed(3)),
  shots: shots.map(({ shakeFrames: _s, ...rest }) => rest),
  events,
  flashes,
  kicks,
  ...(musicSections ? { music_sections: musicSections } : {}),
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(timeline, null, 2) + "\n", "utf8");

const plannedSpans = flashes.map((fl) => [fl.f, fl.f + fl.dur]);
for (const s of shots) {
  if ((s.transition === "flash_cut" || s.transition === "wipe" || s.transition === "zoom_transition") && s.transitionFrames > 0) {
    plannedSpans.push([s.a, s.a + s.transitionFrames]);
  }
}

const qaPath = path.join(path.dirname(outPath), "shots_qa.json");
const qaMeta = {
  shots: shots.map((s) => ({ id: s.id, a: s.a, b: s.b })),
  xfade: shots.filter((s) => s.xfade > 0).map((s) => [s.a, s.a + s.xfade]),
  planned: plannedSpans,
};
fs.writeFileSync(qaPath, JSON.stringify(qaMeta, null, 2) + "\n", "utf8");

const avgS = shots.length ? (totalFrames / fps / shots.length).toFixed(2) : "0";
console.log(
  `[export_timeline] Wrote ${outPath} (${shots.length} shots, avg ${avgS}s/shot, ${totalFrames}f = ${timeline.duration_s}s @ ${fps}fps)`
);
