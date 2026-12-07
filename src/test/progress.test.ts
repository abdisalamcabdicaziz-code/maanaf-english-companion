import { describe, it, expect } from "vitest";
import { nextStreak, examXp, currentStreak, emptyProgress, completeDailyPack, levelMastery, recordExam, PACKS_PER_LEVEL } from "@/lib/progress";

describe("streak", () => {
  it("starts at 1", () => expect(nextStreak(0, null, "2026-01-05")).toBe(1));
  it("same day keeps", () => expect(nextStreak(3, "2026-01-05", "2026-01-05")).toBe(3));
  it("next day adds", () => expect(nextStreak(3, "2026-01-05", "2026-01-06")).toBe(4));
  it("gap resets", () => expect(nextStreak(3, "2026-01-05", "2026-01-08")).toBe(1));
  it("shown as 0 after a missed day", () =>
    expect(currentStreak({ ...emptyProgress, streak: 5, lastActive: "2026-01-01" }, "2026-01-04")).toBe(0));
});
describe("exam xp", () => {
  it("10 per correct", () => expect(examXp(5, 10)).toBe(50));
  it("bonus at 80%", () => expect(examXp(8, 10)).toBe(100));
});

describe("level mastery", () => {
  const withSevenPacks = () => Array.from({ length: PACKS_PER_LEVEL }, (_, i) => `2026-01-0${i + 1}`).reduce(
    (p, date) => completeDailyPack(p, "A1", date, "2026-01-08"),
    emptyProgress,
  );

  it("does not advance with seven packs but a 70% exam", () => {
    const p = recordExam(withSevenPacks(), { level: "A1", score: 7, total: 10, xp: 70, date: "2026-01-08" }, "2026-01-08");
    expect(levelMastery(p, "A1").canAdvance).toBe(false);
  });

  it("advances with seven packs and an 80% exam", () => {
    const p = recordExam(withSevenPacks(), { level: "A1", score: 8, total: 10, xp: 100, date: "2026-01-08" }, "2026-01-08");
    expect(levelMastery(p, "A1").canAdvance).toBe(true);
    expect(levelMastery(p, "A1").percent).toBe(94);
    expect(p.passedLevels).toContain("A1");
  });

  it("does not advance with six packs and a perfect exam", () => {
    let p = completeDailyPack(emptyProgress, "A1", "2026-01-01", "2026-01-01");
    p = recordExam(p, { level: "A1", score: 10, total: 10, xp: 120, date: "2026-01-01" }, "2026-01-01");
    expect(levelMastery(p, "A1").canAdvance).toBe(false);
  });

  it("counts a repeated daily pack once and awards 20 XP once", () => {
    const once = completeDailyPack(emptyProgress, "A1", "2026-01-01", "2026-01-01");
    const twice = completeDailyPack(once, "A1", "2026-01-01", "2026-01-01");
    expect(twice.completedPacks["A1"]).toEqual(["2026-01-01"]);
    expect(twice.xp).toBe(20);
  });
});
