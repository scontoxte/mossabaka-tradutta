#!/usr/bin/env node
/**
 * Independent validation of the extracted quiz dataset against the source HTML.
 *
 * Checks
 *  - 14 categories exist and are consistent across categories.json / questions.json / answer key
 *  - every question has exactly 3 non-empty options
 *  - every question id is unique and matches its category/number
 *  - every correctAnswerIndex is a valid 0..2 and matches the answer key
 *  - question numbering is contiguous (no missing / duplicated questions)
 *  - no duplicated question text or duplicated options
 *  - no option still carries an أ/ب/ج label
 *  - no UTF-8 replacement characters (encoding damage)
 *
 * Exit code 1 on any error. Writes data/validation-report.json.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const readJson = (relative) => JSON.parse(readFileSync(join(ROOT, relative), "utf8"));

const categories = readJson("data/categories.json");
const questions = readJson("data/questions.json");
const sourceHtml = readFileSync(join(ROOT, "data", "source", "quiz-source.html"), "utf8");

const EXPECTED_CATEGORIES = 14;
const EXPECTED_QUESTIONS = 197;
const LETTER_TO_INDEX = { أ: 0, ا: 0, ب: 1, ج: 2 };

const errors = [];
const warnings = [];
const checks = [];

function check(name, condition, detail = "") {
  checks.push({ name, passed: Boolean(condition), detail });
  if (!condition) errors.push(detail ? `${name}: ${detail}` : name);
  return Boolean(condition);
}

function clean(value) {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

// ---------------------------------------------------------------------------
// 1. Re-parse the answer key from the source document, independently.
// ---------------------------------------------------------------------------
const tableMatch = sourceHtml.match(/<table class="answer-key">([\s\S]*?)<\/table>/i);
const answerKey = new Map(); // "category-question" -> { letter, index, categoryName }
const answerKeyByCategory = new Map();
if (tableMatch) {
  for (const row of tableMatch[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) =>
      clean(cell[1]),
    );
    if (cells.length < 2) continue;
    const heading = cells[0].match(/^(\d+)\s*[.)\-]\s*(.+)$/);
    if (!heading) continue;
    const categoryNumber = Number(heading[1]);
    const categoryName = heading[2].trim();
    const entries = cells[1]
      .split("|")
      .map((part) => part.trim())
      .filter(Boolean);
    for (const entry of entries) {
      const match = entry.match(/^(\d+)\s*:\s*([أابج])$/);
      if (!match) {
        errors.push(`Unreadable answer-key entry: "${entry}"`);
        continue;
      }
      const key = `${categoryNumber}-${Number(match[1])}`;
      if (answerKey.has(key)) errors.push(`Answer key contains duplicate entry ${key}`);
      answerKey.set(key, {
        letter: match[2],
        index: LETTER_TO_INDEX[match[2]],
        categoryName,
      });
    }
    answerKeyByCategory.set(categoryNumber, {
      name: categoryName,
      count: entries.length,
    });
  }
} else {
  errors.push("Answer-key table not found in source HTML");
}

// ---------------------------------------------------------------------------
// 2. Categories
// ---------------------------------------------------------------------------
check("14 categories exist", categories.length === EXPECTED_CATEGORIES, `found ${categories.length}`);
check(
  "category ids are 1..14",
  categories.every((category, index) => category.id === index + 1),
  categories.map((category) => category.id).join(","),
);
check(
  "category names are unique and non-empty",
  new Set(categories.map((category) => category.name)).size === categories.length &&
    categories.every((category) => category.name.length > 0),
);
for (const category of categories) {
  const answerRow = answerKeyByCategory.get(category.id);
  check(
    `answer-key row exists for category ${category.id}`,
    Boolean(answerRow),
    category.name,
  );
  if (answerRow) {
    check(
      `answer-key name matches category ${category.id}`,
      answerRow.name === category.name,
      `"${category.name}" != "${answerRow.name}"`,
    );
  }
}

// ---------------------------------------------------------------------------
// 3. Per-question checks
// ---------------------------------------------------------------------------
const ids = new Set();
const textSeen = new Map();
for (const question of questions) {
  const where = question.id ?? "(missing id)";
  check("question id is unique", typeof question.id === "string" && !ids.has(question.id), where);
  ids.add(question.id);
  check(
    "question id matches category/number",
    question.id === `category-${question.categoryId}-question-${question.questionNumber}`,
    where,
  );
  check(
    "question category exists",
    categories.some((category) => category.id === question.categoryId),
    where,
  );
  check(
    "question text is non-empty",
    typeof question.question === "string" && question.question.trim().length > 0,
    where,
  );
  check(
    "exactly 3 options",
    Array.isArray(question.options) && question.options.length === 3,
    `${where}: ${question.options?.length}`,
  );
  check(
    "options are non-empty strings",
    Array.isArray(question.options) &&
      question.options.every((option) => typeof option === "string" && option.trim().length > 0),
    where,
  );
  check(
    "options are distinct",
    Array.isArray(question.options) && new Set(question.options).size === question.options.length,
    where,
  );
  check(
    "options have no أ/ب/ج label",
    Array.isArray(question.options) &&
      question.options.every((option) => !/^\s*[أابج]\s*[).]/.test(option)),
    where,
  );
  check(
    "correctAnswerIndex is 0, 1 or 2",
    Number.isInteger(question.correctAnswerIndex) &&
      question.correctAnswerIndex >= 0 &&
      question.correctAnswerIndex <= 2,
    `${where}: ${question.correctAnswerIndex}`,
  );
  const keyEntry = answerKey.get(`${question.categoryId}-${question.questionNumber}`);
  check("question matches answer key", Boolean(keyEntry), where);
  if (keyEntry) {
    check(
      "correctAnswerIndex matches answer key",
      question.correctAnswerIndex === keyEntry.index,
      `${where}: dataset ${question.correctAnswerIndex} (${question.correctAnswerLetter}) vs key ${keyEntry.index} (${keyEntry.letter})`,
    );
  }
  check(
    "question text is not duplicated",
    !textSeen.has(question.question),
    `${where} duplicates ${textSeen.get(question.question)}`,
  );
  if (!textSeen.has(question.question)) textSeen.set(question.question, question.id);
  if (typeof question.question === "string" && question.question.includes("\uFFFD")) {
    errors.push(`${where}: contains UTF-8 replacement character`);
  }
}

// ---------------------------------------------------------------------------
// 4. Completeness: contiguous numbering, counts, no orphan answers
// ---------------------------------------------------------------------------
check(
  `total questions equals ${EXPECTED_QUESTIONS}`,
  questions.length === EXPECTED_QUESTIONS,
  `found ${questions.length}`,
);
check(
  "answer key has one entry per question",
  answerKey.size === questions.length,
  `answer key ${answerKey.size}, questions ${questions.length}`,
);

for (const category of categories) {
  const own = questions
    .filter((question) => question.categoryId === category.id)
    .map((question) => question.questionNumber)
    .sort((a, b) => a - b);
  const expected = Array.from({ length: own.length }, (_, index) => index + 1);
  check(
    `category ${category.id} numbering is contiguous`,
    own.length === expected.length && own.every((number, index) => number === expected[index]),
    `[${own.join(",")}]`,
  );
  const answerRow = answerKeyByCategory.get(category.id);
  check(
    `category ${category.id} count matches answer key`,
    answerRow?.count === own.length,
    `questions ${own.length}, answers ${answerRow?.count}`,
  );
  check(
    `category ${category.id} count matches categories.json`,
    category.questionCount === own.length,
    `categories.json ${category.questionCount}, questions ${own.length}`,
  );
}

for (const key of answerKey.keys()) {
  if (!questions.some((question) => `${question.categoryId}-${question.questionNumber}` === key)) {
    errors.push(`Answer key entry ${key} has no matching question`);
  }
}

// ---------------------------------------------------------------------------
// 5. Report
// ---------------------------------------------------------------------------
const answerDistribution = [0, 1, 2].map(
  (index) => questions.filter((question) => question.correctAnswerIndex === index).length,
);

const report = {
  generatedAt: new Date().toISOString(),
  passed: errors.length === 0,
  expected: { categories: EXPECTED_CATEGORIES, questions: EXPECTED_QUESTIONS },
  actual: {
    categories: categories.length,
    questions: questions.length,
    answerKeyEntries: answerKey.size,
    correctAnswerDistribution: {
      first: answerDistribution[0],
      second: answerDistribution[1],
      third: answerDistribution[2],
    },
  },
  checks: checks.length,
  checksPassed: checks.filter((entry) => entry.passed).length,
  errors,
  warnings,
  perCategory: categories.map((category) => ({
    id: category.id,
    name: category.name,
    questions: questions.filter((question) => question.categoryId === category.id).length,
    answers: answerKeyByCategory.get(category.id)?.count ?? 0,
  })),
};

writeFileSync(
  join(ROOT, "data", "validation-report.json"),
  `${JSON.stringify(report, null, 2)}\n`,
  "utf8",
);

console.log("Quiz dataset validation");
console.log("=======================");
console.log(`checks:  ${report.checksPassed}/${report.checks} passed`);
console.log(`categories: ${report.actual.categories} (expected ${EXPECTED_CATEGORIES})`);
console.log(`questions:  ${report.actual.questions} (expected ${EXPECTED_QUESTIONS})`);
console.log(`answers:    ${report.actual.answerKeyEntries}`);
console.log(
  `answer distribution: أ=${answerDistribution[0]} ب=${answerDistribution[1]} ج=${answerDistribution[2]}`,
);
console.log("");
for (const row of report.perCategory) {
  console.log(`  ${String(row.id).padStart(2)}. ${row.name.padEnd(30)} ${row.questions} questions / ${row.answers} answers`);
}
console.log("");
if (errors.length) {
  console.error(`FAILED with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exitCode = 1;
} else {
  console.log("RESULT: PASS — dataset is complete, consistent and matches the answer key.");
}
