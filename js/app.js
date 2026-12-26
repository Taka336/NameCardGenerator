import { cardStamp, formatStats, rollStats, shareUrl } from "./card.js";
import { createCardRenderer } from "./renderer.js";
import { roleGroups } from "./roles.js";

const canvas = document.querySelector("#card-container");
const drawCard = createCardRenderer(canvas);
const editor = document.querySelector("#editor");
const role = document.querySelector("#card-attribute-input");
const level = document.querySelector("#card-level-input");
const specialty = document.querySelector("#card-category-input");
const imageInput = document.querySelector("#card-image-input");
const download = document.querySelector("#download-btn");
const message = document.querySelector("#message");
const frames = document.querySelectorAll(".frame-options button");

const specialties = new Map();
const savedSpecialties = new Map();
for (const [group, roles] of Object.entries(roleGroups)) {
  const section = document.createElement("optgroup");
  section.label = group;
  for (const [symbol, name, choices] of roles) {
    section.append(new Option(name, symbol));
    specialties.set(symbol, choices ? choices.split("、") : []);
  }
  role.append(section);
}
role.value = "鯖";

function updateSpecialties() {
  const choices = specialties.get(role.value);
  document.querySelector("#specialties").replaceChildren(
    ...choices.map(choice => new Option(choice, choice))
  );
  specialty.placeholder = choices[0] || "なんでも屋";
  specialty.value = savedSpecialties.get(role.value) || "";
}

const stamp = cardStamp();
let stats = { attack: 300, defense: 100 };
let type = "通常";
let artwork = new Image();

function valueOrDefault(selector) {
  const field = document.querySelector(selector);
  return field.value || field.placeholder;
}

function readCard() {
  const account = document.querySelector("#account-type-input").value;
  return {
    ...stamp,
    ...stats,
    type,
    name: valueOrDefault("#card-name-input"),
    attribute: role.value,
    level: Number(level.value),
    category: `【${specialty.value.trim() || specialty.placeholder}族／${type}】`,
    text: valueOrDefault("#card-text-input"),
    author: `${account}: @${valueOrDefault("#account-id-input")}`,
  };
}

function render() {
  const card = readCard();
  canvas.setAttribute("aria-label", [
    card.name, card.attribute, `レベル ${card.level}`, card.category,
    card.text, formatStats(card), card.author,
  ].join("、"));
  drawCard(card, artwork);
}

editor.addEventListener("input", ({ target }) => {
  if (target === imageInput) return;
  if (target === role) updateSpecialties();
  if (target === specialty) savedSpecialties.set(role.value, specialty.value);
  if (target === level) stats = rollStats(Number(level.value));
  render();
});

for (const button of frames) {
  button.addEventListener("click", () => {
    type = button.value;
    for (const option of frames) option.setAttribute("aria-pressed", option === button);
    render();
  });
}

// Only the most recent upload may replace the last successfully decoded image.
let currentRequest;
async function loadArtwork(file) {
  const next = new Image();
  currentRequest = next;
  download.disabled = true;
  message.value = "";
  const url = file ? URL.createObjectURL(file) : "./image/001.webp";
  try {
    if (file && !["image/jpeg", "image/png"].includes(file.type)) {
      throw new TypeError("Unsupported image type");
    }
    next.src = url;
    await next.decode();
    if (next !== currentRequest) return;
    artwork = next;
    render();
  } catch {
    if (next !== currentRequest) return;
    imageInput.value = "";
    message.value = "画像を読み込めませんでした。PNGまたはJPEGを選んでください。";
  } finally {
    if (file) URL.revokeObjectURL(url);
    if (next === currentRequest) download.disabled = !artwork.naturalWidth;
  }
}

imageInput.addEventListener("change", () => loadArtwork(imageInput.files[0]));

download.addEventListener("click", () => {
  canvas.toBlob(blob => {
    if (!blob) {
      message.value = "画像の保存に失敗しました。もう一度お試しください。";
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "nameCard.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
});

document.querySelector("#tweet-btn").addEventListener("click", () => {
  window.open(shareUrl(readCard(), location.href), "_blank", "noopener,noreferrer");
});

updateSpecialties();
render();
loadArtwork();
