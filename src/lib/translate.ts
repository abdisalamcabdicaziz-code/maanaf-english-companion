import { translateToSomali } from "./ai.functions";

const cache = new Map<string, Promise<string>>();
let queue: { text: string; resolve: (s: string) => void; reject: (e: unknown) => void }[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

async function flush() {
  timer = null;
  const batch = queue.splice(0, 30);
  if (queue.length) timer = setTimeout(flush, 20);
  try {
    const out = await translateToSomali({ data: { texts: batch.map((b) => b.text) } });
    batch.forEach((b, i) => {
      const translated = out[i] ?? "";
      try { localStorage.setItem(`maanaf-so:${b.text}`, translated); } catch { /* Memory cache still works. */ }
      b.resolve(translated);
    });
  } catch (e) {
    batch.forEach((b) => {
      cache.delete(b.text);
      b.reject(e);
    });
  }
}

/** Translates English to Somali, batching nearby requests into one call and caching results. */
export function toSomali(text: string): Promise<string> {
  const hit = cache.get(text);
  if (hit) return hit;
  try {
    const saved = localStorage.getItem(`maanaf-so:${text}`);
    if (saved) { const cached = Promise.resolve(saved); cache.set(text, cached); return cached; }
  } catch { /* Continue with the network translation. */ }
  const p = new Promise<string>((resolve, reject) => {
    queue.push({ text, resolve, reject });
    if (!timer) timer = setTimeout(flush, 40);
  });
  cache.set(text, p);
  return p;
}
