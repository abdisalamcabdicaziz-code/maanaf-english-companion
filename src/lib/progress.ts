export type ExamRecord = { level: string; score: number; total: number; xp: number; date: string };
export type Progress = {
  xp: number;
  streak: number;
  lastActive: string | null;
  learnedWords: string[];
  exams: ExamRecord[];
  completedPacks: Record<string, string[]>;
  passedLevels: string[];
};
export const emptyProgress: Progress = { xp: 0, streak: 0, lastActive: null, learnedWords: [], exams: [], completedPacks: {}, passedLevels: [] };

export const PACKS_PER_LEVEL = 7;
export const MASTERY_PASS_RATE = 0.8;
const LEVEL_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function normalizeProgress(value: Partial<Progress> | null | undefined): Progress {
  return {
    ...emptyProgress,
    ...value,
    learnedWords: Array.isArray(value?.learnedWords) ? value.learnedWords : [],
    exams: Array.isArray(value?.exams) ? value.exams : [],
    completedPacks: value?.completedPacks && typeof value.completedPacks === "object" ? value.completedPacks : {},
    passedLevels: Array.isArray(value?.passedLevels) ? value.passedLevels : [],
  };
}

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
  return score * 10 + (total > 0 && score / total >= MASTERY_PASS_RATE ? 20 : 0);
}

export function completedPackDates(p: Progress, level: string): string[] {
  return Array.isArray(p.completedPacks[level]) ? p.completedPacks[level] : [];
}

/** A pack counts once; the first completion earns 20 XP and records activity. */
export function completeDailyPack(p: Progress, level: string, packDate: string, today: string): Progress {
  const dates = completedPackDates(p, level);
  if (dates.includes(packDate)) return p;
  return addActivity({ ...p, completedPacks: { ...p.completedPacks, [level]: [...dates, packDate].sort().reverse() } }, 20, today);
}

export function bestExamRate(p: Progress, level: string): number {
  return p.exams.filter((e) => e.level === level && e.total > 0).reduce((best, e) => Math.max(best, e.score / e.total), 0);
}

/** Mastery is 70% daily packs and 30% best exam score, capped at 100%. */
export function levelMastery(p: Progress, level: string): { percent: number; packs: number; bestRate: number; canAdvance: boolean } {
  const packs = Math.min(completedPackDates(p, level).length, PACKS_PER_LEVEL);
  const bestRate = bestExamRate(p, level);
  return {
    packs,
    bestRate,
    percent: Math.round((packs / PACKS_PER_LEVEL) * 70 + Math.min(bestRate, 1) * 30),
    canAdvance: packs >= PACKS_PER_LEVEL && bestRate >= MASTERY_PASS_RATE,
  };
}

export function nextLevel(level: string): string | null {
  const index = LEVEL_ORDER.indexOf(level);
  return index >= 0 ? (LEVEL_ORDER[index + 1] ?? null) : null;
}

export function recordExam(p: Progress, record: ExamRecord, today: string): Progress {
  const passed = record.total > 0 && record.score / record.total >= MASTERY_PASS_RATE;
  const passedLevels = passed && !p.passedLevels.includes(record.level) ? [...p.passedLevels, record.level] : p.passedLevels;
  return addActivity({ ...p, exams: [record, ...p.exams], passedLevels }, record.xp, today);
}
