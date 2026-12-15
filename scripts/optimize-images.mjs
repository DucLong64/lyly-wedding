// Chạy lúc build (không phải trong Worker): resize nhiều kích thước .webp + LQIP, sinh manifest.
import sharp from "sharp";
import { readdirSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { basename, extname } from "node:path";

const SRC = "assets-src/gallery";
const OUT = "public/gallery";
const WIDTHS = [480, 800, 1280];
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const files = readdirSync(SRC).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
const manifest = [];
for (const f of files) {
  const name = basename(f, extname(f)).replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const img = sharp(`${SRC}/${f}`).rotate(); // tôn trọng EXIF
  const meta = await img.metadata();
  const ratio = meta.width / meta.height;
  const widths = WIDTHS.filter((w) => w <= meta.width);
  if (!widths.length) widths.push(meta.width);
  for (const w of widths) {
    await img.clone().resize({ width: w }).webp({ quality: 74 }).toFile(`${OUT}/${name}-${w}.webp`);
  }
  const lqip = await img.clone().resize({ width: 24 }).blur(1).webp({ quality: 40 }).toBuffer();
  manifest.push({
    name,
    ratio: Math.round(ratio * 1000) / 1000,
    widths,
    lqip: `data:image/webp;base64,${lqip.toString("base64")}`,
  });
}
writeFileSync("src/config/gallery.generated.json", JSON.stringify(manifest, null, 1));
console.log(`${manifest.length} ảnh → ${OUT}`);
