import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { getDailyLesson, checkSentence, type SentenceCheck } from "@/lib/ai.functions";
import { useApp } from "@/lib/app-state";
import { todayKey } from "@/lib/progress";
import { AppPage } from "@/components/maanaf/page";
import { Card, PageTitle } from "@/components/maanaf/AppShell";
import { LevelPills } from "@/components/maanaf/LevelPills";
import { SpeakButton } from "@/components/maanaf/SpeakButton";
import { Turjun } from "@/components/maanaf/Turjun";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn")({
  head: () => AppPage("Learn", "Daily English vocabulary and grammar lessons from A1 to C2."),
  component: Learn,
});

function Learn() {
  const { level, progress, learnWord } = useApp();
  const fetchLesson = useServerFn(getDailyLesson);
  const date = todayKey();
  const q = useQuery({
    queryKey: ["lesson", level, date],
    staleTime: Infinity,
    retry: 1,
    queryFn: async () => {
      const key = `maanaf-lesson-${level}-${date}`;
      const hit = localStorage.getItem(key);
      if (hit) return JSON.parse(hit) as Awaited<ReturnType<typeof getDailyLesson>>;
      const r = await fetchLesson({ data: { level, date } });
      localStorage.setItem(key, JSON.stringify(r));
      return r;
    },
  });

  return (
    <div className="space-y-4">
      <PageTitle title="Today's Lesson" subtitle="5 new words and one grammar rule every day." />
      <LevelPills />
      {q.isPending && <Card className="flex items-center gap-3 text-muted-foreground"><Loader2 className="size-5 animate-spin text-primary" /> Preparing your {level} lesson…</Card>}
      {q.isError && <Card><p className="text-sm">{q.error.message}</p><button onClick={() => q.refetch()} className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-primary"><RefreshCw className="size-4" /> Try again</button></Card>}
      {q.data && (
        <>
          <h2 className="pt-1 text-lg font-extrabold">Vocabulary</h2>
          {q.data.words.map((w) => {
            const learned = progress.learnedWords.includes(w.word);
            return (
              <Card key={w.word}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <div className="min-w-0">
                    <p className="text-xl font-extrabold">{w.word}</p>
                    <p className="text-sm text-muted-foreground">{w.ipa} · <em>{w.partOfSpeech}</em></p>
                  </div>
                  <div className="flex shrink-0 gap-1.5"><SpeakButton text={w.word} /><SpeakButton text={w.word} slow /></div>
                </div>
                <p className="mt-2 text-sm">{w.meaning}</p>
                <div className="mt-2 flex items-start gap-2 rounded-xl bg-muted p-3 text-sm">
                  <p className="min-w-0 flex-1 italic">"{w.example}"</p>
                  <SpeakButton text={w.example} label="" className="shrink-0 px-2" />
                </div>
                <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                  <Turjun text={w.word} somali={`${w.somali} — ${w.somaliNote}`} />
                  <button onClick={() => learnWord(w.word)} disabled={learned}
                    className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold", learned ? "bg-success-soft text-success" : "bg-primary text-primary-foreground")}>
                    <Check className="size-3.5" /> {learned ? "Learned" : "Mark learned +5 XP"}
                  </button>
                </div>
              </Card>
            );
          })}
          <h2 className="pt-2 text-lg font-extrabold">Grammar</h2>
          <GrammarCard grammar={q.data.grammar} />
        </>
      )}
    </div>
  );
}

function GrammarCard({ grammar }: { grammar: { title: string; explanation: string; examples: string[]; task: string } }) {
  const { earnXp } = useApp();
  const check = useServerFn(checkSentence);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<SentenceCheck | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    if (!text.trim()) return;
    setBusy(true); setErr(null);
    try {
      const r = await check({ data: { sentence: text.trim(), topic: grammar.title } });
      setRes(r);
      earnXp(r.isCorrect ? 15 : 5);
    } catch (e) { setErr(e instanceof Error ? e.message : "Try again"); } finally { setBusy(false); }
  }

  return (
    <Card>
      <p className="text-xs font-bold uppercase tracking-wider text-primary">Mini-lesson</p>
      <p className="text-lg font-extrabold">{grammar.title}</p>
      <p className="mt-1 text-sm">{grammar.explanation}</p>
      <Turjun text={`${grammar.title}. ${grammar.explanation}`} />
      <ul className="mt-3 space-y-2">
        {grammar.examples.map((ex) => (
          <li key={ex} className="rounded-xl bg-muted p-3 text-sm">
            <div className="flex items-start gap-2"><span className="min-w-0 flex-1">{ex}</span><SpeakButton text={ex} label="" className="shrink-0 px-2" /></div>
            <Turjun text={ex} compact />
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-2xl border-2 border-dashed border-primary/30 p-3">
        <p className="flex items-center gap-1 text-sm font-bold"><Sparkles className="size-4 text-primary" /> Your turn</p>
        <p className="text-sm text-muted-foreground">{grammar.task}</p>
        <Turjun text={grammar.task} compact />
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your sentence in English…" className="mt-2 rounded-xl" />
        <button onClick={submit} disabled={busy || !text.trim()} className="mt-2 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-50">
          {busy && <Loader2 className="size-4 animate-spin" />} Check my sentence
        </button>
        {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
        {res && (
          <div className={cn("mt-3 rounded-xl p-3 text-sm", res.isCorrect ? "bg-success-soft" : "bg-primary-soft")}>
            <p className="font-bold">{res.isCorrect ? "✅ Perfect!" : "✏️ Almost there"}</p>
            {!res.isCorrect && <p className="mt-1">Correct: <strong>{res.corrected}</strong></p>}
            <p className="mt-1">{res.explanation}</p>
            <Turjun text={res.explanation} somali={res.somaliExplanation} compact />
          </div>
        )}
      </div>
    </Card>
  );
}
