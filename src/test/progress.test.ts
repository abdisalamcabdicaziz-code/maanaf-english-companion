import { describe, it, expect } from "vitest";
import { nextStreak, examXp, currentStreak, emptyProgress } from "@/lib/progress";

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
