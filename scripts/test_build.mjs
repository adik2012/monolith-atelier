// Тест: скрипт сборки лежит в проекте и подходит к нынешнему коду. Запуск из корня: node scripts/test_build.mjs
import fs from "node:fs";
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n") : "");
const ps = read("scripts/build-production.ps1");
let failed = 0;
const check = (title, ok) => { console.log(`${ok ? "OK    " : "ОШИБКА"} ${title}`); if (!ok) failed += 1; };
check("скрипт сборки лежит в scripts", ps !== "");
check("в нём нет личных путей", ps !== "" && !/[A-Z]:\\Users\\/i.test(ps));
check("в нём нет готового секретного ключа", ps !== "" && !/[0-9a-f]{32}/i.test(ps));
for (const [file, fragment] of [
  ["app.js", 'const CONFIG = { orderMode: "demo" };'],
  ["app.js", 'if (window.location.protocol !== "https:")'],
  ["index.html", 'class="demo-banner"'],
  ["index.html", 'class="form-demo-warning"'],
  ["index.html", 'class="footer-demo-note"'],
  ["send.php", "const ORDER_MODE = 'demo';"],
]) check(`замена находит своё место в ${file}: ${fragment}`, ps.includes(fragment) && read(file).includes(fragment));
for (const page of ["index.html", "soglasie.html", "politika.html", "send.php", ".htaccess"]) {
  check(`в архив попадает ${page}`, fs.existsSync(page) && new RegExp(`tar\\.exe[^\\n]* ${page.replace(".", "\\.")}[ \\n]`).test(ps));
}
console.log(failed ? `\nНе пройдено проверок: ${failed}` : "\nВсе проверки сборки пройдены.");
process.exit(failed ? 1 : 0);
