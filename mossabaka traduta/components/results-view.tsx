"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { getCategoryName } from "@/lib/data";
import { formatDate, formatDuration, optionLetter } from "@/lib/format";
import { loadLastResult } from "@/lib/storage";
import type { QuizResult, ResultItem } from "@/lib/types";
import { EmptyState } from "./empty-state";
import { ScoreRing } from "./score-ring";
import {
  ArrowLeftIcon,
  ChartIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CloseIcon,
  HomeIcon,
  RefreshIcon,
  ShareIcon,
} from "./icons";

type ReviewFilter = "all" | "correct" | "wrong" | "skipped";

const FILTER_LABELS: Record<ReviewFilter, string> = {
  all: "الكل",
  correct: "الصحيحة",
  wrong: "الخاطئة",
  skipped: "بلا إجابة",
};

function statusOf(item: ResultItem): ReviewFilter {
  if (item.selectedIndex === null) return "skipped";
  return item.isCorrect ? "correct" : "wrong";
}

export function ResultsView() {
  const router = useRouter();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [copied, setCopied] = useState(false);
  const reviewRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setResult(loadLastResult());
    setReady(true);
  }, []);

  const counts = useMemo(() => {
    const base: Record<ReviewFilter, number> = { all: 0, correct: 0, wrong: 0, skipped: 0 };
    if (!result) return base;
    base.all = result.items.length;
    for (const item of result.items) base[statusOf(item)] += 1;
    return base;
  }, [result]);

  if (!ready) {
    return (
      <div className="results-page">
        <div className="results-shell">
          <p className="quiz-loading">جارٍ تحميل النتيجة…</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="results-page">
        <div className="results-shell">
          <EmptyState
            icon={<ChartIcon />}
            title="لا توجد نتيجة بعد"
            description="أكمل تحديًا أولًا لتظهر هنا نتيجتك المفصلة مع مراجعة كل سؤال."
          >
            <Link href="/play" className="btn btn--primary">
              ابدأ تحديًا
            </Link>
            <Link href="/" className="btn btn--ghost">
              الرئيسية
            </Link>
          </EmptyState>
        </div>
      </div>
    );
  }

  const modeLabel = result.config.mode === "competition" ? "مسابقة" : "تدريب";
  const categoryLabel =
    result.config.categoryId === "all"
      ? "جميع الأقسام"
      : getCategoryName(result.config.categoryId);
  const filtered =
    filter === "all" ? result.items : result.items.filter((item) => statusOf(item) === filter);
  const colors = ["var(--gold)", "var(--emerald)", "#b45309", "#0369a1", "#be123c"];

  async function share() {
    if (!result) return;
    const text = `نتيجتي في تحدي المعرفة الإسلامية: ${result.correct} من ${result.total} (${result.percentage}%) — ${result.grade.label}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "تحدي المعرفة الإسلامية", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      window.prompt("انسخ نتيجتك:", text);
    }
  }

  return (
    <div className="results-page">
      <div className="results-shell">
        <section className="result-hero" aria-labelledby="result-title">
          {result.percentage >= 60 ? (
            <div className="confetti" aria-hidden="true">
              {Array.from({ length: 18 }).map((_, index) => (
                <span
                  key={index}
                  className="confetti-piece"
                  style={
                    {
                      "--x": `${(index * 37 + 9) % 100}%`,
                      "--delay": `${(index % 7) * 0.18}s`,
                      "--rotate": `${(index % 2 === 0 ? 1 : -1) * (180 + index * 24)}deg`,
                      "--c": colors[index % colors.length],
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          ) : null}
          <ScoreRing
            percentage={result.percentage}
            label={result.grade.label}
            tone={result.grade.tone}
          />
          <div className="result-copy">
            <span className="eyebrow">نتيجة التحدي</span>
            <h1 id="result-title" className="result-title">
              {result.grade.label}
            </h1>
            <p className="result-message">{result.grade.message}</p>
            <div className="result-meta">
              <span className="pill pill--mode">{modeLabel}</span>
              <span className="pill">{categoryLabel}</span>
              <span className="pill pill--gold">{formatDate(result.finishedAt)}</span>
            </div>
          </div>
        </section>

        <section className="result-stats" aria-label="ملخص النتيجة">
          <div className="result-stat result-stat--correct">
            <span className="result-stat-value">{result.correct}</span>
            <span className="result-stat-label">إجابات صحيحة</span>
          </div>
          <div className="result-stat result-stat--wrong">
            <span className="result-stat-value">{result.wrong}</span>
            <span className="result-stat-label">إجابات خاطئة</span>
          </div>
          <div className="result-stat result-stat--skipped">
            <span className="result-stat-value">{result.unanswered}</span>
            <span className="result-stat-label">بلا إجابة</span>
          </div>
          <div className="result-stat">
            <span className="result-stat-value">{formatDuration(result.durationMs)}</span>
            <span className="result-stat-label">مدة التحدي</span>
          </div>
        </section>

        <section className="panel" aria-labelledby="breakdown-title">
          <div className="panel-head">
            <h2 id="breakdown-title" className="panel-title">
              النتيجة حسب القسم
            </h2>
            <span className="panel-sub">{result.perCategory.length} أقسام</span>
          </div>
          <div className="breakdown">
            {result.perCategory.map((category) => {
              const percent =
                category.total > 0 ? Math.round((category.correct / category.total) * 100) : 0;
              return (
                <div className="breakdown-row" key={category.categoryId}>
                  <span className="breakdown-name">{category.name}</span>
                  <span className="breakdown-score">
                    {category.correct} / {category.total} · {percent}%
                  </span>
                  <span className="breakdown-bar">
                    <span className="breakdown-fill" style={{ width: `${percent}%` }} />
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <div className="result-actions">
          <button type="button" className="btn btn--primary" onClick={() => router.push("/play")}>
            <RefreshIcon className="btn-icon" />
            تحدٍّ جديد
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setFilter("wrong");
              reviewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            مراجعة الأخطاء
          </button>
          <button type="button" className="btn btn--ghost" onClick={share}>
            <ShareIcon className="btn-icon" />
            {copied ? "تم نسخ النتيجة" : "مشاركة النتيجة"}
          </button>
          <Link href="/" className="btn btn--ghost">
            <HomeIcon className="btn-icon" />
            الرئيسية
          </Link>
        </div>

        <section className="panel" aria-labelledby="review-title" ref={reviewRef}>
          <div className="panel-head">
            <h2 id="review-title" className="panel-title">
              مراجعة الأسئلة
            </h2>
            <span className="panel-sub">{result.total} سؤالًا</span>
          </div>
          <div className="review-toolbar" role="group" aria-label="تصفية المراجعة">
            {(Object.keys(FILTER_LABELS) as ReviewFilter[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`review-filter${filter === key ? " is-active" : ""}`}
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
              >
                {FILTER_LABELS[key]} ({counts[key]})
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="muted" style={{ padding: "1rem 0" }}>
              لا توجد أسئلة في هذه الفئة.
            </p>
          ) : (
            <div className="review-list">
              {filtered.map((item) => {
                const status = statusOf(item);
                return (
                  <details className="review-item" key={item.question.id}>
                    <summary className="review-summary">
                      <span className={`review-status review-status--${status}`}>
                        {status === "correct" ? (
                          <CheckIcon />
                        ) : status === "wrong" ? (
                          <CloseIcon />
                        ) : (
                          <ClockIcon />
                        )}
                      </span>
                      <span className="review-summary-text">
                        {item.question.question}
                        {item.question.questionIt ? (
                          <span
                            className="translation-text review-it"
                            dir="ltr"
                            lang="it"
                          >
                            {item.question.questionIt}
                          </span>
                        ) : null}
                      </span>
                      <ChevronDownIcon className="review-chevron" />
                    </summary>
                    <div className="review-body">
                      {item.question.options.map((option, index) => {
                        const isCorrect = index === item.question.correctIndex;
                        const isChosenWrong = index === item.selectedIndex && !isCorrect;
                        return (
                          <div
                            key={index}
                            className={`review-option${isCorrect ? " is-correct" : ""}${
                              isChosenWrong ? " is-chosen-wrong" : ""
                            }`}
                          >
                            <span>{optionLetter(index)}.</span>
                            <span className="review-option-text">
                              <span>{option}</span>
                              {item.question.optionsIt?.[index] ? (
                                <span
                                  className="translation-text review-it"
                                  dir="ltr"
                                  lang="it"
                                >
                                  {item.question.optionsIt[index]}
                                </span>
                              ) : null}
                            </span>
                            {isCorrect ? <span className="review-tag">الإجابة الصحيحة</span> : null}
                            {isChosenWrong ? <span className="review-tag">اختيارك</span> : null}
                          </div>
                        );
                      })}
                      {item.selectedIndex === null ? (
                        <p className="muted" style={{ fontSize: "0.8rem" }}>
                          لم تُجب على هذا السؤال.
                        </p>
                      ) : null}
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </section>

        <div className="cta-band" style={{ marginBlock: 0 }}>
          <div className="cta-copy">
            <h2>هل تريد تحسين نتيجتك؟</h2>
            <p>راجع الأخطاء أعلاه، ثم أعد التحدي بقسم محدد أو بالأسئلة العشوائية.</p>
          </div>
          <div className="cta-actions">
            <Link href="/play" className="btn btn--gold">
              أعد التحدي
              <ArrowLeftIcon className="btn-icon" />
            </Link>
            <Link href="/review" className="btn btn--ghost">
              مراجعة البنك الكامل
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
