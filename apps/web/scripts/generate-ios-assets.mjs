// Draws the App Store app's icon and launch screen from the same dove as the
// web icons (src/lib/brand-icon.tsx), into the Xcode project in apps/ios.
// Run from apps/web:  npm run icons:ios
//
// Writes, in apps/ios/ios/App/App/Assets.xcassets:
//   AppIcon.appiconset/AppIcon-512@2x.png   1024 px, full-bleed, no alpha
//                                           (App Store Connect rejects
//                                           icons with an alpha channel)
//   Splash.imageset/splash-2732x2732*.png   cream launch screen with the icon
import { writeFileSync } from "node:fs";
import { inflateSync, deflateSync } from "node:zlib";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js";

const ROSE_LIGHT = "#f27a9b";
const ROSE_DEEP = "#d9466f";
const CREAM = "#fcf9f6";
const DOVE =
  "M9 23.5c4.2.3 7.4-.6 9.6-2.9l3-3.2c1.4-1.5 3.3-2.2 5.2-1.9l2.7.4-2.2 1.6c-.6.5-.9 1.2-.8 2l.3 2.3c.5 3.6-2.2 6.8-5.8 6.8h-1.8L15 31l1.2-3.4C13 27.2 10.5 25.8 9 23.5Z";
const WING = "M17.5 21.2 13 13.5c3.4.4 6.3 2 8.4 4.6l-3.9 3.1Z";

const ASSETS = "../ios/ios/App/App/Assets.xcassets";

/** The rose tile with the dove; `radius` 0 for the App Store icon (iOS rounds it). */
function tile(size, radius) {
  const dove = Math.round(size * 0.6);
  return h(
    "div",
    {
      style: {
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(135deg, ${ROSE_LIGHT} 0%, ${ROSE_DEEP} 100%)`,
        borderRadius: radius,
      },
    },
    h(
      "svg",
      { width: dove, height: dove, viewBox: "6.5 9 26 26" },
      h("path", { fill: "#ffffff", fillOpacity: 0.72, d: WING }),
      h("path", { fill: "#ffffff", d: DOVE }),
      h("circle", { cx: "26.4", cy: "17.6", r: "0.95", fill: ROSE_DEEP }),
    ),
  );
}

async function render(element, size) {
  const res = new ImageResponse(element, { width: size, height: size });
  return Buffer.from(await res.arrayBuffer());
}

// ---------- RGBA PNG -> RGB PNG (drops the alpha channel) ----------
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}
function opaque(png) {
  let pos = 8;
  let width = 0, height = 0, depth = 0, colour = 0;
  const idat = [];
  while (pos < png.length) {
    const len = png.readUInt32BE(pos);
    const type = png.toString("ascii", pos + 4, pos + 8);
    const data = png.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      colour = data[9];
    } else if (type === "IDAT") idat.push(data);
    pos += 12 + len;
  }
  if (depth !== 8 || (colour !== 6 && colour !== 2)) throw new Error(`Unexpected PNG format (depth ${depth}, colour ${colour})`);
  const bpp = colour === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? pixels[y * stride + x - bpp] : 0;
      const b = y > 0 ? pixels[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? pixels[(y - 1) * stride + x - bpp] : 0;
      const v = line[x];
      pixels[y * stride + x] =
        filter === 0 ? v : filter === 1 ? v + a : filter === 2 ? v + b : filter === 3 ? v + ((a + b) >> 1) : v + paeth(a, b, c);
    }
  }
  // Composite onto cream, so any soft edge stays the right colour.
  const bg = [0xfc, 0xf9, 0xf6];
  const out = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y++) {
    out[y * (width * 3 + 1)] = 0;
    for (let x = 0; x < width; x++) {
      const i = y * stride + x * bpp;
      const alpha = bpp === 4 ? pixels[i + 3] / 255 : 1;
      for (let k = 0; k < 3; k++) {
        out[y * (width * 3 + 1) + 1 + x * 3 + k] = Math.round(pixels[i + k] * alpha + bg[k] * (1 - alpha));
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2; // truecolour, no alpha
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(out, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const icon = opaque(await render(tile(1024, 0), 1024));
writeFileSync(`${ASSETS}/AppIcon.appiconset/AppIcon-512@2x.png`, icon);

const SPLASH = 2732;
const splash = opaque(
  await render(
    h(
      "div",
      { style: { width: SPLASH, height: SPLASH, display: "flex", alignItems: "center", justifyContent: "center", background: CREAM } },
      tile(360, 83),
    ),
    SPLASH,
  ),
);
for (const name of ["splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"]) {
  writeFileSync(`${ASSETS}/Splash.imageset/${name}`, splash);
}

console.log("Wrote the iOS app icon (1024 px, no alpha) and launch screens");
