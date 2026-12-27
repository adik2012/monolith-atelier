// Тест: документы не отстают от сайта. Запуск из корня проекта: node scripts/test_docs.mjs
import fs from "node:fs";
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n") : "");
const tz = read("structure.md"), readme = read("README.md"), map = read("MAP.md");
const tests = fs.readdirSync("scripts").filter((f) => /^test_.*\.mjs$/.test(f));
let failed = 0;
const check = (title, ok) => { console.log(`${ok ? "OK    " : "ОШИБКА"} ${title}`); if (!ok) failed += 1; };
check("в ТЗ нет старого номера с годом 2026", !tz.includes("MNL-2026"));
check("в ТЗ описаны страницы согласия и политики", tz.includes("soglasie.html") && !tz.includes("→ модальное окно"));
check("в ТЗ тот же .htaccess, что и на сайте", tz.includes(read(".htaccess").trim()));
check("в README названы все тесты", tests.every((t) => readme.includes(t)));
check("в README нет старой отметки 12/12", !readme.includes("12/12"));
check("карта называет все тесты", tests.every((t) => map.includes(t)));
check("GitHub запускает тесты сам", read(".github/workflows/tests.yml").includes("scripts/test_*.mjs"));
console.log(failed ? `\nНе пройдено проверок: ${failed}` : "\nВсе проверки документов пройдены.");
process.exit(failed ? 1 : 0);
