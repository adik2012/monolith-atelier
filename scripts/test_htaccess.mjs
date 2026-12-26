// Тест этапа 3: что нельзя скачать с сайта. Запуск из корня проекта: node scripts/test_htaccess.mjs
import fs from "node:fs";
const text = fs.readFileSync(".htaccess", "utf8");
const rules = (pattern) => [...text.matchAll(pattern)].map((m) => new RegExp(m[1].replace("(?i)", ""), m[1].includes("(?i)") ? "i" : ""));
const files = rules(/<FilesMatch "([^"]+)">\s*Require all denied/g);
const paths = rules(/RedirectMatch 404 "?([^"\s]+)"?/g);
const blocked = (url) => files.some((r) => r.test(url.split("/").pop())) || paths.some((r) => r.test(url));
let failed = 0;
const check = (title, ok) => { console.log(`${ok ? "OK    " : "ОШИБКА"} ${title}`); if (!ok) failed += 1; };
for (const url of ["/monolith-prod.zip", "/app.js.bak", "/build-production.ps1", "/send.php.OLD", "/.git/config", "/scripts/test_send.mjs", "/leads.csv", "/.htaccess"]) check(`закрыт ${url}`, blocked(url));
for (const url of ["/", "/index.html", "/app.js", "/send.php", "/politika.html", "/images/hero-monolith-kitchen.jpg", "/legal/script.js", "/.well-known/acme-challenge/x"]) check(`открыт  ${url}`, !blocked(url));
console.log(failed ? `\nНе пройдено проверок: ${failed}` : "\nВсе проверки доступа пройдены.");
process.exit(failed ? 1 : 0);
