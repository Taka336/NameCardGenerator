import { cardStamp, formatStats, rollStats, shareText, shareUrl } from "./card.js?v=share3";
import { createCardRenderer } from "./renderer.js?v=foil1";
import { roleGroups } from "./roles.js";

const canvas = document.querySelector("#card-container");
const drawCard = createCardRenderer(canvas);
const editor = document.querySelector("#editor");
const role = document.querySelector("#card-attribute-input");
const level = document.querySelector("#card-level-input");
const specialty = document.querySelector("#card-category-input");
const imageInput = document.querySelector("#card-image-input");
const shareButton = document.querySelector("#tweet-btn");
const download = document.querySelector("#download-btn");
const message = document.querySelector("#message");
const rarities = document.querySelector(".rarities");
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
    rarity: rarities.querySelector(":checked").value,
    name: valueOrDefault("#card-name-input"),
    attribute: role.value,
    level: Number(level.value),
    category: `【${specialty.value.trim() || specialty.placeholder}族／${type}】`,
    text: valueOrDefault("#card-text-input"),
    author: `${account}: @${valueOrDefault("#account-id-input").replace(/^@/, "")}`,
  };
}

function render() {
  const card = readCard();
  canvas.setAttribute("aria-label", [
    card.name, card.rarity, card.attribute, `レベル ${card.level}`, card.category,
    card.text, formatStats(card), card.author,
  ].join("、"));
  document.querySelector("#overflow").hidden = !drawCard(card, artwork);
  if (viewer.open) updatePreview();
}

editor.addEventListener("input", ({ target }) => {
  if (target === imageInput) return;
  if (target === role) updateSpecialties();
  if (target === specialty) savedSpecialties.set(role.value, specialty.value);
  if (target === level) stats = rollStats(Number(level.value));
  render();
});

rarities.addEventListener("change", render);

for (const button of frames) {
  button.addEventListener("click", () => {
    setFrame(button.value);
    render();
  });
}

// Only the most recent upload may replace the last successfully decoded image.
let currentRequest;
async function loadArtwork(file) {
  const next = new Image();
  currentRequest = next;
  shareButton.disabled = download.disabled = true;
  document.querySelector("#viewer-save").disabled = true;
  message.value = "";
  const url = file ? URL.createObjectURL(file) : "./image/001.webp";
  try {
    if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new TypeError("Unsupported image type");
    }
    next.src = url;
    await next.decode();
    if (next !== currentRequest) return;
    next.id = "thumbnail";
    next.alt = "";
    next.width = next.height = 48;
    document.querySelector("#thumbnail").replaceWith(next);
    artwork = next;
    render();
  } catch {
    if (next !== currentRequest) return;
    imageInput.value = "";
    message.value = "画像を読み込めませんでした。PNG、JPEG、WebPのいずれかを選んでください。";
  } finally {
    if (file) URL.revokeObjectURL(url);
    if (next === currentRequest) {
      shareButton.disabled = download.disabled = !artwork.naturalWidth;
      document.querySelector("#viewer-save").disabled = download.disabled;
    }
  }
}

imageInput.addEventListener("change", () => {
  if (imageInput.files.length) loadArtwork(imageInput.files[0]);
});

