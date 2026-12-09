import { translateToSomali, translateToWorldLanguage } from "./ai.functions";
import type { Language } from "./languages";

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

type WorldItem = { text: string; language: Language; resolve: (s: string) => void; reject: (e: unknown) => void };
const worldCache = new Map<string, Promise<string>>();
const worldQueues = new Map<string, WorldItem[]>();
const worldTimers = new Map<string, ReturnType<typeof setTimeout>>();
const worldKey = (code: string, text: string) => `${code}:${text}`;

async function flushWorld(code: string) {
  worldTimers.delete(code);
  const queueForLanguage = worldQueues.get(code) ?? [];
  const batch = queueForLanguage.splice(0, 30);
  if (queueForLanguage.length) worldTimers.set(code, setTimeout(() => void flushWorld(code), 20));
  const first = batch[0];
  if (!first) return;
  const language = first.language;
  try {
    const out = await translateToWorldLanguage({ data: { texts: batch.map((item) => item.text), targetCode: code, targetLanguage: language.name } });
    batch.forEach((item, index) => {
      const translated = out[index] ?? "";
      try { localStorage.setItem(`maanaf-lang:${worldKey(code, item.text)}`, translated); } catch { /* Memory cache still works. */ }
      item.resolve(translated);
    });
  } catch (error) {
    batch.forEach((item) => {
      worldCache.delete(worldKey(code, item.text));
      item.reject(error);
    });
  }
}

/** Live world-language translation, batched per language and cached by language and source text. */
export function toWorldLanguage(text: string, language: Language): Promise<string> {
  const key = worldKey(language.code, text);
  const hit = worldCache.get(key);
  if (hit) return hit;
  try {
    const saved = localStorage.getItem(`maanaf-lang:${key}`);
    if (saved) { const cached = Promise.resolve(saved); worldCache.set(key, cached); return cached; }
  } catch { /* Continue with the network translation. */ }
  const promise = new Promise<string>((resolve, reject) => {
    const items = worldQueues.get(language.code) ?? [];
    items.push({ text, language, resolve, reject });
    worldQueues.set(language.code, items);
    if (!worldTimers.has(language.code)) worldTimers.set(language.code, setTimeout(() => void flushWorld(language.code), 40));
  });
  worldCache.set(key, promise);
  return promise;
}
