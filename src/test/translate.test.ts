import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/ai.functions", () => ({ translateToSomali: vi.fn(), translateToWorldLanguage: vi.fn() }));

describe("translation cache", () => {
  beforeEach(() => { vi.resetModules(); vi.clearAllMocks(); localStorage.clear(); });

  it("batches world translations and reads them back without another AI call", async () => {
    const { translateToWorldLanguage } = await import("@/lib/ai.functions");
    vi.mocked(translateToWorldLanguage).mockResolvedValue(["Bonjour", "Merci"]);
    const { toWorldLanguage } = await import("@/lib/translate");
    const french = { code: "fr", name: "French", nativeName: "Français" };
    expect(await Promise.all([toWorldLanguage("Hello", french), toWorldLanguage("Thank you", french)])).toEqual(["Bonjour", "Merci"]);
    expect(translateToWorldLanguage).toHaveBeenCalledOnce();
    expect(localStorage.getItem("maanaf-lang:fr:Hello")).toBe("Bonjour");
    vi.resetModules();
    const reloaded = await import("@/lib/translate");
    expect(await reloaded.toWorldLanguage("Hello", french)).toBe("Bonjour");
    expect(translateToWorldLanguage).toHaveBeenCalledOnce();
  });

  it("keeps Somali cached separately from world languages", async () => {
    localStorage.setItem("maanaf-so:Hello", "Salaan");
    localStorage.setItem("maanaf-lang:fr:Hello", "Bonjour");
    const { toSomali, toWorldLanguage } = await import("@/lib/translate");
    expect(await toSomali("Hello")).toBe("Salaan");
    expect(await toWorldLanguage("Hello", { code: "fr", name: "French", nativeName: "Français" })).toBe("Bonjour");
  });
});