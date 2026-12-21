/**
 * Turns the Ganesha artwork (dark/gold ink on a white background) into a transparent mask
 * the wax seal can emboss: public/images/ganesh-mask.png.
 *
 *   node scripts/ganesha-mask.cjs "Images/Ganesha.jpg"
 */
const path = require("path");
const sharp = require("sharp");

const src = process.argv[2] || "Images/Ganesha.jpg";
const out = path.join(__dirname, "..", "public", "images", "ganesh-mask.png");

(async () => {
  const { width, height } = await sharp(src).metadata();
  // ink strength = how far the blue channel is from white (gold foil is strongly yellow, so low in blue)
  const ink = await sharp(src).extractChannel(2).negate().linear(1.35, -22).raw().toBuffer();

  // bounding box of real ink, ignoring faint JPEG noise
  let x0 = width, y0 = height, x1 = 0, y1 = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (ink[y * width + x] > 60) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  const pad = 4;
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(width - 1, x1 + pad);
  y1 = Math.min(height - 1, y1 + pad);
  console.log("ink box", x0, y0, x1, y1, "->", x1 - x0 + 1, "x", y1 - y0 + 1);

  const rgba = await sharp({ create: { width, height, channels: 3, background: "#000000" } })
    .joinChannel(ink, { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer();

  const info = await sharp(rgba)
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .resize({ height: 560 })
    .png()
    .toFile(out);
  console.log("wrote", out, info.width + "x" + info.height);
})();
