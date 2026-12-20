/** Safe localStorage/sessionStorage helpers (no-op on the server). */
import type { HistoryEntry, QuizResult, QuizSession, Theme } from "./types";

const KEYS = {
  theme: "iq.theme",
  session: "iq.session",
  lastResult: "iq.lastResult",
  history: "iq.history",
  bookmarks: "iq.bookmarks",
} as const;

const HISTORY_LIMIT = 24;

function canUse(storage: Storage | undefined): storage is Storage {
  return typeof window !== "undefined" && Boolean(storage);
}

export function readJson<T>(key: string, fallback: T, storage: "local" | "session" = "local"): T {
  if (typeof window === "undefined") return fallback;
  try {
    const target = storage === "local" ? window.localStorage : window.sessionStorage;
    if (!canUse(target)) return fallback;
    const raw = target.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson(
  key: string,
  value: unknown,
  storage: "local" | "session" = "local",
): void {
  if (typeof window === "undefined") return;
  try {
    const target = storage === "local" ? window.localStorage : window.sessionStorage;
    if (!canUse(target)) return;
    target.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be full or blocked (private mode): the app must keep working.
  }
}

export function removeKey(key: string, storage: "local" | "session" = "local"): void {
  if (typeof window === "undefined") return;
  try {
    const target = storage === "local" ? window.localStorage : window.sessionStorage;
    target?.removeItem(key);
  } catch {
    // ignore
  }
}

/* Theme ------------------------------------------------------------------ */

export function loadTheme(): Theme | null {
  const value = readJson<string | null>(KEYS.theme, null);
  return value === "dark" || value === "light" ? value : null;
}

export function saveTheme(theme: Theme): void {
  writeJson(KEYS.theme, theme);
}

/* Quiz session ----------------------------------------------------------- */

export function loadSession(): QuizSession | null {
  const session = readJson<QuizSession | null>(KEYS.session, null, "session");
  if (!session || !Array.isArray(session.questions) || session.questions.length === 0) return null;
  return session;
}

export function saveSession(session: QuizSession): void {
  writeJson(KEYS.session, session, "session");
}

export function clearSession(): void {
  removeKey(KEYS.session, "session");
}

/* Results ---------------------------------------------------------------- */

export function saveLastResult(result: QuizResult): void {
  writeJson(KEYS.lastResult, result, "session");
}

export function loadLastResult(): QuizResult | null {
  const result = readJson<QuizResult | null>(KEYS.lastResult, null, "session");
  return result && Array.isArray(result.items) ? result : null;
}

/* History ---------------------------------------------------------------- */

export function loadHistory(): HistoryEntry[] {
  const history = readJson<HistoryEntry[]>(KEYS.history, []);
  return Array.isArray(history) ? history : [];
}

export function appendHistory(entry: HistoryEntry): void {
  const history = [entry, ...loadHistory()].slice(0, HISTORY_LIMIT);
  writeJson(KEYS.history, history);
}

export function clearHistory(): void {
  removeKey(KEYS.history);
}

/* Bookmarks -------------------------------------------------------------- */

export function loadBookmarks(): string[] {
  const bookmarks = readJson<string[]>(KEYS.bookmarks, []);
  return Array.isArray(bookmarks) ? bookmarks.filter((id) => typeof id === "string") : [];
}

export function isBookmarked(questionId: string): boolean {
  return loadBookmarks().includes(questionId);
}

export function toggleBookmark(questionId: string): boolean {
  const bookmarks = loadBookmarks();
  const exists = bookmarks.includes(questionId);
  const next = exists ? bookmarks.filter((id) => id !== questionId) : [questionId, ...bookmarks];
  writeJson(KEYS.bookmarks, next);
  return !exists;
}
