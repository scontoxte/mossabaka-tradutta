"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, getCategoryName } from "@/lib/data";
import { questionCountLabel } from "@/lib/format";
import {
  DEFAULT_CONFIG,
  QUESTION_COUNT_CHOICES,
  TIMER_CHOICES,
  createSession,
  effectiveQuestionCount,
  poolFor,
} from "@/lib/quiz-engine";
import { saveSession } from "@/lib/storage";
import type { CategoryFilter, QuizConfig, QuizMode } from "@/lib/types";
import {
  ArrowLeftIcon,
  LayersIcon,
  SparkIcon,
  TrophyIcon,
} from "./icons";

export function QuizSetup() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramCategory = searchParams.get("category");

  const resolvedCategory = useMemo<CategoryFilter>(() => {
    const requested = Number(paramCategory);
    return CATEGORIES.some((category) => category.id === requested) ? requested : "all";
  }, [paramCategory]);

  const [config, setConfig] = useState<QuizConfig>(() => {
    const size = poolFor(resolvedCategory).length;
    return {
      ...DEFAULT_CONFIG,
      categoryId: resolvedCategory,
      questionCount:
        DEFAULT_CONFIG.questionCount === "all" || DEFAULT_CONFIG.questionCount > size
          ? "all"
          : DEFAULT_CONFIG.questionCount,
    };
  });

  useEffect(() => {
    if (paramCategory === null) return;
    const size = poolFor(resolvedCategory).length;
    setConfig((current) => ({
      ...current,
      categoryId: resolvedCategory,
      questionCount:
        current.questionCount === "all" || current.questionCount > size
          ? "all"
          : current.questionCount,
    }));
  }, [paramCategory, resolvedCategory]);

  const poolSize = poolFor(config.categoryId).length;
  const questionCount = effectiveQuestionCount(config);
  const categoryLabel =
    config.categoryId === "all" ? "جميع الأقسام" : getCategoryName(config.categoryId);

  const estimatedTime = useMemo(() => {
    if (!config.timed) return null;
    const minutes = Math.max(1, Math.round((questionCount * config.secondsPerQuestion) / 60));
    return `${minutes} دقيقة تقريبًا`;
  }, [config.timed, config.secondsPerQuestion, questionCount]);

  function selectCategory(categoryId: CategoryFilter) {
    const size = poolFor(categoryId).length;
    setConfig((current) => ({
      ...current,
      categoryId,
      questionCount:
        current.questionCount === "all" || current.questionCount > size
          ? "all"
          : current.questionCount,
    }));
  }

  function selectMode(mode: QuizMode) {
    setConfig((current) => ({ ...current, mode }));
  }

  function startQuiz() {
    const normalized: QuizConfig = {
      ...config,
      questionCount:
        config.questionCount === "all" ? "all" : Math.min(config.questionCount, poolSize),
    };
    saveSession(createSession(normalized));
    router.push("/quiz");
  }

  return (
    <>
      <div className="page-head container">
        <div className="page-head-inner">
          <nav className="breadcrumb" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <span className="breadcrumb-sep">/</span>
            <span>ابدأ التحدي</span>
          </nav>
          <span className="eyebrow">إعداد التحدي</span>
          <h1 className="page-title">اضبط تحديك</h1>
          <p className="page-sub">
            اختر القسم وعدد الأسئلة ونمط اللعب. يمكنك البدء بتحدٍّ سريع من 10 أسئلة، أو خوض
            المسابقة الشاملة على جميع الأقسام.
          </p>
        </div>
      </div>

      <div className="setup-grid container">
        <div className="setup-main">
          <fieldset className="setup-block">
            <legend className="setup-legend">
              <span className="step-num">١</span>
              نمط اللعب
            </legend>
            <div className="mode-grid">
              <button
                type="button"
                className={`mode-card${config.mode === "competition" ? " is-active" : ""}`}
                onClick={() => selectMode("competition")}
                aria-pressed={config.mode === "competition"}
              >
                <span className="mode-badge">التحدي الرسمي</span>
                <span className="mode-icon">
                  <TrophyIcon />
                </span>
                <span className="mode-title">مسابقة</span>
                <span className="mode-desc">
                  لا تُكشف الإجابات أثناء الحل، ونتيجتك النهائية في آخر التحدي.
                </span>
              </button>
              <button
                type="button"
                className={`mode-card${config.mode === "practice" ? " is-active" : ""}`}
                onClick={() => selectMode("practice")}
                aria-pressed={config.mode === "practice"}
              >
                <span className="mode-badge">تعلّم أسرع</span>
                <span className="mode-icon">
                  <SparkIcon />
                </span>
                <span className="mode-title">تدريب</span>
                <span className="mode-desc">
                  تعرف على الإجابة الصحيحة فورًا بعد كل سؤال مع إمكانية حفظه.
                </span>
              </button>
            </div>
          </fieldset>

          <fieldset className="setup-block">
            <legend className="setup-legend">
              <span className="step-num">٢</span>
              القسم
            </legend>
            <div className="chip-grid">
              <button
                type="button"
                className={`chip${config.categoryId === "all" ? " is-active" : ""}`}
                onClick={() => selectCategory("all")}
                aria-pressed={config.categoryId === "all"}
              >
                جميع الأقسام
                <small>{CATEGORIES.reduce((sum, category) => sum + category.questionCount, 0)}</small>
              </button>
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`chip${config.categoryId === category.id ? " is-active" : ""}`}
                  onClick={() => selectCategory(category.id)}
                  aria-pressed={config.categoryId === category.id}
                >
                  {category.name}
                  <small>{category.questionCount}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="setup-block">
            <legend className="setup-legend">
              <span className="step-num">٣</span>
              عدد الأسئلة
            </legend>
            <div className="segmented" role="group" aria-label="عدد الأسئلة">
              {QUESTION_COUNT_CHOICES.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className={`${config.questionCount === choice ? "is-active" : ""}`}
                  disabled={choice > poolSize}
                  onClick={() => setConfig((current) => ({ ...current, questionCount: choice }))}
                >
                  {choice} سؤالًا
                </button>
              ))}
              <button
                type="button"
                className={`${config.questionCount === "all" || (typeof config.questionCount === "number" && config.questionCount > poolSize) ? "is-active" : ""}`}
                onClick={() => setConfig((current) => ({ ...current, questionCount: "all" }))}
              >
                الكل ({poolSize})
              </button>
            </div>
          </fieldset>

          <fieldset className="setup-block">
            <legend className="setup-legend">
              <span className="step-num">٤</span>
              الوقت
            </legend>
            <label className="switch-row" htmlFor="timed-switch">
              <span>تفعيل المؤقت لكل سؤال</span>
              <input
                id="timed-switch"
                type="checkbox"
                className="switch"
                checked={config.timed}
                onChange={(event) =>
                  setConfig((current) => ({ ...current, timed: event.target.checked }))
                }
              />
            </label>
            {config.timed ? (
              <div className="segmented" role="group" aria-label="مدة السؤال" style={{ marginTop: "0.8rem" }}>
                {TIMER_CHOICES.map((seconds) => (
                  <button
                    key={seconds}
                    type="button"
                    className={`${config.secondsPerQuestion === seconds ? "is-active" : ""}`}
                    onClick={() =>
                      setConfig((current) => ({ ...current, secondsPerQuestion: seconds }))
                    }
                  >
                    {seconds} ثانية
                  </button>
                ))}
              </div>
            ) : null}
          </fieldset>

          <fieldset className="setup-block">
            <legend className="setup-legend">
              <span className="step-num">٥</span>
              خيارات إضافية
            </legend>
            <label className="switch-row" htmlFor="shuffle-questions">
              <span>ترتيب عشوائي للأسئلة</span>
              <input
                id="shuffle-questions"
                type="checkbox"
                className="switch"
                checked={config.shuffleQuestions}
                onChange={(event) =>
                  setConfig((current) => ({ ...current, shuffleQuestions: event.target.checked }))
                }
              />
            </label>
            <label className="switch-row" htmlFor="shuffle-options">
              <span>ترتيب عشوائي للخيارات</span>
              <input
                id="shuffle-options"
                type="checkbox"
                className="switch"
                checked={config.shuffleOptions}
                onChange={(event) =>
                  setConfig((current) => ({ ...current, shuffleOptions: event.target.checked }))
                }
              />
            </label>
          </fieldset>
        </div>

        <aside className="setup-summary" aria-label="ملخص التحدي">
          <span className="eyebrow">ملخص التحدي</span>
          <h2 className="summary-title">
            {config.mode === "competition" ? "مسابقة" : "تدريب"}
          </h2>
          <dl className="summary-list">
            <div>
              <dt>القسم</dt>
              <dd>{categoryLabel}</dd>
            </div>
            <div>
              <dt>عدد الأسئلة</dt>
              <dd>{questionCountLabel(questionCount)}</dd>
            </div>
            <div>
              <dt>المؤقت</dt>
              <dd>
                {config.timed ? `${config.secondsPerQuestion} ثانية لكل سؤال` : "بدون مؤقت"}
              </dd>
            </div>
            {estimatedTime ? (
              <div>
                <dt>الوقت التقديري</dt>
                <dd>{estimatedTime}</dd>
              </div>
            ) : null}
            <div>
              <dt>ترتيب الأسئلة</dt>
              <dd>{config.shuffleQuestions ? "عشوائي" : "أصلي"}</dd>
            </div>
            <div>
              <dt>ترتيب الخيارات</dt>
              <dd>{config.shuffleOptions ? "عشوائي" : "أصلي"}</dd>
            </div>
            <div>
              <dt>طريقة اللعب</dt>
              <dd>{config.mode === "competition" ? "إجابات مخفية" : "تغذية راجعة فورية"}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={startQuiz}>
            ابدأ الآن
            <ArrowLeftIcon className="btn-icon" />
          </button>
          <p className="summary-note">
            <LayersIcon
              style={{ width: 14, height: 14, display: "inline-block", verticalAlign: "-2px" }}
            />{" "}
            يمكنك التنقل بين الأسئلة وتعديل إجاباتك قبل إنهاء التحدي. في نمط المسابقة لا تظهر
            الإجابة الصحيحة إطلاقًا أثناء الحل.
          </p>
        </aside>
      </div>
    </>
  );
}
