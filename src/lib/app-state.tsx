import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { addActivity, emptyProgress, todayKey, type ExamRecord, type Progress } from "./progress";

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
  level: Level;
  setLevel: (l: Level) => void;
  startGuest: () => void;
  signOut: () => Promise<void>;
  earnXp: (xp: number) => void;
  learnWord: (w: string) => void;
  saveExam: (r: ExamRecord & { mistakes: unknown[] }) => Promise<void>;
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
  const [level, setLevelState] = useState<Level>("A1");

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(PREF_KEY) ?? "{}") as { so?: boolean; level?: Level };
      if (p.so) setSomaliOnState(true);
      if (p.level && LEVELS.includes(p.level)) setLevelState(p.level);
    } catch { /* ignore */ }
  }, []);

  const savePrefs = (so: boolean, lv: Level) => localStorage.setItem(PREF_KEY, JSON.stringify({ so, level: lv }));
  const setSomaliOn = (v: boolean) => { setSomaliOnState(v); savePrefs(v, level); };
  const setLevel = (l: Level) => { setLevelState(l); savePrefs(somaliOn, l); };

  const loadUser = useCallback(async (u: User) => {
    setUser(u);
    const [{ data: prof }, { data: exams }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", u.id).maybeSingle(),
      supabase.from("exam_results").select("level,score,total,xp_earned,created_at").order("created_at", { ascending: false }).limit(50),
    ]);
    setDisplayName(prof?.display_name ?? u.email?.split("@")[0] ?? "Learner");
    setProgress({
      xp: prof?.xp ?? 0,
      streak: prof?.streak ?? 0,
      lastActive: prof?.last_active_date ?? null,
      learnedWords: prof?.learned_words ?? [],
      exams: (exams ?? []).map((e) => ({ level: e.level, score: e.score, total: e.total, xp: e.xp_earned, date: e.created_at })),
    });
    setMode("user");
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") { setUser(null); setProgress(emptyProgress); setMode("none"); }
      else if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && session?.user) void loadUser(session.user);
      else if (event === "INITIAL_SESSION") {
        const g = localStorage.getItem(GUEST_KEY);
        if (g) { try { setProgress({ ...emptyProgress, ...(JSON.parse(g) as Progress) }); } catch { /* ignore */ } setDisplayName("Guest"); setMode("guest"); }
        else setMode("none");
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [loadUser]);

  const persist = useCallback(async (p: Progress) => {
    if (mode === "guest") localStorage.setItem(GUEST_KEY, JSON.stringify(p));
    else if (mode === "user" && user) {
      await supabase.from("profiles").update({ xp: p.xp, streak: p.streak, last_active_date: p.lastActive, learned_words: p.learnedWords, updated_at: new Date().toISOString() }).eq("id", user.id);
    }
  }, [mode, user]);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((prev) => { const next = fn(prev); void persist(next); return next; });
  }, [persist]);

  const value = useMemo<Ctx>(() => ({
    mode, user, displayName, progress, somaliOn, setSomaliOn, level, setLevel,
    startGuest: () => {
      localStorage.setItem(GUEST_KEY, JSON.stringify(progress));
      setDisplayName("Guest"); setMode("guest");
    },
    signOut: async () => {
      if (mode === "guest") { localStorage.removeItem(GUEST_KEY); setProgress(emptyProgress); setMode("none"); return; }
      await supabase.auth.signOut();
    },
    earnXp: (xp) => update((p) => addActivity(p, xp, todayKey())),
    learnWord: (w) => update((p) => p.learnedWords.includes(w) ? p : addActivity({ ...p, learnedWords: [...p.learnedWords, w] }, 5, todayKey())),
    saveExam: async (r) => {
      update((p) => addActivity({ ...p, exams: [{ level: r.level, score: r.score, total: r.total, xp: r.xp, date: r.date }, ...p.exams] }, r.xp, todayKey()));
      if (mode === "user" && user) {
        await supabase.from("exam_results").insert({ user_id: user.id, level: r.level, score: r.score, total: r.total, xp_earned: r.xp, mistakes: r.mistakes as never });
      }
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [mode, user, displayName, progress, somaliOn, level, update]);

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside provider");
  return c;
}
