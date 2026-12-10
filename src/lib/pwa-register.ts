import { registerSW } from "virtual:pwa-register";

function isPreviewHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  const firstLabel = host.split(".")[0] ?? "";
  return host === "id-preview--a8a7bfff-8a43-4493-b5e1-bd28784f7138.lovable.app"
    || host === "project--a8a7bfff-8a43-4493-b5e1-bd28784f7138-dev.lovable.app"
    || host === "project--a8a7bfff-8a43-4493-b5e1-bd28784f7138-dev.gpt-eng.com"
    || host === "project--a8a7bfff-8a43-4493-b5e1-bd28784f7138-dev.gptengineer.run"
    || host === "lovableproject.com" || host.endsWith(".lovableproject.com")
    || host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com")
    || host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")
    || ((host.endsWith(".lovable.app") || host.endsWith(".gpt-eng.com") || host.endsWith(".gptengineer.run"))
      && /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(firstLabel));
}

async function removeAppWorkers(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.allSettled(registrations.filter((r) => r.active?.scriptURL.endsWith("/sw.js") || r.waiting?.scriptURL.endsWith("/sw.js") || r.installing?.scriptURL.endsWith("/sw.js")).map((r) => r.unregister()));
}

export function registerOfflineShell(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  const refused = !import.meta.env.PROD || window.self !== window.top || isPreviewHostname(window.location.hostname)
    || new URLSearchParams(window.location.search).has("sw") && new URLSearchParams(window.location.search).get("sw") === "off";
  if (refused) { void removeAppWorkers(); return; }
  const updateSW = registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const cacheKey = `workbox-runtime-${registration.scope}`;
      void caches.open(cacheKey).then((cache) => cache.match(location.pathname).then((hit) => {
        if (!hit) return cache.add(location.pathname);
        return undefined;
      })).catch(() => { /* Navigation caching still works after the next visit. */ });
    },
  });
  window.addEventListener("maanaf:update-app", () => { void updateSW(true); }, { once: true });
}
