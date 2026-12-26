import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "..");
const require = createRequire(import.meta.url);
const { calculateEstimate } = require("../app.js");
const phpFile = path.join(projectRoot, "send.php");
const numericFields = [
  "corpus_cost",
  "top_cost",
  "hardware_cost",
  "addons_cost",
  "total_price",
  "discount_amount",
  "final_price",
  "lead_time_days"
];

const goldenVectors = [
  {
    id: "V-01",
    params: { layout: "L_ISLAND", length_dm: 40, height_tier: "H_CEILING", facade: "F_FENIX", top: "T_QUARTZ", hardware: "H_BLUM", addons: ["OPT_LED", "OPT_GLASS"], promo_code: "" },
    expected: { corpus_cost: 416600, top_cost: 136000, hardware_cost: 88000, addons_cost: 46000, total_price: 686600, discount_amount: 0, final_price: 686600, lead_time_days: 28 }
  },
  {
    id: "V-02",
    params: { layout: "L_CORNER", length_dm: 35, height_tier: "H_CEILING", facade: "F_ENAMEL", top: "T_ACRYLIC", hardware: "H_BLUM", addons: ["OPT_LED", "OPT_SINK_UNDER"], promo_code: "" },
    expected: { corpus_cost: 270200, top_cost: 84000, hardware_cost: 77000, addons_cost: 32000, total_price: 463200, discount_amount: 0, final_price: 463200, lead_time_days: 24 }
  },
  {
    id: "V-03",
    params: { layout: "L_STRAIGHT", length_dm: 30, height_tier: "H_CEILING", facade: "F_SOFT", top: "T_HPL", hardware: "H_COMFORT", addons: ["OPT_LED"], promo_code: "" },
    expected: { corpus_cost: 161000, top_cost: 42000, hardware_cost: 33000, addons_cost: 18000, total_price: 254000, discount_amount: 0, final_price: 254000, lead_time_days: 20 }
  },
  {
    id: "V-04",
    params: { layout: "L_USHAPE", length_dm: 45, height_tier: "H_CEILING", facade: "F_FENIX", top: "T_QUARTZ", hardware: "H_BLUM", addons: ["OPT_LED", "OPT_GLASS", "OPT_SINK_UNDER"], promo_code: "" },
    expected: { corpus_cost: 440100, top_cost: 153000, hardware_cost: 99000, addons_cost: 60000, total_price: 752100, discount_amount: 0, final_price: 752100, lead_time_days: 26 }
  },
  {
    id: "V-05",
    params: { layout: "L_WARDROBE", length_dm: 35, height_tier: "H_CEILING", facade: "F_FENIX", top: "T_NONE", hardware: "H_BLUM", addons: ["OPT_LED", "OPT_GLASS"], promo_code: "" },
    expected: { corpus_cost: 290400, top_cost: 0, hardware_cost: 77000, addons_cost: 46000, total_price: 413400, discount_amount: 0, final_price: 413400, lead_time_days: 18 }
  },
  {
    id: "V-06",
    params: { layout: "L_WARDROBE", length_dm: 25, height_tier: "H_CEILING", facade: "F_SOFT", top: "T_NONE", hardware: "H_COMFORT", addons: ["OPT_LED"], promo_code: "" },
    expected: { corpus_cost: 134200, top_cost: 0, hardware_cost: 27500, addons_cost: 18000, total_price: 179700, discount_amount: 0, final_price: 179700, lead_time_days: 18 }
  },
  {
    id: "V-07",
    params: { layout: "L_STRAIGHT", length_dm: 15, height_tier: "H_STD", facade: "F_SOFT", top: "T_HPL", hardware: "H_COMFORT", addons: [], promo_code: "" },
    expected: { corpus_cost: 66000, top_cost: 21000, hardware_cost: 16500, addons_cost: 0, total_price: 103500, discount_amount: 0, final_price: 103500, lead_time_days: 20 }
  },
  {
    id: "V-08",
    params: { layout: "L_ISLAND", length_dm: 80, height_tier: "H_CEILING", facade: "F_FENIX", top: "T_QUARTZ", hardware: "H_BLUM", addons: ["OPT_LED", "OPT_GLASS", "OPT_SINK_UNDER"], promo_code: "MONOLITH5" },
    expected: { corpus_cost: 798200, top_cost: 272000, hardware_cost: 176000, addons_cost: 60000, total_price: 1306200, discount_amount: 39900, final_price: 1266300, lead_time_days: 28 }
  },
  {
    id: "V-09",
    params: { layout: "L_STRAIGHT", length_dm: 30, height_tier: "H_CEILING", facade: "F_SOFT", top: "T_HPL", hardware: "H_COMFORT", addons: ["OPT_LED"], promo_code: "monolith5 " },
    expected: { corpus_cost: 161000, top_cost: 42000, hardware_cost: 33000, addons_cost: 18000, total_price: 254000, discount_amount: 8100, final_price: 245900, lead_time_days: 20 }
  },
  {
    id: "V-10",
    params: { layout: "L_WARDROBE", length_dm: 35, height_tier: "H_STD", facade: "F_SOFT", top: "T_NONE", hardware: "H_COMFORT", addons: ["OPT_LED", "OPT_LED"], promo_code: "" },
    expected: { corpus_cost: 154000, top_cost: 0, hardware_cost: 38500, addons_cost: 18000, total_price: 210500, discount_amount: 0, final_price: 210500, lead_time_days: 18 }
  },
  {
    id: "V-11",
    params: { layout: "L_ISLAND", length_dm: 40, height_tier: "H_CEILING", facade: "F_FENIX", top: "T_QUARTZ", hardware: "H_BLUM", addons: ["OPT_LED", "OPT_GLASS"], promo_code: "MONOLITH5" },
    expected: { corpus_cost: 416600, top_cost: 136000, hardware_cost: 88000, addons_cost: 46000, total_price: 686600, discount_amount: 20800, final_price: 665800, lead_time_days: 28 }
  }
];

