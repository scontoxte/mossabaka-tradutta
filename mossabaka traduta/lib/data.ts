import categoriesJson from "@/data/categories.json";
import questionsJson from "@/data/questions.json";
import questionsItJson from "@/data/questions.it.json";
import { CATEGORY_META } from "./categories";
import type { Category, CategoryRecord, Question, QuestionRecord } from "./types";

interface ItalianTranslation {
  question: string;
  options: string[];
}

const categoryRecords = categoriesJson as CategoryRecord[];
const questionRecords = questionsJson as QuestionRecord[];
const italianTranslations = questionsItJson as Record<string, ItalianTranslation>;

export const CATEGORIES: Category[] = categoryRecords.map((category) => ({
  ...category,
  ...(CATEGORY_META[category.id] ?? {
    slug: `category-${category.id}`,
    description: "",
    accent: "#0f766e",
  }),
}));

export const QUESTIONS: Question[] = questionRecords.map((question) => {
  const translation = italianTranslations[question.id];
  return {
    ...question,
    correctAnswerIndex: question.correctAnswerIndex as Question["correctAnswerIndex"],
    questionIt: translation?.question,
    optionsIt: translation?.options,
  };
});

export const TOTAL_QUESTIONS = QUESTIONS.length;
export const TOTAL_CATEGORIES = CATEGORIES.length;

const categoryById = new Map(CATEGORIES.map((category) => [category.id, category]));

export function getCategory(id: number): Category | undefined {
  return categoryById.get(id);
}

export function getCategoryName(id: number): string {
  return categoryById.get(id)?.name ?? `القسم ${id}`;
}

export function questionsForCategory(categoryId: number): Question[] {
  return QUESTIONS.filter((question) => question.categoryId === categoryId);
}

export function getQuestion(id: string): Question | undefined {
  return QUESTIONS.find((question) => question.id === id);
}

/** Aggregate counts used across the UI. */
export const DATASET_STATS = {
  categories: CATEGORIES.length,
  questions: QUESTIONS.length,
  optionsPerQuestion: 3,
  answersPerQuestion: 1,
} as const;
