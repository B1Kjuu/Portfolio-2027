// Makes web-ready copies of every Cut page video listed in lib/content.ts.
//   npm run videos
// Needs ffmpeg on PATH. For each videoUrl it downloads the master once (media-work/, reused
// on later runs), then writes two files to media-out/, mirroring the storage paths:
//   media-out/videos/<path>           full video: H.264, long side <= 1920, faststart
//   media-out/videos/previews/<path>  8 s silent preview for the wall, long side <= 540
// Files already in media-out/ are skipped, so you can stop and re-run it.
// Upload media-out/videos/ over the "videos" container (same names, overwrite), then set
// PREVIEWS_READY = true in lib/media.ts.
import { spawnSync } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, statSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const ROOT = join(import.meta.dirname, "..");
const WORK = join(ROOT, "media-work");
const OUT = join(ROOT, "media-out");

if (spawnSync("ffmpeg", ["-version"]).status !== 0) {
  console.error("ffmpeg not found on PATH. Install it (winget install ffmpeg) and run again.");
  process.exit(1);
}

const content = readFileSync(join(ROOT, "lib", "content.ts"), "utf8");
const urls = [...new Set([...content.matchAll(/videoUrl:\s*"([^"]+)"/g)].map((m) => m[1]))];
const only = process.argv[2]; // optional: part of a file name, to do just one

// "videos/client-work/semo-ad.mp4" from the blob URL, decoded for local file names.
const rel = (url) => decodeURIComponent(new URL(url).pathname.replace(/^\/+/, ""));
const mb = (file) => (statSync(file).size / 1e6).toFixed(1) + " MB";
const longSide = (n) => `scale='if(gte(iw,ih),min(iw,${n}),-2)':'if(gte(iw,ih),-2,min(ih,${n}))'`;

// Downloads to <file>.part and resumes from where it stopped when the connection drops.
async function download(url, file) {
  const part = file + ".part";
  for (let attempt = 1; attempt <= 6; attempt++) {
    const have = existsSync(part) ? statSync(part).size : 0;
    try {
      const res = await fetch(url, { headers: have ? { Range: `bytes=${have}-` } : {} });
      if (res.status === 416) break; // already complete
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const resume = res.status === 206;
      await pipeline(Readable.fromWeb(res.body), createWriteStream(part, { flags: resume ? "a" : "w" }));
      break;
    } catch (e) {
      console.log(`   connection dropped (${e.cause?.code ?? e.message}), retrying ${attempt}/6...`);
      await new Promise((r) => setTimeout(r, 3000 * attempt));
      if (attempt === 6) return false;
    }
  }
  renameSync(part, file);
  return true;
}

const ffmpeg = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-stats", "-y", ...args], { stdio: "inherit" });
  if (r.status !== 0) throw new Error("ffmpeg failed");
};

for (const url of urls) {
  const path = rel(url); // videos/...
  if (only && !path.toLowerCase().includes(only.toLowerCase())) continue;
  const src = join(WORK, path);
  const full = join(OUT, path);
  const preview = join(OUT, path.replace(/^videos\//, "videos/previews/").replace(/\.[^/.]+$/, ".mp4"));
  console.log(`\n== ${path}`);

  if (!existsSync(src)) {
    mkdirSync(dirname(src), { recursive: true });
    console.log("   downloading master...");
    if (!(await download(url, src))) { console.log("   skipped: download kept failing, run again later"); continue; }
  }

  try {
    if (!existsSync(full)) {
      mkdirSync(dirname(full), { recursive: true });
      console.log("   full video...");
      ffmpeg([
        "-i", src, "-map", "0:v:0", "-map", "0:a:0?",
        "-vf", longSide(1920), "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
        "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
        ...(extname(full).toLowerCase() === ".mov" ? ["-f", "mov"] : []),
        full,
      ]);
      // Already-small H.264 masters can come out bigger: keep the original stream, just move
      // the index to the front (faststart) so it starts playing right away.
      const codec = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name", "-of", "csv=p=0", src]).stdout?.toString().trim();
      if (statSync(full).size >= statSync(src).size && codec === "h264") {
        console.log("   master is already lean, keeping its quality (faststart only)...");
        ffmpeg(["-i", src, "-map", "0", "-c", "copy", "-movflags", "+faststart", full]);
      }
    }
    if (!existsSync(preview)) {
      mkdirSync(dirname(preview), { recursive: true });
      console.log("   preview...");
      ffmpeg([
        "-i", src, "-t", "8", "-an", "-vf", longSide(540),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", preview,
      ]);
    }
    console.log(`   master ${mb(src)} -> full ${mb(full)}, preview ${mb(preview)}`);
  } catch (e) {
    console.log(`   skipped: ${e.message}`);
  }
}
console.log(`\nDone. Upload ${join(OUT, "videos")} over the videos container, then set PREVIEWS_READY = true in lib/media.ts.`);
