"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCategoryName } from "@/lib/data";
import { loadBookmarks, loadHistory, loadSession } from "@/lib/storage";
import type { HistoryEntry, QuizSession } from "@/lib/types";
import { ArrowLeftIcon, BookIcon, ChartIcon, StarIcon, TrophyIcon } from "./icons";

export function HomeGlance() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [session, setSession] = useState<QuizSession | null>(null);

  useEffect(() => {
    setHistory(loadHistory());
    setBookmarks(loadBookmarks());
    setSession(loadSession());
  }, []);

  const best = history.reduce((max, entry) => Math.max(max, entry.percentage), 0);
  const hasData = history.length > 0 || bookmarks.length > 0 || Boolean(session);
  if (!hasData) return null;

  return (
    <section className="glance container" aria-label="ملخص نشاطك">
      {session ? (
        <div className="resume-banner">
          <span className="resume-text">
            <BookIcon />
            لديك تحدٍّ غير مكتمل:{" "}
            {session.config.categoryId === "all"
              ? "جميع الأقسام"
              : getCategoryName(session.config.categoryId)}{" "}
            — {session.questions.length} سؤالًا
          </span>
          <Link href="/quiz" className="btn btn--gold btn--sm">
            متابعة التحدي
            <ArrowLeftIcon className="btn-icon" />
          </Link>
        </div>
      ) : null}

      <div className="glance-grid">
        {history.length > 0 ? (
          <>
            <div className="glance-card">
              <span className="glance-value">{best}%</span>
              <span className="glance-label">أفضل نتيجة</span>
            </div>
            <div className="glance-card">
              <span className="glance-value">{history.length}</span>
              <span className="glance-label">تحديات مكتملة</span>
            </div>
          </>
        ) : null}
        {bookmarks.length > 0 ? (
          <div className="glance-card">
            <span className="glance-value">{bookmarks.length}</span>
            <span className="glance-label">أسئلة محفوظة للمراجعة</span>
          </div>
        ) : null}
        <div className="glance-card">
          <span className="glance-value">
            <TrophyIcon style={{ width: 28, height: 28, color: "var(--gold-strong)" }} />
          </span>
          <span className="glance-label">
            <Link href="/review" className="section-link" style={{ padding: 0 }}>
              افتح صفحة المراجعة
              <ArrowLeftIcon />
            </Link>
          </span>
        </div>
        <div className="glance-card">
          <span className="glance-value">
            <ChartIcon style={{ width: 28, height: 28, color: "var(--emerald-strong)" }} />
          </span>
          <span className="glance-label">
            <Link href="/play" className="section-link" style={{ padding: 0 }}>
              ابدأ تحديًا جديدًا
              <ArrowLeftIcon />
            </Link>
          </span>
        </div>
        <div className="glance-card">
          <span className="glance-value">
            <StarIcon style={{ width: 28, height: 28, color: "var(--gold-strong)" }} />
          </span>
          <span className="glance-label">تُحفظ نتائجك على هذا الجهاز فقط</span>
        </div>
      </div>
    </section>
  );
}
