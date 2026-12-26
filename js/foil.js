// The finish is part of the exported card. Use a local seed so the texture
// doesn't move between edits or consume any of the user's random draws.
function textureRandom() {
  let seed = 9343;
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

function ramp(ctx, x1, y1, x2, y2, colors) {
  const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

const gold = ["#7e410b", "#ffca4e", "#fffbd6", "#c58012", "#ffeb86", "#fffbea", "#a55c07"];
const silver = ["#4c6177", "#c3d8f6", "#ffffff", "#7488a8", "#eeffff", "#ffffff", "#566580"];
const prism = ["#c2a0ff", "#87ffff", "#fff4ad", "#ffacdc", "#99bfff", "#a3ffea", "#ffd7fe"];

function glint(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, "#ffffff");
  glow.addColorStop(.16, color + "bc");
  glow.addColorStop(1, color + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(x-radius, y-radius, 2*radius, 2*radius);
  ctx.fillStyle = "#fffefa";
  ctx.beginPath();
  ctx.moveTo(x, y-radius);
  for (const [dx, dy] of [[.72,0], [0,1], [-.72,0], [0,-1]]) {
    ctx.quadraticCurveTo(x, y, x + radius*dx, y + radius*dy);
  }
  ctx.fill();
}

// Bevel, recessed shadow and thin highlights catch light on different edges.
export function drawFoilName(ctx, name, font, isGold) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  ctx.lineWidth = 2.1;
  ctx.strokeStyle = "#090715";
  ctx.strokeText(name, 29.4, 50.3, 260);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = isGold ? "#9c5506" : "#576986";
  ctx.strokeText(name, 29, 49.6, 260);
  ctx.strokeStyle = isGold ? "#ffef9a" : "#f0fcff";
  ctx.lineWidth = .7;
  ctx.strokeText(name, 29, 48.7, 260);
  ctx.fillStyle = ramp(ctx, 29, 29, 30, 52, isGold ? gold : silver);
  ctx.fillText(name, 29, 49, 260);
  ctx.restore();
}

export function decorateFrame(ctx, rarity) {
  if (rarity === "N") return;
  ctx.save();
  const ultra = rarity === "UR";
  const rare = rarity === "R";
  const palette = ultra ? gold : rare ? silver : prism;
  const metal = ramp(ctx, 0, 0, 328, 205, [...palette, ...palette, ...palette]);
  const dark = ultra ? "#311905" : "#10192c";
  const light = ultra ? "#ffdf68" : "#defbff";
  const random = textureRandom();

  function rim(x, y, w, h, thickness, paint = metal) {
    ctx.lineWidth = thickness;
    ctx.strokeStyle = paint;
    ctx.strokeRect(x, y, w, h);
  }

  // Blackened metal under the hot-stamped title, with fine engine turning.
  ctx.fillStyle = ramp(ctx, 22, 20, 325, 60, ultra
    ? ["#281619", "#583017", "#1f131a", "#814717", "#30111a"]
    : ["#101628", "#40536c", "#1b1e38", "#324064", "#131932"]);
  ctx.fillRect(20, 20, 314, 40);
  ctx.save();
  ctx.beginPath();
  ctx.rect(22, 22, 310, 36);
  ctx.clip();
  ctx.globalAlpha = .25;
  ctx.strokeStyle = metal;
  ctx.lineWidth = .45;
  for (let i = -18; i <= 18; i++) {
    ctx.beginPath();
    ctx.moveTo(18, 40 + i*2);
    ctx.bezierCurveTo(132, -7-i, 202, 100+i, 336, 40-i*2);
    ctx.stroke();
  }
  ctx.restore();
  rim(20, 20, 314, 40, 4, dark);
  rim(20, 20, 314, 40, 2.6);
  rim(23, 23, 308, 34, .55);
  rim(10, 10, 334, 496, 1.2);
  rim(36, 89, 282, 282, rare ? 1.2 : 3);
  rim(40, 93, 274, 274, .8);
  rim(22, 386, 310, 102, 1.2);
  glint(ctx, 65, 20, 6, light);
  glint(ctx, 266, 60, 4, light);

  if (!rare) {
    // Foil rails and mirrored corner inlays, outside the artwork.
    for (const x of [22, 332]) {
      ctx.fillStyle = dark;
      ctx.fillRect(x-5, 92, 10, 276);
      rim(x-5, 92, 10, 276, 1);
      ctx.strokeStyle = metal;
      ctx.lineWidth = .75;
      for (let y = 98; y < 363; y += 12) {
        ctx.beginPath();
        ctx.moveTo(x, y-6);
        ctx.lineTo(x+3.5, y);
        ctx.lineTo(x, y+6);
        ctx.lineTo(x-3.5, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
    for (const x of [33, 321]) {
      for (const y of [86, 374]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(x === 33 ? 1 : -1, y === 86 ? 1 : -1);
        ctx.fillStyle = dark;
        ctx.strokeStyle = ramp(ctx, -12, -12, 16, 19, palette);
        ctx.lineWidth = 1.2;
        const corner = new Path2D("M-15 36V-7L-7-14H5L13-2H44L28 5H6V27L-2 36L-7 21Z");
        ctx.fill(corner);
        ctx.stroke(corner);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fill(new Path2D("M-5-12L0-1L26 1L0 4L-5 23L-8 4L-14 1L-8-1Z"));
        ctx.fillStyle = ultra ? "#bd3b11" : "#4854ce";
        ctx.fill(new Path2D("M-5-4L-2 1L-5 6L-8 1Z"));
        ctx.restore();
      }
    }
    glint(ctx, 34, 111, 10, light);
    glint(ctx, 315, 344, 8, light);
  }
  if (ultra) {
    rim(6, 6, 342, 504, 2);
    rim(14, 14, 326, 488, 1);
    rim(22, 386, 310, 102, 2.4);
    ctx.fillStyle = metal;
    for (let i = 0; i < 1800; i++) {
      const x = 14 + random()*326, y = 14 + random()*488;
      if (y > 60 && y < 85 && x > 98) continue;
      if (y > 90 && y < 370 && x > 32 && x < 322) continue;
      if (y > 382 || y < 60) continue;
      const size = random()**4 * 1.9 + .3;
      ctx.fillRect(x,y,size,size);
    }
    glint(ctx, 329, 11, 11, light);
    glint(ctx, 21, 405, 8, light);
  }
  ctx.restore();
}

// Diffraction fans with alternating facets and narrow specular reflections.
// A soft mask keeps the focal area readable on portraits and illustrations.
export function createHologram(size, ultra) {
  const layer = document.createElement("canvas");
  layer.width = layer.height = size;
  const ctx = layer.getContext("2d");
  ctx.scale(size / 272, size / 272);
  const random = textureRandom();
  ctx.save();
  ctx.translate(141, 146);
  for (let angle = 0; angle < 360;) {
    const spread = .2 + random()**2 * 3.8;
    const hue = (angle * 3 + random()*28 + 140) % 360;
    const tint = ultra && random() < .65 ? 32 + random()*22 : hue;
    const shine = 48 + random()*27;
    ctx.fillStyle = `hsl(${tint} 97% ${shine}%)`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 214, angle*Math.PI/180, (angle+spread+.2)*Math.PI/180);
    ctx.fill();
    angle += spread;
  }
  ctx.restore();

  // Irregular flakes rather than a repeating grid.
  for (let i = 0; i < 1650; i++) {
    const x = random()*272, y = random()*272;
    const r = 1 + random()**5 * 13;
    ctx.fillStyle = i % 3 ? "#fff6" : "#26096255";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x+r, y-r*.28);
    ctx.lineTo(x+r*random(), y+r*1.2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createRadialGradient(136, 136, 18, 136, 136, 157);
  mask.addColorStop(0, "#0000");
  mask.addColorStop(.50, "#0001");
  mask.addColorStop(.82, "#0007");
  mask.addColorStop(1, "#000e");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 272, 272);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = ramp(ctx, 0, 0, 272, 130,
    ["#fff0","#fff0","#fff5","#fff0","#fff0","#fff0","#fff0","#fff3","#fff0","#fff0"]);
  ctx.fillRect(0, 0, 272, 272);
  for (let i = 0; i < 1350; i++) {
    const x = random()*272, y = random()*272;
    if (Math.hypot(x-136, y-136) < 92) continue;
    const r = random()**6 * 1.9 + .2;
    ctx.fillStyle = ultra && i%2 ? "#ffe474" : "#ffffffbc";
    ctx.fillRect(x,y,r,r);
  }
  for (const [x,y,r] of [[26,52,12],[86,23,5],[223,64,9],[253,153,5],[188,238,11],[38,210,6]]) {
    glint(ctx,x,y,r,ultra ? "#ffcc48" : "#a8f7ff");
  }
  return layer;
}
