// Тест этапа 4: контраст, размер ссылки, инструкции для ИИ. Запуск из корня: node scripts/test_a11y.mjs
import fs from "node:fs";
const read = (f) => fs.readFileSync(f, "utf8");
const css = read("styles.css"), claude = read("CLAUDE.md"), copilot = read(".github/copilot-instructions.md");
let failed = 0;
const check = (title, ok) => { console.log(`${ok ? "OK    " : "ОШИБКА"} ${title}`); if (!ok) failed += 1; };
const color = (name) => css.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`))[1];
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const rule = css.match(/\.hero-actions \.btn-secondary \{[^}]*?\bcolor: var\((--[\w-]+)\)/)[1];
const ratio = (light(color(rule)) + 0.05) / (light(color("--bg-primary")) + 0.05);
check(`контраст второй кнопки первого экрана ${ratio.toFixed(1)} (нужно не меньше 4.5)`, ratio >= 4.5);
check("ссылка «анатомия цены» не ниже 24 пикселей", /\.hero-passport-link \{[^}]*padding-block: 4px/.test(css));
check("на узком телефоне кнопки первого экрана не растянуты в высоту", /\.hero-actions \.btn \{\s*flex: none;/.test(css));
check("инструкции для ИИ знают об изменениях аудита", /После аудита/.test(claude));
check("две инструкции для ИИ одинаковы", claude.replace(/\r\n/g, "\n") === copilot.replace(/\r\n/g, "\n"));
console.log(failed ? `\nНе пройдено проверок: ${failed}` : "\nВсе проверки вида пройдены.");
process.exit(failed ? 1 : 0);