const dropzone = document.querySelector("#dropzone");
dropzone.addEventListener("dragover", event => {
  event.preventDefault();
  dropzone.classList.add("dragging");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragging"));
dropzone.addEventListener("drop", event => {
  event.preventDefault();
  dropzone.classList.remove("dragging");
  const file = event.dataTransfer.files[0];
  if (file) {
    imageInput.value = "";
    loadArtwork(file);
  }
});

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

const shareDialog = document.querySelector("#share-dialog");
const shareFile = document.querySelector("#share-file");
const shareBody = document.querySelector("#share-body");
const shareLink = document.querySelector("#share-link");
// Android can hand X web intents to the app as profile links.
const android = navigator.userAgentData?.platform === "Android" || /Android/i.test(navigator.userAgent);
const shareSave = document.querySelector("#share-save");
shareSave.addEventListener("click", () => download.click());
const shareHint = document.querySelector("#share-hint");
const shareStatus = document.querySelector("#share-status");
const postText = document.querySelector("#share-text");
let sharedImage;
let shareVersion = 0;

function offerManualShare() {
  shareFile.hidden = true;
  shareSave.hidden = false;
  shareHint.textContent = "この環境では画像を直接共有できません。「カード画像を保存」を押してから、Xの投稿画面で添付してください。";
}

shareButton.addEventListener("click", () => {
  const card = readCard();
  const url = location.origin + location.pathname;
  postText.value = shareText(card, url);
  shareLink.hidden = android;
  if (!android) shareLink.href = shareUrl(card, url);
  if (shareBody) shareBody.hidden = !android || !navigator.share;
  shareStatus.textContent = "";
  shareHint.textContent = "共有メニューでXを選択してください。本文が付かない場合は、投稿文をコピーして貼り付けてください。";
  shareFile.hidden = false;
  shareSave.hidden = true;
  shareFile.disabled = true;
  shareDialog.showModal();
  if (!navigator.share || !navigator.canShare) return offerManualShare();

  // Prepare before the next tap so navigator.share keeps user activation.
  const version = shareVersion;
  canvas.toBlob(blob => {
    if (version !== shareVersion) return;
    if (!blob) return offerManualShare();
    const file = new File([blob], "nameCard.png", { type: "image/png" });
    if (!navigator.canShare({ files: [file] })) return offerManualShare();
    sharedImage = file;
    shareFile.disabled = false;
  });
});

shareDialog.addEventListener("close", () => {
  shareVersion++;
  sharedImage = null;
});

async function shareWithDevice(withImage) {
  shareStatus.textContent = "";
  try {
    const payload = { text: postText.value };
    if (withImage) payload.files = [sharedImage];
    await navigator.share(payload);
  } catch (error) {
    if (error.name === "AbortError") return;
    if (withImage) offerManualShare();
    shareStatus.textContent = "共有できませんでした。投稿文をコピーし、Xアプリで新しいポストに貼り付けてください。";
  }
}

shareFile.addEventListener("click", () => shareWithDevice(true));
shareBody?.addEventListener("click", () => shareWithDevice(false));

document.querySelector("#copy-post").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(postText.value);
    shareStatus.textContent = "投稿文をコピーしました。";
  } catch {
    postText.select();
    shareStatus.textContent = "選択した投稿文を手動でコピーしてください。";
  }
});

function setFrame(value) {
  type = value;
  for (const option of frames) option.setAttribute("aria-pressed", option.value === value);
}

editor.addEventListener("submit", event => event.preventDefault());
document.querySelector("#reset-editor").addEventListener("click", () => {
  if (!confirm("入力した内容と画像をリセットしますか？")) return;
  editor.reset();
  role.value = "鯖";
  savedSpecialties.clear();
  stats = { attack: 300, defense: 100 };
  setFrame("通常");
  rarities.querySelector('[value="N"]').checked = true;
  updateSpecialties();
  render();
  loadArtwork();
});

const viewer = document.querySelector("#viewer");
const quickPreview = document.querySelector("#quick-preview");
function updatePreview() {
  viewer.querySelector("img").src = canvas.toDataURL();
  viewer.querySelector("img").alt = canvas.getAttribute("aria-label");
}
function showPreview() {
  updatePreview();
  viewer.showModal();
}
for (const control of [quickPreview, document.querySelector("#zoom"), document.querySelector("#expand")]) {
  control.addEventListener("click", showPreview);
}
document.querySelector("#viewer-save").addEventListener("click", () => download.click());
document.querySelector("#help").addEventListener("click", () => document.querySelector("#guide").showModal());
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

const observer = new IntersectionObserver(([entry]) => {
  quickPreview.classList.toggle("visible", !entry.isIntersecting);
});
observer.observe(canvas);

updateSpecialties();
render();
loadArtwork();
