export type ExamRecord = { level: string; score: number; total: number; xp: number; date: string };
export type Progress = {
  xp: number;
  streak: number;
  lastActive: string | null;
  learnedWords: string[];
  exams: ExamRecord[];
};
export const emptyProgress: Progress = { xp: 0, streak: 0, lastActive: null, learnedWords: [], exams: [] };

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
}

/** Streak: same day keeps it, next day adds one, a gap restarts at 1. */
export function nextStreak(streak: number, lastActive: string | null, today: string): number {
  if (!lastActive) return 1;
  const diff = dayDiff(lastActive, today);
  if (diff <= 0) return Math.max(streak, 1);
  if (diff === 1) return streak + 1;
  return 1;
}

/** Streak shown today: it is lost once a full day is missed. */
export function currentStreak(p: Progress, today: string): number {
  if (!p.lastActive) return 0;
  return dayDiff(p.lastActive, today) <= 1 ? p.streak : 0;
}

export function addActivity(p: Progress, xp: number, today: string): Progress {
  return { ...p, xp: p.xp + xp, streak: nextStreak(p.streak, p.lastActive, today), lastActive: today };
}

/** Exam XP: 10 per correct answer, +20 bonus for 80% or more. */
export function examXp(score: number, total: number): number {
  return score * 10 + (total > 0 && score / total >= 0.8 ? 20 : 0);
}
