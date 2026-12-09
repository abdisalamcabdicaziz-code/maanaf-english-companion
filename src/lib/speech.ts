import maanafAudio from "@/assets/maanaf-recorder.aac.asset.json";
import { toast } from "sonner";

export type VoiceId = "maanaf" | "clara" | "maya" | "liam" | "noah";
export type VoiceProfile = {
  id: VoiceId;
  name: string;
  gender: "Female" | "Male" | "Custom";
  lang: "en-US" | "en-GB";
  pitch: number;
  pace: number;
  preferredNames: RegExp;
};

export const MAANAF_INTRO = "Let's practice English together";

export const VOICE_PROFILES: VoiceProfile[] = [
  { id: "maanaf", name: "MAANAF", gender: "Custom", lang: "en-US", pitch: 0.94, pace: 0.96, preferredNames: /daniel|david|alex|fred|aaron|arthur|guy/i },
  { id: "clara", name: "Clara", gender: "Female", lang: "en-US", pitch: 1.08, pace: 1, preferredNames: /samantha|aria|jenny|zira|google us english|ava|allison/i },
  { id: "maya", name: "Maya", gender: "Female", lang: "en-GB", pitch: 0.98, pace: 0.94, preferredNames: /libby|sonia|serena|kate|stephanie|google uk english female|hazel/i },
  { id: "liam", name: "Liam", gender: "Male", lang: "en-US", pitch: 0.88, pace: 0.96, preferredNames: /guy|david|alex|fred|aaron|google us english|arthur/i },
  { id: "noah", name: "Noah", gender: "Male", lang: "en-GB", pitch: 0.82, pace: 0.9, preferredNames: /daniel|george|ryan|thomas|google uk english male|oliver/i },
];

const VOICE_KEY = "maanaf-voice";
let cachedVoice: SpeechSynthesisVoice | null = null;
let cachedVoiceId: VoiceId | null = null;
let speakSequence = 0;
let currentAudio: HTMLAudioElement | null = null;

export function getVoiceProfile(id?: string | null): VoiceProfile {
  const profile = VOICE_PROFILES.find((v) => v.id === id) ?? VOICE_PROFILES.find((v) => v.id === "clara");
  if (!profile) throw new Error("Voice profiles are unavailable.");
  return profile;
}

export function getStoredVoice(): VoiceId {
  if (typeof window === "undefined") return "clara";
  try {
    const value = localStorage.getItem(VOICE_KEY);
    return VOICE_PROFILES.some((v) => v.id === value) ? (value as VoiceId) : "clara";
  } catch {
    return "clara";
  }
}

export function storeVoice(id: VoiceId): void {
  try { localStorage.setItem(VOICE_KEY, id); } catch { /* Voice still applies for this session. */ }
  cachedVoice = null;
  cachedVoiceId = null;
}

function pickVoice(profile: VoiceProfile): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  if (cachedVoice && cachedVoiceId === profile.id) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  // A custom recording is not a cloned TTS voice. Only explicitly male device
  // voices may read dynamic MAANAF text; never silently use Clara or a default.
  const eligible = profile.id === "maanaf" ? voices.filter((v) =>
    /male|david|alex|fred|aaron|arthur|daniel|george|ryan|thomas|oliver|guy|james/i.test(v.name)
    && !/female|clara|samantha|aria|jenny|zira|ava|allison|libby|sonia|serena|kate|stephanie|hazel|susan|karen|moira|tessa/i.test(v.name)
  ) : voices;
  const sameLang = eligible.filter((v) => v.lang.replace("_", "-") === profile.lang);
  const nearbyLang = eligible.filter((v) => v.lang.startsWith(profile.lang.slice(0, 2)));
  const genderNames = profile.gender === "Male" || profile.gender === "Custom"
    ? /male|david|alex|fred|aaron|arthur|daniel|george|ryan|thomas|oliver|guy|james/i
    : /female|samantha|aria|jenny|zira|ava|allison|libby|sonia|serena|kate|stephanie|hazel|susan|karen|moira|tessa/i;
  const voice = sameLang.find((v) => profile.preferredNames.test(v.name))
    ?? nearbyLang.find((v) => profile.preferredNames.test(v.name))
    ?? sameLang.find((v) => genderNames.test(v.name))
    ?? nearbyLang.find((v) => genderNames.test(v.name))
    ?? sameLang[0]
    ?? nearbyLang[0]
    ?? eligible.find((v) => v.lang.startsWith("en"))
    ?? null;
  cachedVoice = voice;
  cachedVoiceId = profile.id;
  return voice;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null;
    cachedVoiceId = null;
  };
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function stopCurrentAudio(): void {
  if (!currentAudio) return;
  currentAudio.pause();
  currentAudio.currentTime = 0;
  currentAudio = null;
}

export type SpeakOptions = { rate?: number; voice?: VoiceId; pitch?: number; onEnd?: () => void };

export function speakWithOptions(text: string, options: SpeakOptions = {}): void {
  stopCurrentAudio();
  if (!canSpeak()) { options.onEnd?.(); return; }
  const profile = getVoiceProfile(options.voice ?? getStoredVoice());
  const synth = window.speechSynthesis;
  const sequence = ++speakSequence;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(profile);
  if (profile.id === "maanaf" && !voice) {
    toast.error("MAANAF's recording is available through Welcome. This device has no compatible male voice for new text; choose another voice to hear lessons and replies.");
    options.onEnd?.();
    return;
  }
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? profile.lang;
  utterance.rate = Math.max(0.5, Math.min(1.4, (options.rate ?? 1) * profile.pace));
  utterance.pitch = options.pitch ?? profile.pitch;
  if (options.onEnd) {
    utterance.onend = () => { if (sequence === speakSequence) options.onEnd?.(); };
    utterance.onerror = () => { if (sequence === speakSequence) options.onEnd?.(); };
  }
  // Chrome sometimes drops speech immediately after cancel().
  setTimeout(() => { if (sequence === speakSequence) synth.speak(utterance); }, 40);
}

export function speak(text: string, rate = 1, onEnd?: () => void, voice?: VoiceId): void {
  const options: SpeakOptions = { rate };
  if (onEnd) options.onEnd = onEnd;
  if (voice) options.voice = voice;
  speakWithOptions(text, options);
}

/** Plays the supplied MAANAF welcome. Dynamic lesson text still uses speech synthesis. */
export function playMaanafIntro(onEnd?: () => void): void {
  if (typeof window === "undefined") { onEnd?.(); return; }
  stopSpeaking();
  const sequence = ++speakSequence;
  const audio = new Audio(maanafAudio.url);
  currentAudio = audio;
  audio.preload = "auto";
  let finished = false;
  const finish = () => {
    if (finished || sequence !== speakSequence) return;
    finished = true;
    if (currentAudio === audio) currentAudio = null;
    onEnd?.();
  };
  const fallback = () => {
    if (finished || sequence !== speakSequence) return;
    finished = true;
    if (currentAudio === audio) currentAudio = null;
    speak(MAANAF_INTRO, 1, onEnd, "maanaf");
  };
  audio.onended = finish;
  audio.onerror = fallback;
  audio.play().catch(fallback);
}

export function stopSpeaking(): void {
  speakSequence += 1;
  stopCurrentAudio();
  if (canSpeak()) window.speechSynthesis.cancel();
}

type Rec = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

export function createRecognizer(): Rec | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!C) return null;
  const r = new C();
  r.lang = "en-US";
  r.interimResults = true;
  r.continuous = false;
  return r;
}
