import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ register: vi.fn((_options: unknown) => vi.fn()) }));
vi.mock("virtual:pwa-register", () => ({ registerSW: mocks.register }));
import { registerOfflineShell } from "@/lib/pwa-register";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("offline registration safety", () => {
  function setup(hostname: string, search = "", framed = false) {
    const unregister = vi.fn().mockResolvedValue(true);
    const messagingUnregister = vi.fn();
    vi.stubGlobal("navigator", { serviceWorker: { getRegistrations: async () => [
      { active: { scriptURL: "https://example.com/sw.js" }, unregister },
      { active: { scriptURL: "https://example.com/firebase-messaging-sw.js" }, unregister: messagingUnregister },
    ] } });
    const self = {};
    vi.stubGlobal("window", { location: { hostname, search }, self, top: framed ? {} : self, addEventListener: vi.fn() });
    return { unregister, messagingUnregister };
  }

  it.each([
    "id-preview--a8a7bfff-8a43-4493-b5e1-bd28784f7138.lovable.app",
    "preview-v2--test.gpt-eng.com",
    "project--a8a7bfff-8a43-4493-b5e1-bd28784f7138-dev.lovable.app",
    "test.lovableproject.com",
    "test.lovableproject-dev.com",
    "test.beta.lovable.dev",
  ])("never registers in preview %s and preserves messaging workers", async (host) => {
    vi.stubEnv("PROD", true);
    const { unregister, messagingUnregister } = setup(host);
    registerOfflineShell();
    await vi.waitFor(() => expect(unregister).toHaveBeenCalledOnce());
    expect(mocks.register).not.toHaveBeenCalled();
    expect(messagingUnregister).not.toHaveBeenCalled();
  });

  it.each(["development", "iframe", "kill switch"])("refuses %s", async (reason) => {
    vi.stubEnv("PROD", reason !== "development");
    const { unregister } = setup("maanab-english-companion.lovable.app", reason === "kill switch" ? "?sw=off" : "", reason === "iframe");
    registerOfflineShell();
    await vi.waitFor(() => expect(unregister).toHaveBeenCalledOnce());
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("registers on the published app and seeds the same Workbox navigation cache", async () => {
    vi.stubEnv("PROD", true);
    setup("maanab-english-companion.lovable.app");
    const add = vi.fn().mockResolvedValue(undefined);
    const open = vi.fn().mockResolvedValue({ match: vi.fn().mockResolvedValue(undefined), add });
    vi.stubGlobal("caches", { open });
    vi.stubGlobal("location", { pathname: "/read" });
    registerOfflineShell();
    const options = mocks.register.mock.calls[0]?.[0] as unknown as { onRegisteredSW: (url: string, registration: { scope: string }) => void };
    options.onRegisteredSW("/sw.js", { scope: "https://maanab-english-companion.lovable.app/" });
    await vi.waitFor(() => expect(add).toHaveBeenCalledWith("/read"));
    expect(open).toHaveBeenCalledWith("workbox-runtime-https://maanab-english-companion.lovable.app/");
  });
});