import test from "node:test";
import assert from "node:assert/strict";
import { cardStamp, rollStats, shareText, shareUrl } from "../js/card.js";
import { roleGroups } from "../js/roles.js";

test("日付と番号は同じローカル時刻から生成する", () => {
  assert.deepEqual(cardStamp(new Date(2026, 0, 4, 3, 7)), {
    date: "20260104", number: "SUN-0307",
  });
});

test("全8レベルで従来の攻撃力と守備力の上限を維持する", () => {
  const expected = [[7, 0], [14, 0], [18, 3], [20, 8], [23, 11], [25, 16], [28, 20], [30, 25]];
  expected.forEach(([attack, defense], i) => {
    assert.deepEqual(rollStats(i + 1, () => 0), { attack: attack * 100, defense: defense * 100 });
  });
});

test("攻撃と守備には個別の乱数を使う", () => {
  const values = [0.8, 0.5];
  assert.deepEqual(rollStats(4, () => values.shift()), { attack: 1600, defense: 1200 });
  assert.deepEqual(rollStats(1, () => 0.99), { attack: 0, defense: 0 });
});

test("属性は一文字で重複せず、初期職種と自由入力枠が存在する", () => {
  const symbols = new Set();
  for (const [symbol, name, choices] of Object.values(roleGroups).flat()) {
    assert.equal([...symbol].length, 1);
    assert.ok(name && !symbols.has(symbol), name);
    symbols.add(symbol);
    if (symbol === "無") continue;
    const list = choices.split("、");
    assert.ok(list.every(choice => choice.trim()), name);
    assert.equal(new Set(list).size, list.length, name);
  }
  assert.ok(symbols.has("鯖") && symbols.has("無"));
});

test("共有文は記号や改行を保持し、アカウントIDは含めない", () => {
  const card = {
    name: "A&B", attribute: "企", level: 4, category: "【C++族／通常】",
    text: "企画\n開発", attack: 1600, defense: 1200, author: "@sample",
  };
  const url = "https://example.org/?a=b&c=d";
  const intent = new URL(shareUrl(card, url));
  assert.equal(intent.origin + intent.pathname, "https://x.com/intent/tweet");
  const params = intent.searchParams;
  assert.equal(params.get("hashtags"), "開発チームの名刺");
  assert.equal(shareText(card, url), params.get("text") + url + " #開発チームの名刺");
  assert.equal(params.get("url"), url);
  assert.equal(params.get("text"), "A&B (企)属性\nレベル 4\n\n【C++族／通常】\n企画\n開発\n\nATK/1600　DEF/1200\n\n");
});
