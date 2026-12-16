// Builds the synthetic test media for tests/fixtures/media/ (REVAMP_05):
//   synthetic-recording.webm  a real, playable VP8 WebM, recorded by Playwright's own
//                             Chromium (its bundled ffmpeg encodes WebM only); silent
//   synthetic-animation.gif   a real 3-frame animated GIF (hand-written GIF89a encoder)
//   synthetic-still.png       the GIF's first frame, as its still image
// Every frame says SYNTHETIC TEST, so it can never pass for a real recording.
// Usage (from the repository root): node tests/fixtures/media/make-media.mjs . tests/fixtures/media
import { createRequire } from "node:module";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";

const [repoDir, outDir] = process.argv.slice(2).map((argument) => path.resolve(argument));
const require = createRequire(path.join(repoDir, "package.json"));
const { chromium } = require("@playwright/test");
mkdirSync(outDir, { recursive: true });

// 1. WebM: record a 3-second animated page.
{
  const videoDir = mkdtempSync(path.join(os.tmpdir(), "r05-video-"));
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 320, height: 180 },
    recordVideo: { dir: videoDir, size: { width: 320, height: 180 } },
  });
  const page = await context.newPage();
  await page.setContent(`<body style="margin:0;height:180px;background:#22324a;color:#e6eef5;
    font:700 22px system-ui;display:grid;place-items:center;overflow:hidden">
    <div>SYNTHETIC TEST VIDEO <span id="t">0.0</span>s</div>
    <div id="bar" style="position:absolute;left:0;bottom:0;height:12px;width:0;background:#2be9e8"></div>
    <script>
      const start = performance.now();
      (function tick() {
        const s = (performance.now() - start) / 1000;
        document.getElementById("t").textContent = s.toFixed(1);
        document.getElementById("bar").style.width = Math.min(100, s / 3 * 100) + "%";
        requestAnimationFrame(tick);
      })();
    </script></body>`);
  await page.waitForTimeout(3200);
  await context.close();
  await browser.close();
  const [file] = readdirSync(videoDir).filter((name) => name.endsWith(".webm"));
  copyFileSync(path.join(videoDir, file), path.join(outDir, "synthetic-recording.webm"));
}

// 2. GIF89a, 4-color palette, LZW with a clear code after every two pixels so the
// code width stays 3 bits (simple and valid; size does not matter for a test file).
const W = 96;
const H = 54;
const PALETTE = [
  [0x22, 0x32, 0x4a], // background
  [0x2b, 0xe9, 0xe8], // cyan block
  [0xe6, 0xee, 0xf5], // light stripe
  [0x00, 0x00, 0x00],
];
function frame(index) {
  const pixels = new Uint8Array(W * H);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const block = x >= 8 + index * 28 && x < 32 + index * 28 && y >= 15 && y < 39;
      // Palette index: 1 = the moving block, 2 = the stripe near the bottom, 0 = background.
      let color = 0;
      if (y === 50) color = 2;
      if (block) color = 1;
      pixels[y * W + x] = color;
    }
  }
  return pixels;
}
function lzw(pixels) {
  const bytes = [];
  let buffer = 0;
  let bits = 0;
  const put = (code) => {
    buffer |= code << bits;
    bits += 3;
    while (bits >= 8) {
      bytes.push(buffer & 0xff);
      buffer >>= 8;
      bits -= 8;
    }
  };
  const CLEAR = 4;
  const END = 5;
  for (let i = 0; i < pixels.length; i += 2) {
    put(CLEAR);
    put(pixels[i]);
    if (i + 1 < pixels.length) put(pixels[i + 1]);
  }
  put(END);
  if (bits > 0) bytes.push(buffer & 0xff);
  const blocks = [];
  for (let i = 0; i < bytes.length; i += 255) {
    const chunk = bytes.slice(i, i + 255);
    blocks.push(chunk.length, ...chunk);
  }
  return [2, ...blocks, 0];
}
const word = (n) => [n & 0xff, n >> 8];
const gif = [
  ...Buffer.from("GIF89a"),
  ...word(W),
  ...word(H),
  0x91,
  0,
  0,
  ...PALETTE.flat(),
  0x21,
  0xff,
  0x0b,
  ...Buffer.from("NETSCAPE2.0"),
  0x03,
  0x01,
  0x00,
  0x00,
  0x00,
];
for (let index = 0; index < 3; index += 1) {
  gif.push(0x21, 0xf9, 0x04, 0x00, ...word(50), 0x00, 0x00);
  gif.push(0x2c, ...word(0), ...word(0), ...word(W), ...word(H), 0x00);
  gif.push(...lzw(frame(index)));
}
gif.push(0x3b);
writeFileSync(path.join(outDir, "synthetic-animation.gif"), Buffer.from(gif));

// 3. The still: the GIF's first frame as a PNG.
{
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(W, 0);
  header.writeUInt32BE(H, 4);
  header[8] = 8;
  header[9] = 2;
  const first = frame(0);
  const rows = [];
  for (let y = 0; y < H; y += 1) {
    const row = Buffer.alloc(1 + W * 3);
    for (let x = 0; x < W; x += 1)
      PALETTE[first[y * W + x]].forEach((v, c) => (row[1 + x * 3 + c] = v));
    rows.push(row);
  }
  writeFileSync(
    path.join(outDir, "synthetic-still.png"),
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(Buffer.concat(rows))),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}

// 4. Captions that cover the recording.
writeFileSync(
  path.join(outDir, "synthetic-recording.vtt"),
  "WEBVTT\n\n00:00.000 --> 00:01.500\nSynthetic caption one\n\n00:01.500 --> 00:03.000\nSynthetic caption two\n",
);
console.log(readdirSync(outDir).join(", "));
