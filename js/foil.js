// Keep the printed stock visible behind the type. A narrow dark impression
// under the foil keeps the letterforms readable against the lighter frame.
export function drawFoilName(ctx, name, font, gold) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  ctx.lineWidth = .95;
  ctx.strokeStyle = gold ? "#5c3506" : "#3d3540";
  ctx.strokeText(name, 29.15, 49.35, 260);
  const metal = ctx.createLinearGradient(24, 27, 252, 74);
  const colors = gold
    ? ["#ffc62a", "#fff49b", "#ffcd21", "#e99b09", "#fff19b", "#ffd629", "#ffb20c"]
    : ["#c3c5cd", "#ffffff", "#e5ebf3", "#adb6c0", "#fffffa", "#dde8f5", "#bfc4cd"];
  colors.forEach((color, i) => metal.addColorStop(i / (colors.length - 1), color));
  ctx.fillStyle = metal;
  ctx.fillText(name, 29, 49, 260);
  ctx.restore();
}

// SR and UR use the same foil under the illustration. Model one soft
// reflection across the sheet. Preserve the black ink and bright highlights.
export function createHologram(size) {
  const layer = document.createElement("canvas");
  layer.width = layer.height = size;
  const ctx = layer.getContext("2d");
  const pixels = ctx.createImageData(size, size);
  const data = pixels.data;
  let seed = 47;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const offset = (y * size + x) * 4;
      const t = u + .46 * v + .09 * (v - .5) ** 2;
      const phase = t * 14 - 1.2;
      const reflection = Math.exp(-(((t - .43) / .22) ** 2))
        + .85 * Math.exp(-(((t - 1.12) / .19) ** 2));
      const sheen = 78 * Math.exp(-(((t - .47) / .07) ** 2));
      seed = (seed * 16807) % 2147483647;
      const grain = (seed % 31) - 15;
      for (let channel = 0; channel < 3; channel++) {
        data[offset + channel] = 120 + 115 * Math.cos(phase + channel * 2.0944) + sheen + grain;
      }
      data[offset + 3] = 10 + 112 * reflection + grain * .4;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return layer;
}