function requestFrom(params, overrides = {}) {
  return {
    ...params,
    gift: "GIFT_BLUEPRINT",
    action_type: "ACT_ESTIMATE",
    name: "Тестовый пользователь",
    phone: "+7 (900) 000-00-00",
    comment: "",
    consent: true,
    website: "",
    ...overrides
  };
}

function runPhpRaw(input) {
  const result = spawnSync("php", [phpFile, "--stdin"], {
    cwd: projectRoot,
    encoding: "utf8",
    input,
    maxBuffer: 1024 * 1024,
    windowsHide: true
  });

  if (result.error) {
    throw new Error(`Could not start PHP CLI: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`PHP CLI exited ${result.status}: ${result.stderr}`);
  }

  try {
    return JSON.parse(result.stdout);
  } catch (error) {
    throw new Error(`PHP CLI did not return JSON: ${result.stdout || result.stderr}`);
  }
}

function runPhpRequest(params, overrides = {}) {
  return runPhpRaw(JSON.stringify(requestFrom(params, overrides)));
}

function compareEstimate(actual, expected, label) {
  for (const field of numericFields) {
    assert.equal(actual[field], expected[field], `${label}: ${field}`);
    assert.equal(Number.isSafeInteger(actual[field]), true, `${label}: ${field} must be an integer`);
  }
}

function snapshotPath(targetPath) {
  try {
    const stat = fs.statSync(targetPath);
    if (!stat.isDirectory()) {
      return { type: "file", size: stat.size, mtimeMs: stat.mtimeMs };
    }

    return {
      type: "directory",
      mtimeMs: stat.mtimeMs,
      entries: fs.readdirSync(targetPath).sort().map((entry) => ({
        name: entry,
        snapshot: snapshotPath(path.join(targetPath, entry))
      }))
    };
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

function expectError(label, rawOrRequest, expectedCode) {
  const response = typeof rawOrRequest === "string"
    ? runPhpRaw(rawOrRequest)
    : runPhpRaw(JSON.stringify(rawOrRequest));
  assert.equal(response.ok, false, `${label}: request should fail`);
  assert.equal(response.error, expectedCode, `${label}: error code`);
}

function runGoldenVectors() {
  for (const vector of goldenVectors) {
    const jsEstimate = calculateEstimate(vector.params);
    compareEstimate(jsEstimate, vector.expected, `${vector.id} app.js`);

    const response = runPhpRequest(vector.params);
    assert.equal(response.ok, true, `${vector.id}: ok`);
    assert.equal(response.mode, "demo", `${vector.id}: mode`);
    assert.match(response.spec_number, /^MNL-\d{4}-\d{4}$/u, `${vector.id}: server specification number`);
    compareEstimate(response.estimate, vector.expected, `${vector.id} send.php`);
  }
  console.log("Block A — Golden Vectors Parity: 11/11 passed.");
}

function runCombinatorialMatrix() {
  const layouts = ["L_STRAIGHT", "L_CORNER", "L_USHAPE", "L_ISLAND", "L_WARDROBE"];
  const lengths = Array.from({ length: 14 }, (_, index) => 15 + index * 5);
  const heights = ["H_STD", "H_CEILING"];
  const facades = ["F_SOFT", "F_ENAMEL", "F_FENIX"];
  const tops = ["T_HPL", "T_ACRYLIC", "T_QUARTZ", "T_NONE"];
  const hardware = ["H_COMFORT", "H_BLUM"];
  const addonSets = [
    [],
    ["OPT_LED"],
    ["OPT_GLASS"],
    ["OPT_SINK_UNDER"],
    ["OPT_LED", "OPT_GLASS"],
    ["OPT_LED", "OPT_SINK_UNDER"],
    ["OPT_GLASS", "OPT_SINK_UNDER"],
    ["OPT_LED", "OPT_GLASS", "OPT_SINK_UNDER"]
  ];

  let cases = 0;
  const casesToRun = layouts.length * lengths.length * heights.length * facades.length;
  for (let index = 0; index < casesToRun; index += 1) {
    const params = {
      layout: layouts[index % layouts.length],
      length_dm: lengths[Math.floor(index / layouts.length) % lengths.length],
      height_tier: heights[Math.floor(index / (layouts.length * lengths.length)) % heights.length],
      facade: facades[Math.floor(index / (layouts.length * lengths.length * heights.length)) % facades.length],
      top: tops[Math.floor(index / 2) % tops.length],
      hardware: hardware[Math.floor(index / 4) % hardware.length],
      addons: addonSets[index % addonSets.length],
      promo_code: index % 2 === 0 ? "" : " monolith5 "
    };
    const expected = calculateEstimate(params);
    const response = runPhpRequest(params);

    assert.equal(response.ok, true, `matrix case ${index + 1}: ok`);
    assert.equal(response.mode, "demo", `matrix case ${index + 1}: mode`);
    compareEstimate(response.estimate, expected, `matrix case ${index + 1}`);
    cases += 1;
  }

  assert.ok(cases >= 100, "matrix must cover at least 100 configurations");
  console.log(`Block B — Combinatorial Matrix Parity: ${cases} configurations passed.`);
}

function runZeroTrustCases() {
  const baseParams = goldenVectors[0].params;
  const baseRequest = requestFrom(baseParams);
  const negatives = [
    ["extra client price", { ...baseRequest, total_price: 100 }, "invalid_request"],
    ["length as string", { ...baseRequest, length_dm: "40" }, "invalid_length"],
    ["addons as string", { ...baseRequest, addons: "OPT_LED" }, "invalid_request"],
    ["length below minimum", { ...baseRequest, length_dm: 10 }, "invalid_length"],
    ["length above maximum", { ...baseRequest, length_dm: 85 }, "invalid_length"],
    ["length off step", { ...baseRequest, length_dm: 33 }, "invalid_length"],
    ["unknown layout", { ...baseRequest, layout: "L_UNKNOWN" }, "invalid_request"],
    ["unknown facade", { ...baseRequest, facade: "F_UNKNOWN" }, "invalid_request"],
    ["unknown addon", { ...baseRequest, addons: ["OPT_UNKNOWN"] }, "invalid_request"],
    ["sink gift below threshold", requestFrom(goldenVectors[2].params, { gift: "GIFT_SINK" }), "invalid_gift"],
    ["consent false", { ...baseRequest, consent: false }, "consent_required"],
    ["consent string", { ...baseRequest, consent: "true" }, "consent_required"],
    ["invalid phone", { ...baseRequest, phone: "12345" }, "invalid_phone"],
    ["one-character name", { ...baseRequest, name: "А" }, "invalid_name"],
    ["newline in name", { ...baseRequest, name: "Иван\nСидоров" }, "invalid_name"],
    ["NUL in name", { ...baseRequest, name: "Иван\u0000Сидоров" }, "invalid_name"]
  ];

  const negativeCount = [];
  expectError("malformed JSON", '{"layout":', "bad_json");
  negativeCount.push("malformed JSON");
  expectError("oversized body", "x".repeat(16385), "body_too_large");
  negativeCount.push("oversized body");

  for (const [label, request, code] of negatives) {
    expectError(label, request, code);
    negativeCount.push(label);
  }

  const honeypotResponse = runPhpRequest(baseParams, { website: "https://spam.example" });
  assert.deepEqual(Object.keys(honeypotResponse).sort(), ["mode", "ok"]);
  assert.equal(honeypotResponse.ok, true);
  assert.equal(honeypotResponse.mode, "demo");
  assert.equal(Object.hasOwn(honeypotResponse, "estimate"), false);
  negativeCount.push("honeypot");

  const eligibleSinkParams = {
    layout: "L_STRAIGHT",
    length_dm: 45,
    height_tier: "H_STD",
    facade: "F_SOFT",
    top: "T_HPL",
    hardware: "H_COMFORT",
    addons: ["OPT_LED", "OPT_GLASS"],
    promo_code: "MONOLITH5"
  };
  const thresholdEstimate = calculateEstimate(eligibleSinkParams);
  assert.equal(thresholdEstimate.total_price, 356500);
  assert.equal(thresholdEstimate.final_price, 346600);
  assert.ok(thresholdEstimate.total_price >= 350000 && thresholdEstimate.final_price < 350000);
  const eligibleSinkResponse = runPhpRequest(eligibleSinkParams, { gift: "GIFT_SINK" });
  assert.equal(eligibleSinkResponse.ok, true, "GIFT_SINK eligibility uses total before discount");
  assert.equal(eligibleSinkResponse.mode, "demo");
  compareEstimate(eligibleSinkResponse.estimate, thresholdEstimate, "eligible GIFT_SINK");
  negativeCount.push("GIFT_SINK eligible before discount");

  console.log(`Block C — Zero-Trust Negative & Mutation Cases: ${negativeCount.length} cases passed.`);
}

function runStaticAudit() {
  const read = (relativePath) => fs.readFileSync(path.join(projectRoot, relativePath), "utf8");
  const indexHtml = read("index.html");
  const appJs = read("app.js");
  const css = read("styles.css");
  const htaccess = read(".htaccess");

  assert.doesNotMatch(indexHtml, /\bstyle\s*=/iu, "index.html must not contain style attributes");
  assert.doesNotMatch(indexHtml, /<style\b/iu, "index.html must not contain style tags");
  assert.doesNotMatch(indexHtml, /\bonclick\s*=/iu, "index.html must not contain inline click handlers");
  assert.doesNotMatch(indexHtml, /https?:\/\//iu, "index.html must not contain external URLs");
  assert.doesNotMatch(appJs, /\.style\./u, "app.js must not access element.style");
  assert.doesNotMatch(appJs, /innerHTML/iu, "app.js must not use innerHTML");

  const splitClasses = new Set(Array.from(css.matchAll(/\.split-(\d+)\b/gu), (match) => Number(match[1])));
  assert.equal(splitClasses.size, 101, "styles.css must define all split classes");
  for (let value = 0; value <= 100; value += 1) {
    assert.equal(splitClasses.has(value), true, `missing .split-${value}`);
  }
  assert.match(css, /@font-face\s*\{/u, "styles.css must define local font faces");

  const imageFiles = [
    "hero-monolith-kitchen.jpg",
    "cad-blueprint-kitchen.jpg",
    "real-mounted-kitchen.jpg",
    "project-m01-island.jpg",
    "project-m02-corner.jpg",
    "project-m03-straight.jpg",
    "project-m04-ushape.jpg",
    "project-m05-wardrobe.jpg",
    "project-m06-cabinet.jpg",
    "node-pur-edge-macro.jpg",
    "engineer-laser-kit.jpg"
  ];
  const fontFiles = [
    "manrope-400.woff2",
    "manrope-latin-400.woff2",
    "manrope-600.woff2",
    "manrope-latin-600.woff2",
    "manrope-700.woff2",
    "manrope-latin-700.woff2",
    "jetbrains-mono-500.woff2",
    "jetbrains-mono-latin-500.woff2"
  ];

  for (const file of imageFiles) {
    const assetPath = path.join(projectRoot, "images", file);
    assert.ok(fs.statSync(assetPath).size > 0, `missing or empty image: ${file}`);
    assert.ok(indexHtml.includes(file) || css.includes(file), `image is not referenced in the page: ${file}`);
  }
  for (const file of fontFiles) {
    const assetPath = path.join(projectRoot, "fonts", file);
    assert.ok(fs.statSync(assetPath).size > 0, `missing or empty font: ${file}`);
    assert.ok(css.includes(file), `font is not referenced in styles.css: ${file}`);
  }

  assert.match(htaccess, /Content-Security-Policy/u);
  assert.match(htaccess, /style-src 'self'/u);
  assert.match(htaccess, /script-src 'self'/u);
  assert.ok(htaccess.includes('FilesMatch "\\.(md|csv|log)$"'), "missing protected-file rule");
  console.log("Block D — Strict CSP & Asset Audit: passed.");
}

function run() {
  assert.equal(typeof calculateEstimate, "function", "app.js must export calculateEstimate");
  const persistenceRoots = [
    path.join(projectRoot, "data"),
    path.resolve(projectRoot, "..", "monolith_private_data")
  ];
  const persistenceBefore = persistenceRoots.map(snapshotPath);

  runGoldenVectors();
  runCombinatorialMatrix();
  runZeroTrustCases();

  assert.deepEqual(
    persistenceRoots.map(snapshotPath),
    persistenceBefore,
    "demo requests must not create or modify files in data or private lead storage"
  );
  runStaticAudit();
  console.log("All test blocks passed.");
}

try {
  run();
} catch (error) {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
}
