"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, QUESTIONS, getCategoryName } from "@/lib/data";
import { optionLetter } from "@/lib/format";
import { loadBookmarks, toggleBookmark } from "@/lib/storage";
import type { CategoryFilter } from "@/lib/types";
import {
  CheckIcon,
  SearchIcon,
  StarIcon,
} from "./icons";

const PAGE_SIZE = 24;

export function ReviewBrowser() {
  const [categoryId, setCategoryId] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [showAnswers, setShowAnswers] = useState(false);
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    setBookmarks(loadBookmarks());
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim();
    return QUESTIONS.filter((question) => {
      if (categoryId !== "all" && question.categoryId !== categoryId) return false;
      if (bookmarksOnly && !bookmarks.includes(question.id)) return false;
      if (needle) {
        const haystack = `${question.question} ${question.options.join(" ")} ${
          question.questionIt ?? ""
        } ${(question.optionsIt ?? []).join(" ")}`;
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [categoryId, query, bookmarksOnly, bookmarks]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [categoryId, query, bookmarksOnly]);

  function onToggleBookmark(questionId: string) {
    toggleBookmark(questionId);
    setBookmarks(loadBookmarks());
  }

  return (
    <>
      <div className="page-head container">
        <div className="page-head-inner">
          <nav className="breadcrumb" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <span className="breadcrumb-sep">/</span>
            <span>المراجعة</span>
          </nav>
          <span className="eyebrow">بنك الأسئلة الكامل</span>
          <h1 className="page-title">مراجعة الأسئلة</h1>
          <p className="page-sub">
            تصفح الأسئلة الـ{QUESTIONS.length} في الأقسام الأربعة عشر، ابحث فيها، واحفظ ما تريد
            مراجعته. الإجابات مخفية افتراضيًا ولا تظهر إلا عند تفعيل «إظهار الإجابات الصحيحة».
          </p>
        </div>
      </div>

      <section className="container review-page" aria-label="متصفح الأسئلة">
        <div className="review-toolbar-card">
          <div className="search-field">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث في نص السؤال أو الخيارات…"
              aria-label="بحث في الأسئلة"
            />
          </div>

          <div className="chip-grid" role="group" aria-label="تصفية حسب القسم">
            <button
              type="button"
              className={`chip${categoryId === "all" ? " is-active" : ""}`}
              onClick={() => setCategoryId("all")}
              aria-pressed={categoryId === "all"}
            >
              جميع الأقسام
              <small>{QUESTIONS.length}</small>
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`chip${categoryId === category.id ? " is-active" : ""}`}
                onClick={() => setCategoryId(category.id)}
                aria-pressed={categoryId === category.id}
              >
                {category.name}
                <small>{category.questionCount}</small>
              </button>
            ))}
          </div>

          <div className="toolbar-row">
            <label className="switch-row" htmlFor="show-answers" style={{ border: 0, padding: 0 }}>
              <span>إظهار الإجابات الصحيحة</span>
              <input
                id="show-answers"
                type="checkbox"
                className="switch"
                checked={showAnswers}
                onChange={(event) => setShowAnswers(event.target.checked)}
              />
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flexWrap: "wrap" }}>
              <button
                type="button"
                className={`chip${bookmarksOnly ? " is-active" : ""}`}
                onClick={() => setBookmarksOnly((value) => !value)}
                aria-pressed={bookmarksOnly}
              >
                <StarIcon style={{ width: 14, height: 14 }} />
                المحفوظة فقط
                <small>{bookmarks.length}</small>
              </button>
              <span className="review-count">{filtered.length} سؤالًا</span>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="muted" style={{ padding: "2rem 0", textAlign: "center" }}>
            لا توجد أسئلة مطابقة لبحثك أو للتصفية المختارة.
          </p>
        ) : (
          <>
            <div className="qa-list">
              {filtered.slice(0, visible).map((question) => {
                const saved = bookmarks.includes(question.id);
                return (
                  <article className="qa-card" key={question.id}>
                    <div className="qa-head">
                      <div style={{ minWidth: 0 }}>
                        <div className="qa-meta">
                          <span className="pill pill--mode">
                            {getCategoryName(question.categoryId)}
                          </span>
                          <span className="pill">سؤال {question.questionNumber}</span>
                        </div>
                        <h2 className="qa-question" style={{ marginTop: "0.4rem" }}>
                          {question.question}
                        </h2>
                        {question.questionIt ? (
                          <p className="translation-text qa-it" dir="ltr" lang="it">
                            {question.questionIt}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        className={`qa-bookmark${saved ? " is-active" : ""}`}
                        onClick={() => onToggleBookmark(question.id)}
                        aria-pressed={saved}
                        aria-label={saved ? "إزالة السؤال من المحفوظات" : "حفظ السؤال للمراجعة"}
                        title={saved ? "إزالة من المحفوظات" : "حفظ للمراجعة"}
                      >
                        <StarIcon />
                      </button>
                    </div>

                    <ol className="qa-options">
                      {question.options.map((option, index) => {
                        const isCorrect = showAnswers && index === question.correctAnswerIndex;
                        return (
                          <li key={index} className={`qa-option${isCorrect ? " is-correct" : ""}`}>
                            <span className="qa-option-letter">{optionLetter(index)}</span>
                            <span className="qa-option-text">
                              <span>{option}</span>
                              {question.optionsIt?.[index] ? (
                                <span
                                  className="translation-text qa-it"
                                  dir="ltr"
                                  lang="it"
                                >
                                  {question.optionsIt[index]}
                                </span>
                              ) : null}
                            </span>
                            {isCorrect ? (
                              <CheckIcon
                                style={{
                                  width: 16,
                                  height: 16,
                                  marginInlineStart: "auto",
                                  color: "var(--success)",
                                  flex: "none",
                                }}
                              />
                            ) : null}
                          </li>
                        );
                      })}
                    </ol>
                  </article>
                );
              })}
            </div>

            {visible < filtered.length ? (
              <div className="show-more">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setVisible((value) => value + PAGE_SIZE)}
                >
                  عرض المزيد ({filtered.length - visible} سؤالًا)
                </button>
              </div>
            ) : null}
          </>
        )}
      </section>
    </>
  );
}
