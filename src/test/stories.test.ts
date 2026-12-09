import { describe, expect, it } from "vitest";
import { stories } from "@/lib/stories";

describe("graded multi-speaker stories", () => {
  it("has one story for each A1–C2 level", () => {
    expect(stories.map((story) => story.level)).toEqual(["A1", "A2", "B1", "B2", "C1", "C2"]);
  });

  it.each(stories)("$level story stays within 350–450 words", (story) => {
    const count = story.turns.map((turn) => turn.text).join(" ").trim().split(/\s+/).length;
    expect(count).toBeGreaterThanOrEqual(350);
    expect(count).toBeLessThanOrEqual(450);
  });

  it.each(stories)("$level has distinct character voices and natural pauses", (story) => {
    const characterVoices = new Set(story.turns.filter((turn) => turn.role === "character").map((turn) => turn.voice));
    expect(characterVoices.size).toBeGreaterThanOrEqual(2);
    for (const turn of story.turns) {
      expect(turn.pauseAfter).toBeGreaterThanOrEqual(350);
      expect(turn.pace).toBeGreaterThanOrEqual(0.9);
      expect(turn.pace).toBeLessThanOrEqual(1.04);
    }
  });
});