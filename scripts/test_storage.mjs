// Тест записи заявок в боевом режиме. Работает на временной копии, настоящие заявки не трогает.
// Запуск из корня проекта: node scripts/test_storage.mjs
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const source = fs.readFileSync("send.php", "utf8");
const demoLine = "const ORDER_MODE = 'demo';";
if (!source.includes(demoLine)) throw new Error("В send.php не найден демо-режим");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "monolith-"));
const site = path.join(tmp, "site");
const data = path.join(tmp, "monolith_private_data");
const csvPath = path.join(data, "leads.csv");
fs.mkdirSync(site);
fs.mkdirSync(data);
fs.writeFileSync(path.join(site, "send.php"), source.replace(demoLine, "const ORDER_MODE = 'production';"));

const base = {
  layout: "L_STRAIGHT", length_dm: 30, height_tier: "H_STD", facade: "F_SOFT", top: "T_HPL",
  hardware: "H_COMFORT", addons: [], gift: "GIFT_BLUEPRINT", promo_code: "", action_type: "ACT_ESTIMATE",
  name: "Тест", phone: "+79000000000", comment: "", consent: true, website: "",
};
const send = (changes = {}) => {
  const run = spawnSync("php", ["send.php", "--stdin"], {
    cwd: site, input: JSON.stringify({ ...base, ...changes }), encoding: "utf8",
  });
  try { return JSON.parse(run.stdout); } catch { throw new Error(run.stdout + run.stderr); }
};

// Разбор таблицы так, как читают CSV: кавычка внутри ячейки удваивается.
const parse = (text) => {
  const rows = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const row = rows[rows.length - 1];
    if (quoted) {
      if (char !== '"') row[row.length - 1] += char;
      else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i += 1; }
      else quoted = false;
    } else if (char === '"' && row[row.length - 1] === "") quoted = true;
    else if (char === ";") row.push("");
    else if (char === "\n") rows.push([""]);
    else row[row.length - 1] += char;
  }
  return rows.filter((row) => row.length > 1 || row[0] !== "");
};

let failed = 0;
const check = (title, passed) => {
  console.log(`${passed ? "OK    " : "ОШИБКА"} ${title}`);
  if (!passed) failed += 1;
};
const year = String(new Date().getUTCFullYear());

try {
  const attack = 'x\\";=1+1;';
  const first = send({ comment: attack });
  const text = fs.readFileSync(csvPath, "utf8");
  const rows = parse(text.replace(/^\uFEFF/, ""));
  check("таблица с меткой UTF-8 для Excel", text.startsWith("\uFEFF"));
  check("русские заголовки, 23 столбца", rows[0].length === 23 && rows[0][0] === "Номер спецификации");
  check("комментарий с кавычкой остался в одной ячейке", rows[1]?.length === 23 && rows[1][4] === attack);
  check("номер в ответе совпадает с номером в таблице", rows[1]?.[0] === first.spec_number);

  send({ comment: "=1+1" });
  check("формула в начале комментария обезврежена", parse(fs.readFileSync(csvPath, "utf8"))[2]?.[4] === "'=1+1");

  for (const [title, name] of [["неразрывные пробелы", "\u00a0\u00a0"], ["невидимые символы", "\u200b\u200b"]]) {
    check(`имя «${title}» отклонено`, send({ name }).error === "invalid_name");
  }
  check("обычное имя принято", send({ name: "Ян" }).ok === true);

  // Заняты все номера года, кроме одного: новая заявка должна получить именно его.
  const taken = [];
  for (let n = 0; n < 10000; n += 1) if (n !== 42) taken.push(`MNL-${year}-${String(n).padStart(4, "0")};x`);
  fs.writeFileSync(csvPath, `\uFEFFНомер спецификации;x\n${taken.join("\n")}\n`);
  check("номер не повторяет уже выданные", send().spec_number === `MNL-${year}-0042`);
  check("когда номера года кончились, заявка не теряется молча", send().ok === false);

  const ignore = fs.existsSync(".gitignore") ? fs.readFileSync(".gitignore", "utf8") : "";
  check(".gitignore не пускает таблицу с заявками в GitHub", /^\*\.csv\r?$/m.test(ignore));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(failed ? `\nНе пройдено проверок: ${failed}` : "\nВсе проверки записи пройдены.");
process.exit(failed ? 1 : 0);
