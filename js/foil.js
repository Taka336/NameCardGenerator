// Foil is painted into the same bitmap for preview, download and file sharing.
export function drawFoilName(ctx, name, font, gold) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = gold ? "#542905" : "#212635";
  ctx.strokeText(name, 29, 49.4, 260);
  const metal = ctx.createLinearGradient(29, 28, 30, 52);
  const colors = gold
    ? ["#ffc43a", "#fffaab", "#ffbf19", "#fffde3", "#ffe44c", "#ba6903", "#fff284"]
    : ["#8996ae", "#ffffff", "#bcd5f2", "#ffffff", "#e7f2ff", "#8593b1", "#fbffff"];
  colors.forEach((color, i) => metal.addColorStop(i / (colors.length - 1), color));
  ctx.fillStyle = metal;
  ctx.fillText(name, 29, 49, 260);
  ctx.restore();
}

// Keep the middle of the illustration clear. Cache a deterministic, transparent
// diffraction layer so the reflections stay put while typing or changing frames.
export function createHologram(size) {
  const layer = document.createElement("canvas");
  layer.width = layer.height = size;
  const ctx = layer.getContext("2d");
  ctx.scale(size / 272, size / 272);
  const spectrum = ctx.createLinearGradient(0, 0, 272, 166);
  const bands = ["#cc85ff", "#718bff", "#60efff", "#56ffc2", "#fff475", "#ff8b75", "#ff69d3"];
  for (let i = 0; i < 21; i++) spectrum.addColorStop(i / 20, bands[i % bands.length]);
  ctx.fillStyle = spectrum;
  ctx.fillRect(0, 0, 272, 272);

  let seed = 9343;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 1600; i++) {
    const x = random() * 272;
    const y = random() * 272;
    const length = 5 + random() * 55;
    ctx.strokeStyle = random() < .5 ? "#fff3" : "#12074425";
    ctx.lineWidth = .2 + random() * .6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - length * .61, y + length);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createRadialGradient(136, 136, 20, 136, 136, 180);
  fade.addColorStop(0, "#0001");
  fade.addColorStop(.58, "#0005");
  fade.addColorStop(1, "#000d");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 272, 272);
  ctx.globalCompositeOperation = "source-over";

  for (let i = 0; i < 800; i++) {
    const x = random() * 272, y = random() * 272;
    if (Math.hypot(x - 136, y - 136) < 94) continue;
    const r = random() ** 5 * 1.2 + .25;
    ctx.fillStyle = i % 3 ? "#ffffffbc" : bands[i % bands.length];
    ctx.fillRect(x, y, r, r);
  }
  for (const [x, y, r] of [[26, 52, 7], [86, 23, 4], [228, 68, 6], [253, 153, 4], [188, 238, 8], [38, 210, 5]]) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 1.8);
    glow.addColorStop(0, "#ffffffed");
    glow.addColorStop(.4, "#dffaff55");
    glow.addColorStop(1, "#ffffff00");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 2*r, y - 2*r, 4*r, 4*r);
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.moveTo(x, y-r);
    for (const [dx, dy] of [[1,0], [0,1], [-1,0], [0,-1]]) {
      ctx.quadraticCurveTo(x, y, x + r*dx, y + r*dy);
    }
    ctx.fill();
  }
  return layer;
}
