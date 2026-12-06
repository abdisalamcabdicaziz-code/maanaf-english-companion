import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/lib/app-state";
import { LogoMark } from "@/components/maanaf/Logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MAANAF — Personal English Tutor" },
      { name: "description", content: "Your personal English tutor with Somali help: daily lessons, AI speaking practice, stories and exams." },
      { property: "og:title", content: "MAANAF — Personal English Tutor" },
      { property: "og:description", content: "Your personal English tutor with Somali help: daily lessons, AI speaking practice, stories and exams." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const { mode, startGuest } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (mode === "user" || mode === "guest") void navigate({ to: "/learn", replace: true });
  }, [mode, navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (tab === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { display_name: name || email.split("@")[0] } } });
        if (error) throw error;
        if (!data.session) setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 py-8">
      <div className="bg-hero relative overflow-hidden rounded-[28px] p-6 text-primary-foreground shadow-card">
        <div className="absolute -right-10 -top-10 size-40 rounded-full bg-primary-foreground/10" />
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-primary-foreground/15 p-1.5"><LogoMark className="size-11" /></div>
          <div>
            <p className="text-2xl font-extrabold tracking-tight">MAANAF</p>
            <p className="text-sm opacity-90">Personal English Tutor</p>
          </div>
        </div>
        <h1 className="mt-6 text-3xl font-extrabold leading-tight">Speak English with confidence.</h1>
        <p className="mt-2 text-sm opacity-90">Daily lessons, an AI speaking coach, stories and exams — with Somali help one tap away.</p>
        <p className="mt-1 text-xs opacity-80" lang="so">Ku baro Ingiriisi si kalsooni leh — turjumaad Soomaali ah hal taabasho.</p>
      </div>

      <div className="mt-6 rounded-[20px] bg-card p-5 shadow-card">
        {sent ? (
          <div className="py-6 text-center">
            <p className="text-lg font-bold">Check your email ✉️</p>
            <p className="mt-1 text-sm text-muted-foreground">We sent a confirmation link to {email}. Open it, then come back to log in.</p>
            <button className="mt-4 text-sm font-semibold text-primary" onClick={() => { setSent(false); setTab("login"); }}>Back to log in</button>
          </div>
        ) : (
          <>
            <div className="mb-4 grid grid-cols-2 rounded-full bg-muted p-1 text-sm font-bold">
              {(["signup", "login"] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} className={`rounded-full py-2 transition ${tab === t ? "bg-card shadow-card" : "text-muted-foreground"}`}>
                  {t === "signup" ? "Sign Up" : "Log In"}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="space-y-3">
              {tab === "signup" && (
                <div><Label htmlFor="name">Your name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Amina" className="mt-1 h-11 rounded-xl" /></div>
              )}
              <div><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-11 rounded-xl" /></div>
              <div><Label htmlFor="password">Password</Label><Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 h-11 rounded-xl" /></div>
              <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60">
                {busy && <Loader2 className="size-4 animate-spin" />}{tab === "signup" ? "Create account" : "Log in"}
              </button>
            </form>
            <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />or<div className="h-px flex-1 bg-border" /></div>
            <button onClick={startGuest} className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-primary/30 font-bold text-accent-foreground transition hover:bg-primary-soft">
              <Sparkles className="size-4" /> Quick Guest Start
            </button>
            <p className="mt-2 text-center text-xs text-muted-foreground">Guest progress stays on this phone only.</p>
          </>
        )}
      </div>
    </div>
  );
}
