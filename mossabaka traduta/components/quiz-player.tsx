"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getCategoryName } from "@/lib/data";
import { optionLetter } from "@/lib/format";
import { computeResult } from "@/lib/quiz-engine";
import {
  appendHistory,
  clearSession,
  loadSession,
  saveLastResult,
  saveSession,
} from "@/lib/storage";
import type { AnswerState, QuizSession } from "@/lib/types";
import { ConfirmDialog } from "./confirm-dialog";
import { EmptyState } from "./empty-state";
import { ProgressBar } from "./progress-bar";
import { TimerRing } from "./timer-ring";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  FlagIcon,
  StarIcon,
  TrophyIcon,
} from "./icons";

type ConfirmKind = "finish" | "exit" | null;

const EMPTY_ANSWER: AnswerState = { selectedIndex: null, flagged: false };

export function QuizPlayer() {
  const router = useRouter();
  const [session, setSession] = useState<QuizSession | null>(null);
  const [ready, setReady] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [confirm, setConfirm] = useState<ConfirmKind>(null);
  const finishedRef = useRef(false);

  /* Load and persist the session ------------------------------------------------ */
  useEffect(() => {
    const stored = loadSession();
    setSession(stored);
    setReady(true);
    if (stored?.config.timed) setTimeLeft(stored.config.secondsPerQuestion);
  }, []);

  useEffect(() => {
    if (!ready || !session || finishedRef.current) return;
    saveSession(session);
  }, [session, ready]);

  /* Derived state --------------------------------------------------------------- */
  const total = session?.questions.length ?? 0;
  const currentIndex = session?.currentIndex ?? 0;
  const question = session?.questions[currentIndex];
  const answer = question
    ? (session?.answers[question.id] ?? EMPTY_ANSWER)
    : EMPTY_ANSWER;
  const revealed =
    session?.config.mode === "practice" && answer.selectedIndex !== null;
  const answeredCount = session
    ? Object.values(session.answers).filter((entry) => entry.selectedIndex !== null).length
    : 0;

  /* Actions --------------------------------------------------------------------- */
  function resetTimer() {
    if (session?.config.timed) setTimeLeft(session.config.secondsPerQuestion);
  }

  function finish() {
    if (!session || finishedRef.current) return;
    finishedRef.current = true;
    const result = computeResult(session);
    saveLastResult(result);
    appendHistory({
      id: result.id,
      date: result.finishedAt,
      mode: result.config.mode,
      categoryId: result.config.categoryId,
      total: result.total,
      correct: result.correct,
      percentage: result.percentage,
      durationMs: result.durationMs,
    });
    clearSession();
    router.push("/results");
  }

  function goTo(index: number) {
    if (!session) return;
    const clamped = Math.max(0, Math.min(index, session.questions.length - 1));
    if (clamped === currentIndex) return;
    setSession({ ...session, currentIndex: clamped });
    resetTimer();
  }

  function goNext() {
    if (!session) return;
    if (currentIndex >= session.questions.length - 1) {
      setConfirm("finish");
      return;
    }
    goTo(currentIndex + 1);
  }

  const advanceRef = useRef<() => void>(() => {});
  advanceRef.current = () => {
    if (!session) return;
    if (currentIndex >= session.questions.length - 1) {
      finish();
    } else {
      goTo(currentIndex + 1);
    }
  };

  function selectOption(index: number) {
    if (!session || !question) return;
    const current = session.answers[question.id] ?? EMPTY_ANSWER;
    if (session.config.mode === "practice" && current.selectedIndex !== null) return;
    setSession({
      ...session,
      answers: {
        ...session.answers,
        [question.id]: { ...current, selectedIndex: index },
      },
    });
  }

  function toggleFlag() {
    if (!session || !question) return;
    const current = session.answers[question.id] ?? EMPTY_ANSWER;
    setSession({
      ...session,
      answers: {
        ...session.answers,
        [question.id]: { ...current, flagged: !current.flagged },
      },
    });
  }

  /* Countdown timer ------------------------------------------------------------- */
  const timed = session?.config.timed ?? false;
  const secondsPerQuestion = session?.config.secondsPerQuestion ?? 45;

  useEffect(() => {
    if (!timed || revealed || confirm !== null || timeLeft === null) return;
    if (timeLeft <= 0) {
      const timeout = setTimeout(() => advanceRef.current(), 450);
      return () => clearTimeout(timeout);
    }
    const timeout = setTimeout(
      () => setTimeLeft((value) => (value === null ? null : value - 1)),
      1000,
    );
    return () => clearTimeout(timeout);
  }, [timeLeft, timed, revealed, confirm, currentIndex]);

  /* Keyboard shortcuts ---------------------------------------------------------- */
  const keyHandlerRef = useRef<(event: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (event: KeyboardEvent) => {
    if (confirm !== null) return;
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (event.key === "1" || event.key === "2" || event.key === "3") {
      event.preventDefault();
      selectOption(Number(event.key) - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(currentIndex - 1);
    } else if (event.key === "Enter" && revealed) {
      const active = document.activeElement;
      if (active instanceof HTMLButtonElement) return;
      event.preventDefault();
      goNext();
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => keyHandlerRef.current(event);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /* Render ---------------------------------------------------------------------- */
  if (!ready) {
    return (
      <div className="quiz-page">
        <div className="quiz-shell">
          <p className="quiz-loading">جارٍ تحميل التحدي…</p>
        </div>
      </div>
    );
  }

  if (!session || !question) {
    return (
      <div className="quiz-page">
        <div className="quiz-shell">
          <EmptyState
            icon={<TrophyIcon />}
            title="لا يوجد تحدٍّ جارٍ"
            description="لم نجد تحديًا محفوظًا في هذه الجلسة. ابدأ تحديًا جديدًا واختر القسم وعدد الأسئلة الذي يناسبك."
          >
            <Link href="/play" className="btn btn--primary">
              ابدأ تحديًا جديدًا
            </Link>
            <Link href="/review" className="btn btn--ghost">
              تصفح الأسئلة
            </Link>
          </EmptyState>
        </div>
      </div>
    );
  }

  const isLast = currentIndex >= total - 1;
  const isCorrect = answer.selectedIndex === question.correctIndex;
  const categoryLabel = getCategoryName(question.categoryId);
  const unanswered = total - answeredCount;

  let nextLabel = "السؤال التالي";
  if (revealed && isLast) nextLabel = "عرض النتيجة";
  else if (isLast) nextLabel = "إنهاء التحدي";

  return (
    <div className="quiz-page">
      <div className="quiz-shell">
        <div className="quiz-top">
          <button type="button" className="quiz-exit" onClick={() => setConfirm("exit")}>
            <ArrowRightIcon />
            خروج
          </button>
          <div className="quiz-top-meta">
            <span className="pill pill--mode">
              {session.config.mode === "competition" ? "مسابقة" : "تدريب"}
            </span>
            <span className="pill">{categoryLabel}</span>
            {answeredCount > 0 ? (
              <span className="pill pill--gold">أُجيب على {answeredCount}</span>
            ) : null}
          </div>
          <div className="quiz-top-right">
            {timed && timeLeft !== null ? (
              <TimerRing remaining={timeLeft} total={secondsPerQuestion} />
            ) : (
              <span className="pill">بدون مؤقت</span>
            )}
            <button type="button" className="quiz-exit" onClick={() => setConfirm("finish")}>
              إنهاء
            </button>
          </div>
        </div>

        <div className="quiz-progress-row">
          <ProgressBar value={currentIndex + 1} max={total} label="تقدم التحدي" />
          <span className="quiz-progress-label">
            {currentIndex + 1} / {total}
          </span>
        </div>

        <article className="question-card" key={question.id}>
          <div className="question-head">
            <span className="question-number">السؤال {currentIndex + 1}</span>
            <button
              type="button"
              className={`flag-btn${answer.flagged ? " is-active" : ""}`}
              onClick={toggleFlag}
              aria-pressed={answer.flagged}
            >
              {answer.flagged ? <StarIcon /> : <FlagIcon />}
              {answer.flagged ? "محفوظ" : "حفظ السؤال"}
            </button>
          </div>

          <h1 className="question-text">{question.question}</h1>
          {question.questionIt ? (
            <p className="translation-text question-text-it" dir="ltr" lang="it">
              {question.questionIt}
            </p>
          ) : null}

          <ul className="options-list" role="radiogroup" aria-label="خيارات الإجابة">
            {question.options.map((option, index) => {
              const selected = answer.selectedIndex === index;
              const showCorrect = revealed && index === question.correctIndex;
              const showWrong = revealed && selected && index !== question.correctIndex;
              const classes = [
                "option",
                selected && !revealed ? "is-selected" : "",
                showCorrect ? "is-correct" : "",
                showWrong ? "is-wrong" : "",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <li key={`${question.id}-${index}`}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={classes}
                    onClick={() => selectOption(index)}
                    disabled={revealed}
                  >
                    <span className="option-letter">{optionLetter(index)}</span>
                    <span className="option-text">
                      {option}
                      {question.optionsIt?.[index] ? (
                        <span
                          className="translation-text option-text-it"
                          dir="ltr"
                          lang="it"
                        >
                          {question.optionsIt[index]}
                        </span>
                      ) : null}
                    </span>
                    {showCorrect ? <CheckIcon className="option-status" /> : null}
                    {showWrong ? <CloseIcon className="option-status" /> : null}
                  </button>
                </li>
              );
            })}
          </ul>

          {revealed ? (
            <div className={`feedback ${isCorrect ? "feedback--correct" : "feedback--wrong"}`}>
              <strong>{isCorrect ? "إجابة صحيحة، أحسنت!" : "إجابة غير صحيحة"}</strong>
              {isCorrect ? (
                <p>واصل التقدم، السؤال التالي بانتظارك.</p>
              ) : (
                <>
                  <p>
                    الإجابة الصحيحة: <span>{question.options[question.correctIndex]}</span>
                  </p>
                  {question.optionsIt?.[question.correctIndex] ? (
                    <p className="translation-text feedback-it" dir="ltr" lang="it">
                      {question.optionsIt[question.correctIndex]}
                    </p>
                  ) : null}
                </>
              )}
            </div>
          ) : null}

          <div className="question-nav">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => goTo(currentIndex - 1)}
              disabled={currentIndex === 0}
            >
              <ArrowRightIcon className="btn-icon" />
              السابق
            </button>
            <span className="question-counter">
              {answer.flagged ? "محفوظ للمراجعة · " : ""}
              {currentIndex + 1} من {total}
            </span>
            <button type="button" className="btn btn--primary" onClick={goNext}>
              {nextLabel}
              <ArrowLeftIcon className="btn-icon" />
            </button>
          </div>
        </article>
      </div>

      <ConfirmDialog
        open={confirm === "finish"}
        title="إنهاء التحدي؟"
        description={
          unanswered > 0
            ? `أجبت على ${answeredCount} من ${total} سؤالًا، ولا تزال هناك ${unanswered} أسئلة بلا إجابة. سيتم حساب نتيجتك وعرض المراجعة الكاملة بعد الإنهاء.`
            : `أجبت على جميع الأسئلة (${total}). سيتم حساب نتيجتك وعرض المراجعة الكاملة بعد الإنهاء.`
        }
        confirmLabel="إنهاء وعرض النتيجة"
        cancelLabel="متابعة الحل"
        onConfirm={finish}
        onCancel={() => setConfirm(null)}
      />

      <ConfirmDialog
        open={confirm === "exit"}
        title="الخروج من التحدي؟"
        description="سيُحفظ تقدمك ويمكنك متابعة التحدي لاحقًا من الصفحة الرئيسية. هل تريد الخروج الآن؟"
        confirmLabel="الخروج"
        cancelLabel="متابعة الحل"
        tone="danger"
        onConfirm={() => {
          if (session) saveSession(session);
          setConfirm(null);
          router.push("/");
        }}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
