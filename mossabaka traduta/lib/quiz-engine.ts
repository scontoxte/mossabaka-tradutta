import { CATEGORIES, QUESTIONS } from "./data";
import type {
  AnswerState,
  CategoryBreakdown,
  Grade,
  PreparedQuestion,
  QuizConfig,
  QuizResult,
  QuizSession,
  ResultItem,
} from "./types";

export const DEFAULT_CONFIG: QuizConfig = {
  mode: "competition",
  categoryId: "all",
  questionCount: 20,
  timed: true,
  secondsPerQuestion: 45,
  shuffleQuestions: true,
  shuffleOptions: false,
};

export const QUESTION_COUNT_CHOICES = [10, 20, 50] as const;
export const TIMER_CHOICES = [20, 30, 45, 60] as const;

/* -------------------------------------------------------------------------- */
/* Seeded randomness                                                          */
/* -------------------------------------------------------------------------- */

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

/* -------------------------------------------------------------------------- */
/* Session building                                                           */
/* -------------------------------------------------------------------------- */

function prepareQuestion(
  question: (typeof QUESTIONS)[number],
  shuffleOptions: boolean,
  random: () => number,
): PreparedQuestion {
  const order = [0, 1, 2];
  const displayOrder = shuffleOptions ? shuffle(order, random) : order;
  return {
    id: question.id,
    categoryId: question.categoryId,
    questionNumber: question.questionNumber,
    question: question.question,
    questionIt: question.questionIt,
    options: displayOrder.map((index) => question.options[index]),
    optionsIt: question.optionsIt
      ? displayOrder.map((index) => question.optionsIt?.[index] ?? "")
      : undefined,
    correctIndex: displayOrder.indexOf(question.correctAnswerIndex),
    originalOptions: [...question.options],
    originalCorrectIndex: question.correctAnswerIndex,
  };
}

export function poolFor(categoryId: QuizConfig["categoryId"]) {
  return categoryId === "all"
    ? QUESTIONS
    : QUESTIONS.filter((question) => question.categoryId === categoryId);
}

export function createSession(config: QuizConfig): QuizSession {
  const random = mulberry32(hashSeed(`${Date.now()}-${Math.random()}-${config.categoryId}`));
  const pool = poolFor(config.categoryId);
  let selected = config.shuffleQuestions ? shuffle(pool, random) : [...pool];
  if (config.questionCount !== "all") {
    selected = selected.slice(0, Math.min(config.questionCount, selected.length));
  }
  const questions = selected.map((question) =>
    prepareQuestion(question, config.shuffleOptions, random),
  );
  const answers: Record<string, AnswerState> = {};
  for (const question of questions) {
    answers[question.id] = { selectedIndex: null, flagged: false };
  }
  return {
    id: `session-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    config,
    questions,
    answers,
    currentIndex: 0,
    startedAt: Date.now(),
  };
}

export function effectiveQuestionCount(config: QuizConfig): number {
  const pool = poolFor(config.categoryId).length;
  return config.questionCount === "all" ? pool : Math.min(config.questionCount, pool);
}

/* -------------------------------------------------------------------------- */
/* Results                                                                    */
/* -------------------------------------------------------------------------- */

export function gradeFor(percentage: number): Grade {
  if (percentage === 100) {
    return {
      label: "الدرجة الكاملة",
      message: "ما شاء الله! أجبت على كل الأسئلة إجابة صحيحة. معرفة راسخة تستحق التقدير.",
      tone: "gold",
    };
  }
  if (percentage >= 90) {
    return {
      label: "ممتاز",
      message: "ما شاء الله! مستوى عالٍ جدًا من المعرفة الإسلامية، واصل التميز.",
      tone: "gold",
    };
  }
  if (percentage >= 75) {
    return {
      label: "جيد جدًا",
      message: "أداء قوي! بقيت خطوات قليلة للوصول إلى الإتقان الكامل.",
      tone: "emerald",
    };
  }
  if (percentage >= 60) {
    return {
      label: "جيد",
      message: "أساس طيب، وراجع الأسئلة التي أخطأت فيها لتثبيت المعرفة.",
      tone: "amber",
    };
  }
  if (percentage >= 40) {
    return {
      label: "مقبول",
      message: "لا بأس! التعلّم رحلة، ومراجعة الأجوبة سترفع مستواك سريعًا.",
      tone: "amber",
    };
  }
  return {
    label: "يحتاج مراجعة",
    message: "لا تقلق، هذه فرصة للتعلم. راجع الإجابات ثم أعد التحدي مرة أخرى.",
    tone: "rose",
  };
}

export function computeResult(session: QuizSession, finishedAt = Date.now()): QuizResult {
  const items: ResultItem[] = session.questions.map((question) => {
    const answer = session.answers[question.id];
    const selectedIndex = answer?.selectedIndex ?? null;
    return {
      question,
      selectedIndex,
      isCorrect: selectedIndex === question.correctIndex,
      flagged: answer?.flagged ?? false,
    };
  });
  const total = items.length;
  const correct = items.filter((item) => item.isCorrect).length;
  const unanswered = items.filter((item) => item.selectedIndex === null).length;
  const wrong = total - correct - unanswered;
  const percentage = total === 0 ? 0 : Math.round((correct / total) * 100);

  const perCategory: CategoryBreakdown[] = CATEGORIES.map((category) => {
    const own = items.filter((item) => item.question.categoryId === category.id);
    return {
      categoryId: category.id,
      name: category.name,
      total: own.length,
      correct: own.filter((item) => item.isCorrect).length,
    };
  }).filter((entry) => entry.total > 0);

  return {
    id: session.id,
    config: session.config,
    total,
    correct,
    wrong,
    unanswered,
    percentage,
    grade: gradeFor(percentage),
    durationMs: Math.max(0, finishedAt - session.startedAt),
    finishedAt,
    perCategory,
    items,
  };
}

export function wrongQuestionIds(result: QuizResult): string[] {
  return result.items
    .filter((item) => !item.isCorrect)
    .map((item) => item.question.id);
}
