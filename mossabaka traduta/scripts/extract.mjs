#!/usr/bin/env node
/**
 * Extracts the quiz dataset from the canonical source HTML document.
 *
 * Source: data/source/quiz-source.html
 * Output: data/categories.json, data/questions.json, data/extraction-report.json
 *
 * The parser is dependency-free on purpose: the source document has a stable,
 * machine-friendly structure (h2.section-title / div.q-item / p.q-text /
 * ul.q-options li / table.answer-key), so a small tolerant tokenizer is both
 * sufficient and easy to audit.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const SOURCE = join(ROOT, "data", "source", "quiz-source.html");
const OUT_DIR = join(ROOT, "data");

const ARABIC_LETTER_TO_INDEX = new Map([
  ["أ", 0],
  ["ا", 0],
  ["ب", 1],
  ["ج", 2],
]);

const NAMED_ENTITIES = new Map([
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["quot", '"'],
  ["apos", "'"],
  ["nbsp", " "],
  ["hellip", "…"],
  ["mdash", "—"],
  ["ndash", "–"],
  ["laquo", "«"],
  ["raquo", "»"],
]);

function decodeEntities(value) {
  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, body) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = Number.parseInt(body.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    if (body.startsWith("#")) {
      const code = Number.parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES.get(body.toLowerCase()) ?? match;
  });
}

function stripTags(value) {
  return value.replace(/<[^>]*>/g, " ");
}

/** Normalizes display text while preserving the original Arabic wording. */
function cleanText(value) {
  return decodeEntities(stripTags(value))
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b\u200e\u200f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Converts Arabic-Indic digits to ASCII digits without touching letters. */
function normalizeDigits(value) {
  return value
    .replace(/[٠-٩]/g, (digit) => String(digit.codePointAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.codePointAt(0) - 0x06f0));
}

function stripQuestionNumber(value) {
  return value.replace(/^\s*\d+\s*[.)\-–—]\s*/, "").trim();
}

function stripOptionLabel(value) {
  // Only strip a leading أ/ب/ج marker, never the same letter when it is part
  // of the answer itself (e.g. "أبو بكر" must stay untouched).
  return value.replace(/^\s*[أابج]\s*[).\-–—]\s*/, "").trim();
}

function parseAnswerKey(tableHtml) {
  const rows = [...tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  const entries = [];
  const rowSummaries = [];
  for (const row of rows) {
    const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) =>
      cleanText(cell[1]),
    );
    if (cells.length < 2) continue; // header row uses <th>
    const label = cells[0];
    const numberMatch = label.match(/^(\d+)\s*[.)\-]\s*(.+)$/);
    if (!numberMatch) continue;
    const categoryNumber = Number(numberMatch[1]);
    const categoryName = numberMatch[2].trim();
    const answers = cells[1]
      .split("|")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const match = part.match(/^(\d+)\s*:\s*([أابج])\s*$/);
        if (!match) {
          throw new Error(`Unreadable answer-key entry "${part}" in row "${label}"`);
        }
        const questionNumber = Number(match[1]);
        const letter = match[2];
        const optionIndex = ARABIC_LETTER_TO_INDEX.get(letter);
        if (optionIndex === undefined) {
          throw new Error(`Unknown answer letter "${letter}" in row "${label}"`);
        }
        return { questionNumber, letter, optionIndex };
      });
    rowSummaries.push({
      categoryNumber,
      categoryName,
      answers: answers.length,
    });
    for (const answer of answers) {
      entries.push({ categoryNumber, categoryName, ...answer });
    }
  }
  return { entries, rowSummaries };
}

