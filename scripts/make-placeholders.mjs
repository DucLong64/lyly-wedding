// Tạo ảnh gallery + QR tạm (chỉ để dev). Thay bằng ảnh thật trong assets-src/gallery/ rồi chạy `npm run images`.
import sharp from "sharp";
import { mkdirSync, existsSync } from "node:fs";

mkdirSync("assets-src/gallery", { recursive: true });
const sizes = [[1600, 1067], [1067, 1600], [1600, 1067], [1200, 1200], [1067, 1600], [1600, 1067]];
const hues = ["#7fa58a", "#97b9a0", "#6c9378", "#a9c8b0", "#86ad92", "#5f8f74"];
for (let i = 0; i < sizes.length; i++) {
  const [w, h] = sizes[i];
  const f = `assets-src/gallery/photo-${i + 1}.jpg`;
  if (existsSync(f)) continue;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hues[i]}"/><stop offset="1" stop-color="#faf8f2"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="50%" font-family="Georgia" font-size="${Math.min(w, h) / 8}" fill="#1f4a36" fill-opacity=".7" text-anchor="middle">Ảnh ${i + 1}</text></svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toFile(f);
}
if (!existsSync("public/qr.webp")) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#fff"/><rect x="20" y="20" width="560" height="560" fill="none" stroke="#2f5d44" stroke-width="4" stroke-dasharray="14 10"/><text x="300" y="290" font-family="Georgia" font-size="34" fill="#2f5d44" text-anchor="middle">Đặt ảnh QR VietQR</text><text x="300" y="340" font-family="Georgia" font-size="28" fill="#4f6a58" text-anchor="middle">tại public/qr.webp</text></svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 85 }).toFile("public/qr.webp");
}
console.log("placeholders ok");
