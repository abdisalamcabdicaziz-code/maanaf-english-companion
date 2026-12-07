import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Loader2, Volume2, Trophy, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { generateExam, type ExamQuestion } from "@/lib/ai.functions";
import { useApp } from "@/lib/app-state";
import { examXp } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { AppPage } from "@/components/maanaf/page";
import { Card, PageTitle } from "@/components/maanaf/AppShell";
import { LevelPills } from "@/components/maanaf/LevelPills";
import { Turjun } from "@/components/maanaf/Turjun";
import { MasteryCard } from "@/components/maanaf/MasteryCard";
import { OnlineNotice } from "@/components/maanaf/OnlineNotice";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/exam")({
  head: () => AppPage("Exam", "English quizzes for vocabulary, grammar and listening with mistake review."),
  component: Exam,
});

const norm = (s: string) => s.trim().toLowerCase().replace(/[.!?,]/g, "").replace(/\s+/g, " ");

function Exam() {
  const { level, saveExam } = useApp();
  const gen = useServerFn(generateExam);
  const [qs, setQs] = useState<ExamQuestion[] | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function start() {
    setBusy(true); setErr(null); setDone(false);
    try { const r = await gen({ data: { level } }); setQs(r); setAnswers(r.map(() => "")); setI(0); }
    catch (e) { setErr(e instanceof Error ? e.message : "Try again"); } finally { setBusy(false); }
  }

  if (!qs) {
    return (
      <div className="space-y-4">
        <PageTitle title="Exam" subtitle="10 questions: vocabulary, grammar and listening." />
        <LevelPills />
        <MasteryCard />
        <OnlineNotice liveFeature="AI exam creation and cloud saving" />
        <Card className="text-center">
          <Trophy className="mx-auto size-12 text-gold" />
          <p className="mt-2 text-lg font-extrabold">{level} Exam</p>
          <p className="text-sm text-muted-foreground">Earn 10 XP per correct answer, +20 bonus for 80% or more.</p>
          <Turjun text="Earn 10 XP per correct answer, plus a 20 XP bonus for 80% or more." compact />
          <button onClick={start} disabled={busy} className="mt-4 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-8 font-bold text-primary-foreground disabled:opacity-60">
            {busy && <Loader2 className="size-4 animate-spin" />}{busy ? "Creating exam…" : "Start exam"}
          </button>
          {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
        </Card>
      </div>
    );
  }

  const correct = qs.map((q, k) => norm(answers[k] ?? "") === norm(q.answer));
  const score = correct.filter(Boolean).length;

  if (done) {
    const cats = ["Vocabulary", "Grammar", "Listening"] as const;
    return (
      <div className="space-y-4">
        <Card className="bg-hero text-center text-primary-foreground">
          <p className="text-sm font-bold opacity-90">{level} RESULT</p>
          <p className="text-5xl font-extrabold">{score}/{qs.length}</p>
          <p className="mt-1 font-bold">+{examXp(score, qs.length)} XP</p>
        </Card>
        <div className="grid grid-cols-3 gap-2">
          {cats.map((c) => {
            const idxs = qs.map((q, k) => (q.category === c ? k : -1)).filter((k) => k >= 0);
            const ok = idxs.filter((k) => correct[k]).length;
            return <Card key={c} className="p-3 text-center"><p className="text-xs text-muted-foreground">{c}</p><p className="text-xl font-extrabold">{ok}/{idxs.length}</p></Card>;
          })}
        </div>
        <h2 className="text-lg font-extrabold">Mistake review</h2>
        {qs.map((q, k) => correct[k] ? null : (
          <Card key={k}>
            <p className="text-xs font-bold text-primary">{q.category}</p>
            <p className="font-semibold">{q.prompt}</p>
            <p className="mt-1 text-sm">Your answer: <span className="text-destructive line-through">{answers[k] || "—"}</span></p>
            <p className="text-sm">Correct: <strong className="text-success">{q.answer}</strong></p>
            <p className="mt-1 text-sm text-muted-foreground">{q.explanation}</p>
            <Turjun text={q.explanation} somali={q.somaliExplanation} compact />
          </Card>
        ))}
        {score === qs.length && <Card className="text-center font-bold">🎉 No mistakes — perfect score!</Card>}
        <button onClick={() => setQs(null)} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground"><RotateCcw className="size-4" /> New exam</button>
      </div>
    );
  }

  const q = qs[i];
  if (!q) return null;
  const a = answers[i] ?? "";
  const setA = (v: string) => setAnswers((arr) => arr.map((x, k) => (k === i ? v : x)));

  async function finish() {
    if (!qs) return;
    setDone(true);
    const advancedTo = await saveExam({
      level, score, total: qs.length, xp: examXp(score, qs.length), date: new Date().toISOString(),
      mistakes: qs.flatMap((qq, k) => (correct[k] ? [] : [{ prompt: qq.prompt, given: answers[k] ?? "", answer: qq.answer }])),
    });
    if (advancedTo) toast.success(`${level} mastered — ${advancedTo} is now your current level!`);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm font-bold"><span>Question {i + 1} / {qs.length}</span><span className="text-primary">{q.category}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((i + 1) / qs.length) * 100}%` }} /></div>
      <Card>
        {q.kind === "listening" && (
          <div className="mb-3 flex gap-2">
            <button onClick={() => speak(q.audioText, 1)} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"><Volume2 className="size-4" /> Listen</button>
            <button onClick={() => speak(q.audioText, 0.7)} className="rounded-full bg-secondary px-4 py-2 text-sm font-bold">Slow</button>
          </div>
        )}
        <p className="text-lg font-bold">{q.prompt}</p>
        <Turjun text={q.prompt} compact />
        {q.kind === "fill" ? (
          <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Type the missing word…" className="mt-3 h-12 w-full rounded-xl border border-border bg-background px-4 outline-hidden focus:border-primary" />
        ) : (
          <div className="mt-3 grid gap-2">
            {q.options.map((o) => (
              <button key={o} onClick={() => setA(o)} className={cn("rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition", a === o ? "border-primary bg-primary-soft" : "border-border")}>{o}</button>
            ))}
          </div>
        )}
      </Card>
      <div className="flex gap-2">
        {i > 0 && <button onClick={() => setI(i - 1)} className="h-12 flex-1 rounded-full border border-border bg-card font-bold">Back</button>}
        {i < qs.length - 1
          ? <button onClick={() => setI(i + 1)} disabled={!a} className="h-12 flex-1 rounded-full bg-primary font-bold text-primary-foreground disabled:opacity-50">Next</button>
          : <button onClick={finish} disabled={!a} className="h-12 flex-1 rounded-full bg-primary font-bold text-primary-foreground disabled:opacity-50">Finish</button>}
      </div>
    </div>
  );
}