function main() {
  const html = readFileSync(SOURCE, "utf8");

  const bodyStart = html.indexOf('<div contenteditable="true">');
  if (bodyStart === -1) throw new Error("Could not locate the document body container");
  let body = html.slice(bodyStart).replace(/<script[\s\S]*?<\/script>/gi, "");

  const headingMatches = [...body.matchAll(/<h2 class="section-title">([\s\S]*?)<\/h2>/gi)];
  if (headingMatches.length === 0) throw new Error("No section headings found");

  const sections = headingMatches.map((match, index) => {
    const start = match.index + match[0].length;
    const end =
      index + 1 < headingMatches.length ? headingMatches[index + 1].index : body.length;
    return {
      title: cleanText(match[1]),
      content: body.slice(start, end),
    };
  });

  const categories = [];
  const questions = [];
  const warnings = [];

  for (const section of sections) {
    const isAnswerKey = section.title.includes("مفتاح الإجابات");
    if (isAnswerKey) continue;

    const categoryId = categories.length + 1;
    const titleMatch = section.title.match(/^القسم\s+[^:]+:\s*(.+)$/);
    const name = titleMatch ? titleMatch[1].trim() : section.title.trim();

    const itemMatches = [
      ...section.content.matchAll(/<div class="q-item">([\s\S]*?)<\/div>\s*(?=<div class="q-item">|<h2|$)/gi),
    ];

    const categoryQuestions = [];
    for (const item of itemMatches) {
      const itemHtml = item[1];
      const textMatch = itemHtml.match(/<p class="q-text">([\s\S]*?)<\/p>/i);
      if (!textMatch) {
        warnings.push(`Category ${categoryId} (${name}): q-item without q-text skipped`);
        continue;
      }
      const rawQuestion = cleanText(textMatch[1]);
      const numberMatch = normalizeDigits(rawQuestion).match(/^(\d+)\s*[.)\-–—]\s*/);
      const questionNumber = numberMatch
        ? Number(numberMatch[1])
        : categoryQuestions.length + 1;
      const questionText = stripQuestionNumber(rawQuestion);

      const optionMatches = [
        ...itemHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi),
      ];
      const options = optionMatches.map((option) => stripOptionLabel(cleanText(option[1])));

      if (options.length !== 3) {
        warnings.push(
          `Category ${categoryId} (${name}) question ${questionNumber}: ${options.length} options`,
        );
      }
      if (options.some((option) => option.length === 0)) {
        warnings.push(
          `Category ${categoryId} (${name}) question ${questionNumber}: empty option`,
        );
      }
      if (options.some((option) => /^[أابج]\s*[).]/.test(option))) {
        warnings.push(
          `Category ${categoryId} (${name}) question ${questionNumber}: option label not stripped`,
        );
      }

      categoryQuestions.push({
        id: `category-${categoryId}-question-${questionNumber}`,
        categoryId,
        questionNumber,
        question: questionText,
        options,
      });
    }

    categories.push({
      id: categoryId,
      name,
      sourceHeading: section.title,
      questionCount: categoryQuestions.length,
    });
    questions.push(...categoryQuestions);
  }

  const answerKeySection = sections.find((section) => section.title.includes("مفتاح الإجابات"));
  if (!answerKeySection) throw new Error("Answer-key section not found");
  const tableMatch = answerKeySection.content.match(
    /<table class="answer-key">([\s\S]*?)<\/table>/i,
  );
  if (!tableMatch) throw new Error("Answer-key table not found");
  const { entries: answerEntries, rowSummaries } = parseAnswerKey(tableMatch[1]);

  const answerLookup = new Map(
    answerEntries.map((entry) => [
      `${entry.categoryNumber}-${entry.questionNumber}`,
      entry,
    ]),
  );

  const unmatchedQuestions = [];
  const matchedAnswerKeys = new Set();
  for (const question of questions) {
    const lookupKey = `${question.categoryId}-${question.questionNumber}`;
    const answer = answerLookup.get(lookupKey);
    if (!answer) {
      question.correctAnswerIndex = null;
      unmatchedQuestions.push(question.id);
      continue;
    }
    matchedAnswerKeys.add(lookupKey);
    question.correctAnswerIndex = answer.optionIndex;
    question.correctAnswerLetter = answer.letter;
  }

  const orphanAnswerEntries = answerEntries
    .filter((entry) => !matchedAnswerKeys.has(`${entry.categoryNumber}-${entry.questionNumber}`))
    .map((entry) => `${entry.categoryNumber}-${entry.questionNumber}:${entry.letter}`);

  // Category-name cross-check between question sections and answer-key rows.
  const nameMismatches = [];
  for (const category of categories) {
    const row = rowSummaries.find((summary) => summary.categoryNumber === category.id);
    if (!row) {
      nameMismatches.push(`Missing answer-key row for category ${category.id}`);
      continue;
    }
    if (row.categoryName !== category.name) {
      nameMismatches.push(
        `Category ${category.id}: heading "${category.name}" != answer key "${row.categoryName}"`,
      );
    }
    if (row.answers !== category.questionCount) {
      nameMismatches.push(
        `Category ${category.id}: ${category.questionCount} questions but ${row.answers} answers`,
      );
    }
  }

  const optionDistribution = [0, 1, 2].map(
    (index) => questions.filter((question) => question.correctAnswerIndex === index).length,
  );

  const report = {
    generatedAt: new Date().toISOString(),
    source: "data/source/quiz-source.html",
    sourceBytes: Buffer.byteLength(html, "utf8"),
    summary: {
      categories: categories.length,
      questions: questions.length,
      answerKeyEntries: answerEntries.length,
      matchedQuestions: questions.length - unmatchedQuestions.length,
      unmatchedQuestions: unmatchedQuestions.length,
      orphanAnswerEntries: orphanAnswerEntries.length,
      correctAnswerDistribution: {
        first: optionDistribution[0],
        second: optionDistribution[1],
        third: optionDistribution[2],
      },
    },
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      questionCount: category.questionCount,
      answerCount:
        rowSummaries.find((summary) => summary.categoryNumber === category.id)?.answers ?? 0,
    })),
    warnings,
    unmatchedQuestions,
    orphanAnswerEntries,
    nameMismatches,
  };

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "categories.json"), `${JSON.stringify(categories, null, 2)}\n`, "utf8");
  writeFileSync(join(OUT_DIR, "questions.json"), `${JSON.stringify(questions, null, 2)}\n`, "utf8");
  writeFileSync(join(OUT_DIR, "extraction-report.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");

  console.log("Extraction complete");
  console.log(`  categories: ${categories.length}`);
  console.log(`  questions:  ${questions.length}`);
  console.log(`  answers:    ${answerEntries.length}`);
  console.log(`  warnings:   ${warnings.length}`);
  if (warnings.length) console.log(warnings.slice(0, 10).map((w) => `   - ${w}`).join("\n"));
  if (unmatchedQuestions.length) {
    console.log(`  UNMATCHED QUESTIONS: ${unmatchedQuestions.join(", ")}`);
  }
  if (orphanAnswerEntries.length) {
    console.log(`  ORPHAN ANSWERS: ${orphanAnswerEntries.join(", ")}`);
  }
  if (nameMismatches.length) {
    console.log(`  NAME/COUNT MISMATCHES:\n   - ${nameMismatches.join("\n   - ")}`);
  }
  const invalid = questions.filter(
    (question) =>
      question.options.length !== 3 ||
      question.correctAnswerIndex === null ||
      question.correctAnswerIndex < 0 ||
      question.correctAnswerIndex > 2,
  );
  if (invalid.length > 0) {
    console.error(`  INVALID QUESTIONS: ${invalid.map((question) => question.id).join(", ")}`);
    process.exitCode = 1;
  }
}

main();
