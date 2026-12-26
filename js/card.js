const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const twoDigits = value => String(value).padStart(2, "0");

export function cardStamp(time = new Date()) {
  const date = time.getFullYear() + twoDigits(time.getMonth() + 1) + twoDigits(time.getDate());
  const clock = twoDigits(time.getHours()) + twoDigits(time.getMinutes());
  return { date, number: `${weekdays[time.getDay()]}-${clock}` };
}

// Preserve the original distribution. Attack takes priority within the total cap.
export function rollStats(level, random = Math.random) {
  const cap = Math.round(level * 10 * 0.6875);
  const roll = maximum => Math.round(maximum - random() * maximum * (1 / level));
  const attack = Math.min(cap, roll(level === 1 ? 7 : Math.round(2.5 * level + 10)));
  const defense = Math.min(cap - attack, roll(Math.round(4.5 * level + 4)));
  return { attack: attack * 100, defense: defense * 100 };
}

export function formatStats({ attack, defense }) {
  return `ATK/${attack}　DEF/${defense}`;
}

function postBody(card) {
  return `${card.name} (${card.attribute})属性\nレベル ${card.level}\n\n${card.category}\n${card.text}\n\n${formatStats(card)}\n\n`;
}

export function shareText(card, url) {
  return `${postBody(card)}${url}`;
}

export function shareUrl(card, url) {
  const params = new URLSearchParams({ text: postBody(card), url });
  return "https://x.com/intent/tweet?" + params;
}

// Draw independently of the stats and keep both results for the whole edit.
export function drawEdition(random = Math.random) {
  const type = random() < 0.5 ? "通常" : "効果";
  const roll = random();
  const rarity = roll < .55 ? "N" : roll < .80 ? "R" : roll < .95 ? "SR" : "UR";
  return { type, rarity };
}
