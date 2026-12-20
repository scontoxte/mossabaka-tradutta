/** Shared domain types for the Islamic knowledge quiz. */

export type OptionIndex = 0 | 1 | 2;

/** A category exactly as extracted from the source document. */
export interface CategoryRecord {
  id: number;
  name: string;
  sourceHeading: string;
  questionCount: number;
}

/** Curated presentation metadata merged with the extracted category record. */
export interface CategoryMeta {
  slug: string;
  description: string;
  accent: string;
}

export interface Category extends CategoryRecord, CategoryMeta {}

/** A question exactly as extracted from the source document. */
export interface QuestionRecord {
  id: string;
  categoryId: number;
  questionNumber: number;
  question: string;
  options: string[];
  correctAnswerIndex: OptionIndex;
  correctAnswerLetter?: string;
}

/**
 * A question enriched with its Italian translation. The Arabic fields are
 * always the source of truth; the Italian text is displayed underneath them.
 */
export type Question = QuestionRecord & {
  questionIt?: string;
  optionsIt?: string[];
};

export type QuizMode = "competition" | "practice";

export type CategoryFilter = "all" | number;

export interface QuizConfig {
  mode: QuizMode;
  categoryId: CategoryFilter;
  questionCount: number | "all";
  timed: boolean;
  secondsPerQuestion: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

/** A question prepared for a session: options may already be shuffled. */
export interface PreparedQuestion {
  id: string;
  categoryId: number;
  questionNumber: number;
  question: string;
  /** Italian translation of the question, when available. */
  questionIt?: string;
  /** Options in display order. */
  options: string[];
  /** Italian translations of `options`, in the same display order. */
  optionsIt?: string[];
  /** Index of the correct option in display order. */
  correctIndex: number;
  originalOptions: string[];
  originalCorrectIndex: number;
}

export interface AnswerState {
  selectedIndex: number | null;
  flagged: boolean;
}

export interface QuizSession {
  id: string;
  config: QuizConfig;
  questions: PreparedQuestion[];
  answers: Record<string, AnswerState>;
  currentIndex: number;
  startedAt: number;
}

export interface ResultItem {
  question: PreparedQuestion;
  selectedIndex: number | null;
  isCorrect: boolean;
  flagged: boolean;
}

export interface CategoryBreakdown {
  categoryId: number;
  name: string;
  total: number;
  correct: number;
}

export type GradeTone = "gold" | "emerald" | "amber" | "rose";

export interface Grade {
  label: string;
  message: string;
  tone: GradeTone;
}

export interface QuizResult {
  id: string;
  config: QuizConfig;
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  percentage: number;
  grade: Grade;
  durationMs: number;
  finishedAt: number;
  perCategory: CategoryBreakdown[];
  items: ResultItem[];
}

export interface HistoryEntry {
  id: string;
  date: number;
  mode: QuizMode;
  categoryId: CategoryFilter;
  total: number;
  correct: number;
  percentage: number;
  durationMs: number;
}

export type Theme = "light" | "dark";
