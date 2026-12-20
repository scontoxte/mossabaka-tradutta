#!/usr/bin/env node
/**
 * Independent validation of the Italian translations.
 *
 * Checks
 *  - data/questions.it.json covers every question exactly once, with no extra ids
 *  - each translation has a non-empty question and one non-empty option per Arabic option
 *  - the Italian option order matches the Arabic option order (same length, same indexes)
 *  - the Italian text contains no Arabic script (it is meant to be a translation)
 *  - the per-category source files and the merged file agree
 *
 * Exit code 1 on any error. Writes data/translation-report.json.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const readJson = (relative) => JSON.parse(readFileSync(join(ROOT, relative), "utf8"));

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const questions = readJson("data/questions.json");
const translations = readJson("data/questions.it.json");

const errors = [];
const warnings = [];
const checks = [];
function check(name, condition, detail = "") {
  checks.push({ name, passed: Boolean(condition), detail });
  if (!condition) errors.push(detail ? `${name}: ${detail}` : name);
}

const questionById = new Map(questions.map((question) => [question.id, question]));

/* 1. Coverage ---------------------------------------------------------------- */
check("translation count matches question count", Object.keys(translations).length === questions.length, `${Object.keys(translations).length} translations for ${questions.length} questions`);
for (const question of questions) {
  check(`translation exists: ${question.id}`, Boolean(translations[question.id]));
}
for (const id of Object.keys(translations)) {
  check(`translation id is known: ${id}`, questionById.has(id));
}

/* 2. Shape and content -------------------------------------------------------- */
for (const [id, entry] of Object.entries(translations)) {
  const question = questionById.get(id);
  if (!question) continue;
  check(`question text: ${id}`, typeof entry.question === "string" && entry.question.trim().length > 0);
  check(
    `option count: ${id}`,
    Array.isArray(entry.options) && entry.options.length === question.options.length,
    `expected ${question.options.length}`,
  );
  if (Array.isArray(entry.options)) {
    entry.options.forEach((option, index) => {
      check(
        `option ${index} non-empty: ${id}`,
        typeof option === "string" && option.trim().length > 0,
      );
    });
  }
  const text = `${entry.question ?? ""} ${(entry.options ?? []).join(" ")}`;
  check(`no Arabic script: ${id}`, !ARABIC_SCRIPT.test(text));
  check(`question translated: ${id}`, entry.question !== question.question);
}

/* 3. Per-category files agree with the merged file ---------------------------- */
const translationDir = join(ROOT, "data", "translations");
const files = readdirSync(translationDir)
  .filter((name) => /^category-\d+\.it\.json$/.test(name))
  .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
check("14 per-category files", files.length === 14, `found ${files.length}`);

let fileEntries = 0;
for (const file of files) {
  const entries = JSON.parse(readFileSync(join(translationDir, file), "utf8"));
  for (const [id, entry] of Object.entries(entries)) {
    fileEntries += 1;
    const merged = translations[id];
    check(
      `merged entry matches ${file}: ${id}`,
      Boolean(merged) &&
        merged.question === entry.question &&
        JSON.stringify(merged.options) === JSON.stringify(entry.options),
    );
  }
}
check("per-category entries match merged count", fileEntries === Object.keys(translations).length, `${fileEntries} vs ${Object.keys(translations).length}`);

/* Report --------------------------------------------------------------------- */
const passed = errors.length === 0;
const checksPassed = checks.filter((entry) => entry.passed).length;
const report = {
  generatedAt: new Date().toISOString(),
  passed,
  questions: questions.length,
  translated: Object.keys(translations).length,
  categoryFiles: files.length,
  options: Object.values(translations).reduce(
    (total, entry) => total + (Array.isArray(entry.options) ? entry.options.length : 0),
    0,
  ),
  checks: checks.length,
  checksPassed,
  errors,
  warnings,
};
writeFileSync(join(ROOT, "data", "translation-report.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");

console.log("Italian translation validation");
console.log("==============================");
console.log(`questions:   ${questions.length}`);
console.log(`translated:  ${Object.keys(translations).length}`);
console.log(`options:     ${report.options}`);
console.log(`checks:      ${checksPassed}/${checks.length} passed`);
if (!passed) {
  console.error(`\nRESULT: FAIL — ${errors.length} error(s)`);
  for (const error of errors.slice(0, 20)) console.error(`  - ${error}`);
  process.exit(1);
}
console.log("\nRESULT: PASS — every question has a complete Italian translation.");
