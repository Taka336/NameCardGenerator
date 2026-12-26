const cardContainer = document.getElementById("card-container");
const cardNameInput = document.getElementById("card-name-input");
const cardAttributeInput = document.getElementById("card-attribute-input");
const cardLevelInput = document.getElementById("card-level-input");
const cardImageInput = document.getElementById("card-image-input");
const cardCategoryInput = document.getElementById("card-category-input");
const cardTextInput = document.getElementById("card-text-input");
const accountTypeInput = document.getElementById("account-type-input");
const accountIdInput = document.getElementById("account-id-input");
const downloadBtn = document.getElementById("download-btn");
const tweetBtn = document.getElementById("tweet-btn");

function getToday() {
  const dt = new Date();
  const y = dt.getFullYear();
  const m = ("00" + (dt.getMonth() + 1)).slice(-2);
  const d = ("00" + dt.getDate()).slice(-2);
  const result = y + m + d;
  return result;
}

function getStatus() {
  const level = cardLevelInput.value;
  const totalStatus = Math.round(level * 10 * 0.6875);
  const maxAttackStatus = level == 1 ? 7 : Math.round(2.5 * level + 10);
  const maxDefenseStatus = Math.round(4.5 * level + 4);

  let attackStatus = Math.round(
    maxAttackStatus - Math.random() * maxAttackStatus * (1 / level)
  );
  let defenseStatus = Math.round(
    maxDefenseStatus - Math.random() * maxDefenseStatus * (1 / level)
  );

  if (totalStatus < attackStatus) {
    attackStatus = totalStatus;
  }
  if (totalStatus < attackStatus + defenseStatus) {
    defenseStatus = totalStatus - attackStatus;
  }

  return [attackStatus * 100, defenseStatus * 100];
}

function getCardNumber() {
  const dt = new Date();
  const hour = ("00" + dt.getHours()).slice(-2);
  const minute = ("00" + dt.getMinutes()).slice(-2);
  const dayNum = dt.getDay();
  const day = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][dayNum];
  const cardNumber = `${day}-${hour}${minute}`;
  return cardNumber;
}

const drawCard = createCardRenderer(cardContainer);
const artwork = new Image();
const card = {
  type: "通常",
  date: getToday(),
  number: getCardNumber(),
  status: "ATK/300　DEF/100",
};

const specialties = new Map();
const savedSpecialties = new Map();
for (const [group, roles] of Object.entries(roleGroups)) {
  const section = document.createElement("optgroup");
  section.label = group;
  for (const [symbol, name, choices] of roles) {
    section.append(new Option(name, symbol));
    specialties.set(symbol, choices ? choices.split("、") : []);
  }
  cardAttributeInput.append(section);
}
cardAttributeInput.value = "鯖";

function updateSpecialties() {
  const symbol = cardAttributeInput.value;
  const choices = specialties.get(symbol);
  document.getElementById("specialties").replaceChildren(
    ...choices.map(choice => new Option(choice, choice))
  );
  cardCategoryInput.placeholder = choices[0] || "なんでも屋";
  cardCategoryInput.value = savedSpecialties.get(symbol) || "";
}
updateSpecialties();
cardAttributeInput.addEventListener("change", updateSpecialties);
cardCategoryInput.addEventListener("input", () => {
  savedSpecialties.set(cardAttributeInput.value, cardCategoryInput.value);
});

function refreshCard() {
  card.name = cardNameInput.value || cardNameInput.placeholder;
  card.attribute = cardAttributeInput.value;
  card.level = Number(cardLevelInput.value);
  card.category = `【${cardCategoryInput.value.trim() || cardCategoryInput.placeholder}族／${card.type}】`;
  card.text = cardTextInput.value || cardTextInput.placeholder;
  card.author = `${accountTypeInput.value}: @${accountIdInput.value || accountIdInput.placeholder}`;
  cardContainer.setAttribute("aria-label",
    [card.name, card.attribute, `レベル ${card.level}`, card.category,
      card.text, card.status, card.author].join("、"));
  drawCard(card, artwork);
}

cardLevelInput.addEventListener("change", () => {
  const [attack, defense] = getStatus();
  card.status = `ATK/${attack}　DEF/${defense}`;
});

[cardAttributeInput, cardLevelInput, accountTypeInput]
  .forEach(input => input.addEventListener("change", refreshCard));
[cardNameInput, cardCategoryInput, cardTextInput, accountIdInput]
  .forEach(input => input.addEventListener("input", refreshCard));

artwork.onload = refreshCard;
artwork.src = "./image/001.jpg";
refreshCard();
cardImageInput.addEventListener("change", () => {
  const file = cardImageInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => { artwork.src = reader.result; };
  reader.readAsDataURL(file);
});

downloadBtn.addEventListener("click", async () => {
  await artwork.decode();
  const link = document.createElement("a");
  link.href = cardContainer.toDataURL("image/png");
  link.download = "nameCard.png";
  link.click();
});

tweetBtn.addEventListener("click", () => {
  const params = new URLSearchParams({
    text: `${card.name} (${card.attribute})属性\nレベル ${card.level}\n\n${card.category}\n${card.text}\n\n${card.status}\n\n`,
    url: location.href,
    hashtags: "開発チームの名刺",
  });
  window.open("https://twitter.com/share?" + params);
});

const frameButtons = document.querySelectorAll(".frame-options button");
frameButtons.forEach(button => button.addEventListener("click", () => {
  card.type = button.value;
  frameButtons.forEach(option => option.setAttribute("aria-pressed", option === button));
  refreshCard();
}));
