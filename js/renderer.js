import { createHologram, drawFoilName, decorateFrame } from "./foil.js?v=edition1";

// Print at 3x preview resolution, with the 59:86 aspect ratio of a small card.
export function createCardRenderer(canvas) {
  const width = 354, height = 516;
  const scale = canvas.width / width;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.imageSmoothingQuality = "high";
  const ink = "#160f0d";
  const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';

  function gradient(x, y, w, h, colors) {
    const paint = ctx.createLinearGradient(x, y, x + w, y + h);
    colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
    return paint;
  }

  function box(x, y, w, h, paint, radius = 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = paint;
    ctx.fill();
  }

  function label(text, x, y, size, width, align = "left", color = ink, weight = 700) {
    ctx.font = weight + " " + size + "px " + serif;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, width);
  }

  // Seeded layers of pigment at different scales give the stock a cloudy grain.
  function texture(strength) {
    let seed = 177;
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    for (const [size, opacity] of [[105, .22], [54, .27], [28, .20], [13, .13], [5, .08], [1, .10]]) {
      const layer = document.createElement("canvas");
      layer.width = Math.ceil(canvas.width / size);
      layer.height = Math.ceil(canvas.height / size);
      const g = layer.getContext("2d");
      const data = g.createImageData(layer.width, layer.height);
      for (let i = 0; i < data.data.length; i += 4) {
        seed = (seed * 16807) % 2147483647;
        data.data.fill(seed % 256, i, i + 3);
        data.data[i + 3] = 255;
      }
      g.putImageData(data, 0, 0);
      ctx.globalAlpha = opacity * strength;
      ctx.drawImage(layer, 0, 0, width, height);
    }
    ctx.restore();
  }

  function bevel(x, y, w, h, depth, light, dark) {
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - depth, y + depth);
    ctx.lineTo(x + depth, y + depth);
    ctx.lineTo(x + depth, y + h - depth);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - depth, y + depth);
    ctx.lineTo(x + w - depth, y + h - depth);
    ctx.lineTo(x + depth, y + h - depth);
    ctx.fill();
  }

  let cachedFrame;
  function makeFrame(type, rarity) {
    ctx.save();
    box(0, 0, width, height, gradient(0, 0, 150, height,
      ["#393d59", "#191b30", "#303455", "#18192e", "#383d55"]), 8);
    ctx.clip();
    const colors = type === "通常"
      ? ["#b48854", "#d3ae71", "#b99055", "#cda768", "#af8248"]
      : ["#a65a36", "#cf8556", "#bb7049", "#d48a5c", "#a85736"];
    box(12, 12, 330, 492, gradient(10, 10, 160, 490, colors));
    texture(.60);
    bevel(12, 12, 330, 492, 1.6, "#fff3cdcf", "#5c342d");
    bevel(20, 20, 314, 40, 2, "#ffedd17e", "#442818df");
    bevel(22, 22, 310, 36, .7, "#fff5c74d", "#89572f");
    // Layered steel lip and a thin contact shadow around the illustration.
    ctx.save();
    ctx.shadowBlur = 4 * scale;
    ctx.shadowColor = "#240f0be0";
    ctx.shadowOffsetY = 1.2 * scale;
    box(34, 87, 286, 286, "#202032");
    ctx.restore();
    bevel(34, 87, 286, 286, 1, "#a2a1a4", "#120f1c");
    bevel(35, 88, 284, 284, 4,
      gradient(35, 88, 260, 300, ["#747783", "#353e50", "#576373", "#292c43"]),
      gradient(35, 88, 270, 280, ["#1b1a2b", "#393850", "#191729"]));
    bevel(39, 92, 276, 276, 2, "#131223", "#525670");
    // Recessed parchment panel, with a narrow copper surround.
    box(20, 384, 314, 106, "#70341f");
    bevel(20, 384, 314, 106, 1, "#fff2b8", "#402117");
    bevel(21, 385, 312, 104, 2, "#ad613e", "#743626");
    bevel(23, 387, 308, 100, 1.3, "#542517", "#edb482");
    box(24.3, 388.3, 305.4, 97.4, gradient(25, 388, 220, 130,
      ["#e1c6a0", "#f7ead3", "#efdbba", "#f8ead3", "#e7cba5"]));
    texture(.31);
    ctx.restore();
    decorateFrame(ctx, rarity);
    const background = document.createElement("canvas");
    background.width = canvas.width;
    background.height = canvas.height;
    background.getContext("2d").drawImage(canvas, 0, 0);
    cachedFrame = { type, rarity, background };
  }

  function drawAttribute(attribute) {
    const colors = {
      "企主鯖知": "#70239a", "統導調": "#c45b0a", "前携数析流": "#1065c4",
      "網守検支": "#008465", "基盾機": "#cc230a", "全技皇将": "#cb8b0b",
      "美探彩遊伝": "#ad2366",
    };
    const gem = Object.entries(colors).find(([symbols]) => symbols.includes(attribute))?.[1] || "#666779";
    box(296, 24, 32, 32, gradient(296, 24, 27, 28,
      ["#fff6c8", "#64492a", "#121018", "#fff2b3"]), 16);
    const jewel = ctx.createRadialGradient(308, 31, 0, 312, 40, 15);
    jewel.addColorStop(0, "#fffced");
    jewel.addColorStop(.35, gem);
    jewel.addColorStop(.86, "#180f24");
    jewel.addColorStop(1, gem);
    box(297, 25, 30, 30, jewel, 15);
    label(attribute, 312.5, 49, 23, 24, "center", "#160d24");
    label(attribute, 312, 48, 23, 24, "center", "white");
  }

  function drawStar(x) {
    const ruby = ctx.createRadialGradient(x - 2, 70, 1, x, 73, 10.5);
    ruby.addColorStop(0, "#ffb320");
    ruby.addColorStop(.63, "#ff3100");
    ruby.addColorStop(.89, "#bc0800");
    ruby.addColorStop(1, "#661208");
    box(x - 10.5, 62.5, 21, 21, ruby, 10.5);
    ctx.beginPath();
    for (let j = 0; j < 10; j++) {
      const angle = Math.PI * (j / 5 - .5);
      const r = j % 2 ? 4.2 : 9.2;
      ctx.lineTo(x + r * Math.cos(angle), 73 + r * Math.sin(angle));
    }
    ctx.fillStyle = gradient(x, 65, 0, 16, ["#fffbb5", "#ffff00", "#ffdd00"]);
    ctx.fill();
  }

  let hologram;
  return function drawCard(card, image) {
    const ornate = card.rarity === "SR" || card.rarity === "UR";
    ctx.clearRect(0, 0, width, height);
    if (cachedFrame?.type !== card.type || cachedFrame.rarity !== card.rarity) {
      makeFrame(card.type, card.rarity);
      hologram = null;
    } else {
      ctx.drawImage(cachedFrame.background, 0, 0, width, height);
    }
    if (card.rarity === "R" || card.rarity === "UR") {
      drawFoilName(ctx, card.name, "700 24px " + serif, card.rarity === "UR");
    } else if (card.rarity === "SR") {
      const foil = gradient(29, 25, 155, 25, ["#fcf4ff", "#96f3ff", "#fff7ce", "#ffb7fa", "#f0ffff"]);
      label(card.name, 29, 49, 24, 260, "left", foil);
    } else {
      label(card.name, 29, 49, 24, 260);
    }
    drawAttribute(card.attribute);
    for (let i = 0; i < card.level; i++) drawStar(304 - i * 24);

    if (image.naturalWidth) {
      const w = image.naturalWidth, h = image.naturalHeight;
      const crop = Math.min(w, h);
      ctx.drawImage(image, (w - crop) / 2, (h - crop) / 2, crop, crop, 41, 94, 272, 272);
      if (ornate) {
        hologram ??= createHologram(272 * scale, card.rarity === "UR");
        ctx.save();
        ctx.globalCompositeOperation = "overlay";
        ctx.drawImage(hologram, 41, 94, 272, 272);
        // Retain a trace of color even over pure white artwork.
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = .31;
        ctx.drawImage(hologram, 41, 94, 272, 272);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = .45;
        ctx.drawImage(hologram, 41, 94, 272, 272);
        ctx.restore();
      }
      for (let i = 0; i < 5; i++) {
        box(41, 94 + i, 272, 1, `rgba(0,0,0,${(5-i)/20})`);
        box(41 + i, 94, 1, 272, `rgba(0,0,0,${(5-i)/30})`);
      }
    }

    label(card.number, ornate ? 271 : 315, 382, 9, 100, "right");
    label(card.category, 24, 402, 12, 296);
    const truncated = drawDescription(ctx, card.text);
    box(29, 466, 296, .85, ink);
    label(`ATK/${card.attack}`, 175, 481, 14, 72);
    label(`DEF/${card.defense}`, 255, 481, 14, 70);
    label(card.date, 20, 501, 9, 64);
    label(card.author, 316, 501, 9, 222, "right");
    box(322, 491, 13, 13, gradient(322, 491, 12, 9,
      ["#684b16", "#ffe693", "#9ee8dd", "#f4bdd5", "#fffbad", "#926633"]));
    label("✧", 328.5, 502, 12, 12, "center", "#845524");
    return truncated;
  };
}

function drawDescription(ctx, text) {
  for (let size = 11; size >= 8; size--) {
    ctx.font = `500 ${size}px "Noto Sans CJK JP", sans-serif`;
    const lines = [];
    let line = "";
    const limit = Math.floor(60 / (size + 1));
    for (const char of text) {
      const punctuation = line.length < 40 && "、。！？）」』】".includes(char);
      if (char === "\n" || (!punctuation && ctx.measureText(line + char).width > 296)) {
        lines.push(line);
        line = "";
        if (lines.length === limit) break;
      }
      if (char !== "\n") line += char;
    }
    if (lines.length === limit && size > 8) continue;
    const truncated = lines.length === limit;
    if (truncated) lines[limit - 1] += "…";
    else lines.push(line);
    ctx.fillStyle = "#22160e";
    ctx.textAlign = "left";
    lines.forEach((value, i) => ctx.fillText(value, 29, 404 + size + i * (size + 1), 296));
    return truncated;
  }
}
