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
  { id: "maanaf", name: "MAANAF", gender: "Custom", lang: "en-US", pitch: 1, pace: 0.92, preferredNames: /mark|rishi|tom|evan|nathan|james|google uk english male|arthur|fred|aaron/i },
  { id: "clara", name: "Clara", gender: "Female", lang: "en-US", pitch: 1.08, pace: 1, preferredNames: /samantha|aria|jenny|zira|google us english|ava|allison/i },
  { id: "maya", name: "Maya", gender: "Female", lang: "en-GB", pitch: 0.98, pace: 0.94, preferredNames: /libby|sonia|serena|kate|stephanie|google uk english female|hazel/i },
  { id: "liam", name: "Liam", gender: "Male", lang: "en-US", pitch: 0.88, pace: 0.96, preferredNames: /guy|david|alex|fred|aaron|google us english|arthur/i },
  { id: "noah", name: "Noah", gender: "Male", lang: "en-GB", pitch: 0.82, pace: 0.9, preferredNames: /daniel|george|ryan|thomas|google uk english male|oliver/i },
];

const VOICE_KEY = "maanaf-voice";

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

}

type DeviceVoice = Pick<SpeechSynthesisVoice, "name" | "lang" | "voiceURI">;
const FEMALE_NAMES = /female|clara|samantha|aria|jenny|zira|ava|allison|libby|sonia|serena|kate|stephanie|hazel|susan|karen|moira|tessa/i;
const MALE_NAMES = /male|david|alex|fred|aaron|arthur|daniel|george|ryan|thomas|oliver|guy|james|mark|rishi|tom|evan|nathan/i;

/** Reserve Clara first; no other profile can reuse her device voice. MAANAF picks last so it never takes a coach's voice when a spare one exists. */
export function assignDeviceVoices<T extends DeviceVoice>(voices: T[]): Partial<Record<VoiceId, T>> {
  const assigned: Partial<Record<VoiceId, T>> = {};
  const used = new Set<string>();
  const identity = (v: T) => v.voiceURI || `${v.name}:${v.lang}`;
  const order = [...VOICE_PROFILES.filter((p) => p.id !== "maanaf"), ...VOICE_PROFILES.filter((p) => p.id === "maanaf")];
  for (const profile of order) {
    const eligible = voices.filter((v) => {
      if (!v.lang.toLowerCase().startsWith("en")) return false;
      const female = FEMALE_NAMES.test(v.name);
      const male = !female && MALE_NAMES.test(v.name);
      return profile.gender === "Female" ? !male : !female;
    });
    const score = (v: T) => (profile.preferredNames.test(v.name) ? 8 : 0)
      + (v.lang.replace("_", "-").toLowerCase() === profile.lang.toLowerCase() ? 4 : 0)
      + ((profile.gender === "Female" ? FEMALE_NAMES : MALE_NAMES).test(v.name) ? 2 : 0);
    const ranked = [...eligible].sort((a, b) => score(b) - score(a));
    const clara = assigned.clara;
    const voice = ranked.find((v) => !used.has(identity(v)))
      ?? ranked.find((v) => (!clara || identity(v) !== identity(clara)));
    if (voice) { assigned[profile.id] = voice; used.add(identity(voice)); }
  }
  return assigned;
}

function pickVoice(profile: VoiceProfile): SpeechSynthesisVoice | null {
  if (!canSpeak()) return null;
  return assignDeviceVoices(window.speechSynthesis.getVoices())[profile.id] ?? null;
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

export type SpeakOptions = { rate?: number; voice?: VoiceId; pitch?: number; onEnd?: () => void; onUnavailable?: () => void };

export function speakWithOptions(text: string, options: SpeakOptions = {}): void {
  stopCurrentAudio();
  const profile = getVoiceProfile(options.voice ?? getStoredVoice());
  if (!canSpeak()) { options.onUnavailable?.(); return; }
  const synth = window.speechSynthesis;
  const sequence = ++speakSequence;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(profile);
  if (!voice) {
    toast.error(profile.id === "maanaf"
      ? "MAANAF has no separate English voice on this phone, so new text is shown without sound. The Welcome recording still plays; Clara will not be substituted."
      : `${profile.name} has no compatible English voice on this device. Install another English voice or choose a different coach; Clara will not be substituted.`);
    options.onUnavailable?.();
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

/** Plays only the supplied MAANAF welcome recording; the welcome itself is never replaced by device speech. */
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
    audio.pause();
    toast.error("MAANAF’s welcome recording could not play. Check your connection and tap Welcome again.");
    onEnd?.();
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
