/** Arabic-aware presentation helpers (Western digits, Arabic plural forms). */

export function questionCountLabel(count: number): string {
  if (count === 1) return "سؤال واحد";
  if (count === 2) return "سؤالان";
  if (count >= 3 && count <= 10) return `${count} أسئلة`;
  return `${count} سؤالًا`;
}

export function categoryCountLabel(count: number): string {
  if (count === 1) return "قسم واحد";
  if (count === 2) return "قسمان";
  if (count >= 3 && count <= 10) return `${count} أقسام`;
  return `${count} قسمًا`;
}

export function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.round(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}

export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return minutes > 0 ? `${minutes}:${String(rest).padStart(2, "0")}` : String(rest);
}

export function formatDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat("ar-u-nu-latn", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

export function percentageLabel(value: number): string {
  return `${Math.round(value)}%`;
}

/** Arabic ordinal list used for option markers. */
export const OPTION_LETTERS = ["أ", "ب", "ج"] as const;

export function optionLetter(index: number): string {
  return OPTION_LETTERS[index] ?? String(index + 1);
}
