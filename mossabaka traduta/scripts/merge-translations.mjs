#!/usr/bin/env node
/**
 * Merges the per-category Italian translations into data/questions.it.json.
 *
 *  - reads data/translations/category-<n>.it.json (written by the translation pass)
 *  - checks that every question of data/questions.json has exactly one translation
 *    with the same number of options as the Arabic source
 *  - rejects empty strings, unknown ids and Arabic script left in the Italian text
 *  - writes data/questions.it.json ordered exactly like data/questions.json
 *
 * Exit code 1 on any error (the existing questions.it.json is left untouched).
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const readJson = (relative) => JSON.parse(readFileSync(join(ROOT, relative), "utf8"));

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const EXPECTED_CATEGORIES = 14;

const questions = readJson("data/questions.json");
const questionById = new Map(questions.map((question) => [question.id, question]));
const translationDir = join(ROOT, "data", "translations");

const files = readdirSync(translationDir)
  .filter((name) => /^category-\d+\.it\.json$/.test(name))
  .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));

const errors = [];
if (files.length !== EXPECTED_CATEGORIES) {
  errors.push(`Expected ${EXPECTED_CATEGORIES} translation files, found ${files.length}`);
}

const merged = new Map();
for (const file of files) {
  let entries;
  try {
    entries = JSON.parse(readFileSync(join(translationDir, file), "utf8"));
  } catch (error) {
    errors.push(`${file}: invalid JSON (${error.message})`);
    continue;
  }
  for (const [id, entry] of Object.entries(entries)) {
    if (merged.has(id)) errors.push(`Duplicate translation id ${id} (${file})`);
    merged.set(id, entry);
  }
}

for (const [id, entry] of merged) {
  const question = questionById.get(id);
  if (!question) {
    errors.push(`Unknown question id: ${id}`);
    continue;
  }
  if (typeof entry?.question !== "string" || !entry.question.trim()) {
    errors.push(`${id}: missing Italian question`);
  }
  if (!Array.isArray(entry?.options) || entry.options.length !== question.options.length) {
    errors.push(`${id}: expected ${question.options.length} Italian options`);
  } else {
    entry.options.forEach((option, index) => {
      if (typeof option !== "string" || !option.trim()) {
        errors.push(`${id}: empty Italian option ${index}`);
      }
    });
  }
  const text = `${entry?.question ?? ""} ${(entry?.options ?? []).join(" ")}`;
  if (ARABIC_SCRIPT.test(text)) errors.push(`${id}: Italian text still contains Arabic script`);
}

for (const question of questions) {
  if (!merged.has(question.id)) errors.push(`Missing translation for ${question.id}`);
}

if (errors.length > 0) {
  console.error(`Translation merge failed with ${errors.length} error(s):`);
  for (const error of errors.slice(0, 30)) console.error(`  - ${error}`);
  if (errors.length > 30) console.error(`  … and ${errors.length - 30} more`);
  process.exit(1);
}

const ordered = {};
for (const question of questions) {
  const entry = merged.get(question.id);
  ordered[question.id] = { question: entry.question, options: entry.options };
}

writeFileSync(
  join(ROOT, "data", "questions.it.json"),
  `${JSON.stringify(ordered, null, 2)}\n`,
  "utf8",
);

console.log(
  `Merged ${Object.keys(ordered).length} Italian translations from ${files.length} categories into data/questions.it.json`,
);
