// Tạo ảnh OG 1200x630 tạm (chạy lúc build/dev, không chạy trong Worker). Thay bằng ảnh cưới thật sau.
import sharp from "sharp";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#e8f0e6"/>
<rect x="30" y="30" width="1140" height="570" fill="none" stroke="#a9c9ae" stroke-width="2"/>
<text x="600" y="190" font-family="Georgia,serif" font-size="30" letter-spacing="10" fill="#4f6a58" text-anchor="middle">THIỆP MỜI</text>
<text x="600" y="340" font-family="Georgia,serif" font-style="italic" font-size="110" fill="#3f6b4e" text-anchor="middle">Khánh Ly &amp; Duy Hân</text>
<text x="600" y="450" font-family="Georgia,serif" font-size="38" fill="#1f3a2a" text-anchor="middle">Chủ nhật · 03/01/2027</text>
<text x="600" y="505" font-family="Georgia,serif" font-size="28" fill="#4f6a58" text-anchor="middle">Hải Hưng, Ninh Bình</text>
</svg>`;

await sharp(Buffer.from(svg)).jpeg({ quality: 80, mozjpeg: true }).toFile("public/og.jpg");
console.log("public/og.jpg written");
