// Тест этапа 2: согласие и политика. Запуск из корня проекта: node scripts/test_consent.mjs
import fs from "node:fs";
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
const index = read("index.html"), app = read("app.js"), consent = read("soglasie.html"), policy = read("politika.html");
let failed = 0;
const check = (title, ok) => { console.log(`${ok ? "OK    " : "ОШИБКА"} ${title}`); if (!ok) failed += 1; };

check("есть отдельные страницы согласия и политики", consent.length > 0 && policy.length > 0);
check("у галочки ссылки на оба документа", /form-consent__copy[\s\S]{0,600}soglasie\.html[\s\S]{0,300}politika\.html/.test(index));
check("галочка не отмечена заранее", /id="form-consent"/.test(index) && !/<input[^>]*id="form-consent"[^>]*\bchecked/.test(index));
check("старое окно политики убрано", !index.includes("privacy-modal"));
check("в подвале верный текст для каждой версии", index.includes('data-mode="demo"') && index.includes('data-mode="production"') && app.includes('getAttribute("data-mode") !== CONFIG.orderMode'));
check("у обещания PDF есть пометка", /PDF не формируется/.test(index));
for (const [name, html] of [["согласие", consent], ["политика", policy]]) {
  check(`${name}: без встроенных стилей, скриптов и чужих адресов`, html !== "" && !/<script|<style| style=| on\w+=|https?:\/\//i.test(html));
  check(`${name}: названы хостинг, заглушки и две версии сайта`, /Beget/.test(html) && /\[ЗАГЛУШКА/.test(html) && /две версии/.test(html));
}
check("политика честно говорит о браузере, IP и http", /Браузер запоминает/.test(policy) && /IP-адрес/.test(policy) && /по http/.test(policy));
console.log(failed ? `\nНе пройдено проверок: ${failed}` : "\nВсе проверки согласия пройдены.");
process.exit(failed ? 1 : 0);
