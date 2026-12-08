import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { addActivity, completeDailyPack, emptyProgress, levelMastery, nextLevel, normalizeProgress, recordExam, todayKey, type ExamRecord, type Progress } from "./progress";
import { getStoredVoice, storeVoice, type VoiceId } from "./speech";
import { getLanguage } from "./languages";

export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Level = (typeof LEVELS)[number];

type Mode = "loading" | "none" | "guest" | "user";
type Ctx = {
  mode: Mode;
  user: User | null;
  displayName: string;
  progress: Progress;
  somaliOn: boolean;
  setSomaliOn: (v: boolean) => void;
  translationLanguage: string | null;
  setTranslationLanguage: (code: string | null) => void;
  level: Level;
  setLevel: (l: Level) => void;
  voice: VoiceId;
  setVoice: (v: VoiceId) => void;
  startGuest: () => void;
  signOut: () => Promise<void>;
  earnXp: (xp: number) => void;
  learnWord: (w: string) => void;
  completePack: (level: Level, date: string) => void;
  saveExam: (r: ExamRecord & { mistakes: unknown[] }) => Promise<Level | null>;
};

const AppCtx = createContext<Ctx | null>(null);
const GUEST_KEY = "maanaf-guest-progress";
const PREF_KEY = "maanaf-prefs";

export function AppProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState("Learner");
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [somaliOn, setSomaliOnState] = useState(false);
  const [translationLanguage, setTranslationLanguageState] = useState<string | null>(null);
  const [level, setLevelState] = useState<Level>("A1");
  const [voice, setVoiceState] = useState<VoiceId>("clara");

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(PREF_KEY) ?? "{}") as { so?: boolean; level?: Level; language?: string | null };
      if (p.so) setSomaliOnState(true);
      if (p.level && LEVELS.includes(p.level)) setLevelState(p.level);
      if (p.language !== undefined) setTranslationLanguageState(getLanguage(p.language)?.code ?? null);
    } catch { /* Keep default preferences. */ }
    setVoiceState(getStoredVoice());
  }, []);

  const savePrefs = (so: boolean, lv: Level, language: string | null) => {
    try { localStorage.setItem(PREF_KEY, JSON.stringify({ so, level: lv, language })); } catch { /* Preferences still apply for this session. */ }
  };
  const setSomaliOn = (v: boolean) => { setSomaliOnState(v); savePrefs(v, level, translationLanguage); };
  const setLevel = (l: Level) => { setLevelState(l); savePrefs(somaliOn, l, translationLanguage); };
  const setTranslationLanguage = (code: string | null) => {
    const valid = getLanguage(code)?.code ?? null;
    setTranslationLanguageState(valid);
    savePrefs(somaliOn, level, valid);
  };
  const setVoice = (v: VoiceId) => { setVoiceState(v); storeVoice(v); };

  const loadUser = useCallback(async (u: User) => {
    setUser(u);
    const [{ data: prof }, { data: exams }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", u.id).maybeSingle(),
      supabase.from("exam_results").select("level,score,total,xp_earned,created_at").order("created_at", { ascending: false }).limit(50),
    ]);
    setDisplayName(prof?.display_name ?? u.email?.split("@")[0] ?? "Learner");
    setProgress(normalizeProgress({
      xp: prof?.xp ?? 0,
      streak: prof?.streak ?? 0,
      lastActive: prof?.last_active_date ?? null,
      learnedWords: prof?.learned_words ?? [],
      exams: (exams ?? []).map((e) => ({ level: e.level, score: e.score, total: e.total, xp: e.xp_earned, date: e.created_at })),
      completedPacks: (prof?.completed_packs ?? {}) as Record<string, string[]>,
      passedLevels: prof?.passed_levels ?? [],
    }));
    setMode("user");
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") { setUser(null); setProgress(emptyProgress); setMode("none"); }
      else if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && session?.user) void loadUser(session.user);
      else if (event === "INITIAL_SESSION") {
        const g = localStorage.getItem(GUEST_KEY);
        if (g) {
          try { setProgress(normalizeProgress(JSON.parse(g) as Partial<Progress>)); } catch { setProgress(emptyProgress); }
          setDisplayName("Guest"); setMode("guest");
        } else setMode("none");
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [loadUser]);

  const persist = useCallback(async (p: Progress) => {
    if (mode === "guest") localStorage.setItem(GUEST_KEY, JSON.stringify(p));
    else if (mode === "user" && user) {
      await supabase.from("profiles").update({
        xp: p.xp,
        streak: p.streak,
        last_active_date: p.lastActive,
        learned_words: p.learnedWords,
        completed_packs: p.completedPacks,
        passed_levels: p.passedLevels,
        updated_at: new Date().toISOString(),
      }).eq("id", user.id);
    }
  }, [mode, user]);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((prev) => { const next = fn(prev); void persist(next); return next; });
  }, [persist]);

  const value = useMemo<Ctx>(() => ({
    mode, user, displayName, progress, somaliOn, setSomaliOn, translationLanguage, setTranslationLanguage, level, setLevel, voice, setVoice,
    startGuest: () => {
      try { localStorage.setItem(GUEST_KEY, JSON.stringify(progress)); } catch { /* Guest mode still works for this session. */ }
      setDisplayName("Guest"); setMode("guest");
    },
    signOut: async () => {
      if (mode === "guest") { localStorage.removeItem(GUEST_KEY); setProgress(emptyProgress); setMode("none"); return; }
      await supabase.auth.signOut();
    },
    earnXp: (xp) => update((p) => addActivity(p, xp, todayKey())),
    learnWord: (w) => update((p) => p.learnedWords.includes(w) ? p : addActivity({ ...p, learnedWords: [...p.learnedWords, w] }, 5, todayKey())),
    completePack: (packLevel, date) => update((p) => completeDailyPack(p, packLevel, date, todayKey())),
    saveExam: async (r) => {
      const exam = { level: r.level, score: r.score, total: r.total, xp: r.xp, date: r.date };
      const nextProgress = recordExam(progress, exam, todayKey());
      update((p) => recordExam(p, exam, todayKey()));
      if (mode === "user" && user) {
        await supabase.from("exam_results").insert({ user_id: user.id, level: r.level, score: r.score, total: r.total, xp_earned: r.xp, mistakes: r.mistakes as never });
      }
      const following = nextLevel(r.level) as Level | null;
      if (following && levelMastery(nextProgress, r.level).canAdvance) {
        setLevel(following);
        return following;
      }
      return null;
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [mode, user, displayName, progress, somaliOn, translationLanguage, level, voice, update]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside provider");
  return c;
}
