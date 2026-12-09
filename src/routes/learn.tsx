import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { CalendarDays, Check, CheckCircle2, Loader2, MessageCircle, RefreshCw, Sparkles } from "lucide-react";
import { getDailyLesson, checkSentence, type QuickCheck, type SentenceCheck } from "@/lib/ai.functions";
import { useApp, type Level } from "@/lib/app-state";
import { todayKey } from "@/lib/progress";
import { AppPage } from "@/components/maanaf/page";
import { Card, PageTitle } from "@/components/maanaf/AppShell";
import { LevelPills } from "@/components/maanaf/LevelPills";
import { SpeakButton } from "@/components/maanaf/SpeakButton";
import { Turjun } from "@/components/maanaf/Turjun";
import { MasteryCard } from "@/components/maanaf/MasteryCard";
import { OnlineNotice } from "@/components/maanaf/OnlineNotice";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn")({
  head: () => AppPage("Learn", "Daily English vocabulary, grammar, speaking prompts and mastery checks from A1 to C2."),
  component: Learn,
});

type Lesson = Awaited<ReturnType<typeof getDailyLesson>>;
const lessonKey = (level: Level, date: string) => `maanaf-lesson-${level}-${date}`;
const indexKey = (level: Level) => `maanaf-pack-index-${level}`;

function rememberPack(level: Level, date: string): string[] {
  let dates: string[] = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(indexKey(level)) ?? "[]") as unknown;
    if (Array.isArray(parsed)) dates = parsed.filter((d): d is string => typeof d === "string");
    if (!dates.includes(date)) dates = [date, ...dates].sort().reverse().slice(0, 60);
    localStorage.setItem(indexKey(level), JSON.stringify(dates));
  } catch { dates = [date]; }
  return dates;
}

function cachedLesson(level: Level, date: string): Lesson | null {
  try {
    const hit = localStorage.getItem(lessonKey(level, date));
    if (!hit) return null;
    const parsed = JSON.parse(hit) as Lesson;
    return Array.isArray(parsed.words) && parsed.grammar ? parsed : null;
  } catch { return null; }
}

function Learn() {
  const { level, progress, learnWord, completePack } = useApp();
  const fetchLesson = useServerFn(getDailyLesson);
  const today = todayKey();
  const [selectedDate, setSelectedDate] = useState(today);
  const [packDates, setPackDates] = useState<string[]>([today]);
  const [grammarDone, setGrammarDone] = useState(false);
  const [checkDone, setCheckDone] = useState(false);

  useEffect(() => {
    setSelectedDate(today);
    setGrammarDone(false);
    setCheckDone(false);
    try {
      const parsed = JSON.parse(localStorage.getItem(indexKey(level)) ?? "[]") as unknown;
      const dates = Array.isArray(parsed) ? parsed.filter((d): d is string => typeof d === "string") : [];
      setPackDates([...new Set([today, ...dates])].sort().reverse());
    } catch { setPackDates([today]); }
  }, [level, today]);

  const q = useQuery({
    queryKey: ["lesson", level, selectedDate],
    staleTime: Infinity,
    retry: false,
    queryFn: async () => {
      const cached = cachedLesson(level, selectedDate);
      if (cached) return cached;
      const result = await fetchLesson({ data: { level, date: selectedDate } });
      localStorage.setItem(lessonKey(level, selectedDate), JSON.stringify(result));
      rememberPack(level, selectedDate);
      return result;
    },
  });

  useEffect(() => {
    if (q.data) setPackDates(rememberPack(level, selectedDate).includes(today) ? rememberPack(level, selectedDate) : [today, ...rememberPack(level, selectedDate)]);
  }, [q.data, level, selectedDate, today]);

  const completed = progress.completedPacks[level]?.includes(selectedDate) ?? false;
  const allWordsLearned = q.data?.words.every((w) => progress.learnedWords.includes(w.word)) ?? false;
  const requirementsMet = allWordsLearned && grammarDone && (!q.data?.quickCheck || checkDone);

  return (
    <div className="space-y-4">
      <PageTitle title={selectedDate === today ? "Today's Lesson Pack" : `Lesson Pack · ${selectedDate.slice(5).split("-").reverse().join("/")}`} subtitle="5 words, grammar, a speaking prompt and a quick check — one fresh pack each day." />
      <LevelPills />
      <MasteryCard />
      <OnlineNotice liveFeature="New AI packs, sentence checks and translations" />
      <div className="flex items-center gap-2 overflow-x-auto pb-1" aria-label="Earlier lesson packs">
        <CalendarDays className="size-4 shrink-0 text-primary" />
        {packDates.map((date) => (
          <button key={date} onClick={() => { setSelectedDate(date); setGrammarDone(false); setCheckDone(false); }} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold", selectedDate === date ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground")}>
            {date === today ? "Today" : date.slice(5).split("-").reverse().join("/")}
          </button>
        ))}
      </div>
      {q.isPending && <Card className="flex items-center gap-3 text-muted-foreground"><Loader2 className="size-5 animate-spin text-primary" /> Preparing your {level} pack…</Card>}
      {q.isError && <Card><p className="text-sm">{q.error.message}</p><p className="mt-1 text-xs text-muted-foreground">If you're offline, choose a pack you opened before or reconnect for a fresh one.</p><button onClick={() => q.refetch()} className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-primary"><RefreshCw className="size-4" /> Try again</button></Card>}
      {q.data && (
        <>
          <h2 className="pt-1 text-lg font-extrabold">1 · Vocabulary</h2>
          {q.data.words.map((w) => {
            const learned = progress.learnedWords.includes(w.word);
            return (
              <Card key={w.word}>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                  <div className="min-w-0"><p className="text-xl font-extrabold">{w.word}</p><p className="text-sm text-muted-foreground">{w.ipa} · <em>{w.partOfSpeech}</em></p></div>
                  <div className="flex shrink-0 gap-1.5"><SpeakButton text={w.word} /><SpeakButton text={w.word} slow /></div>
                </div>
                <p className="mt-2 text-sm">{w.meaning}</p>
                <div className="mt-2 flex items-start gap-2 rounded-xl bg-muted p-3 text-sm"><p className="min-w-0 flex-1 italic">"{w.example}"</p><SpeakButton text={w.example} label="" className="shrink-0 px-2" /></div>
                <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                  <Turjun text={w.word} somali={`${w.somali} — ${w.somaliNote}`} />
                  <button onClick={() => learnWord(w.word)} disabled={learned} className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold", learned ? "bg-success-soft text-success" : "bg-primary text-primary-foreground")}><Check className="size-3.5" /> {learned ? "Learned" : "Mark learned +5 XP"}</button>
                </div>
              </Card>
            );
          })}
          <h2 className="pt-2 text-lg font-extrabold">2 · Grammar</h2>
          <GrammarCard key={`${level}-${selectedDate}`} grammar={q.data.grammar} onChecked={() => setGrammarDone(true)} />
          {q.data.practice && (
            <>
              <h2 className="pt-2 text-lg font-extrabold">3 · Story & speaking prompt</h2>
              <Card>
                <p className="text-lg font-extrabold">{q.data.practice.title}</p>
                <p className="mt-1 text-sm">{q.data.practice.prompt}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2"><SpeakButton text={q.data.practice.prompt} label="Hear prompt" /><Link to="/speak" className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"><MessageCircle className="size-4" /> Open speaking coach</Link></div>
                <Turjun text={`${q.data.practice.title}. ${q.data.practice.prompt}`} />
              </Card>
            </>
          )}
          {q.data.quickCheck && (
            <>
              <h2 className="pt-2 text-lg font-extrabold">4 · Quick check</h2>
              <QuickCheckCard key={`${level}-${selectedDate}-check`} check={q.data.quickCheck} onChecked={() => setCheckDone(true)} />
            </>
          )}
          <Card className={cn(completed && "border border-success/30 bg-success-soft")}>
            <div className="flex items-start gap-3"><CheckCircle2 className={cn("mt-0.5 size-6 shrink-0", completed ? "text-success" : "text-primary")} /><div><p className="font-extrabold">{completed ? "Daily pack complete" : "Finish your daily pack"}</p><p className="mt-0.5 text-xs text-muted-foreground">{completed ? "It stays here whenever you want to review." : "Mark all 5 words learned, check your grammar sentence and finish the quick check."}</p></div></div>
            {!completed && <button onClick={() => completePack(level, selectedDate)} disabled={!requirementsMet} className="mt-3 h-11 w-full rounded-full bg-primary text-sm font-bold text-primary-foreground disabled:opacity-40">Complete pack +20 XP</button>}
            <Turjun text={completed ? "You completed this daily pack. You can come back and review it at any time." : "To complete this pack, learn all five words, check your grammar sentence and answer the quick check."} compact />
          </Card>
        </>
      )}
    </div>
  );
}

function GrammarCard({ grammar, onChecked }: { grammar: { title: string; explanation: string; examples: string[]; task: string }; onChecked: () => void }) {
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
      setRes(r); onChecked(); earnXp(r.isCorrect ? 15 : 5);
    } catch (e) { setErr(e instanceof Error ? e.message : "Try again"); } finally { setBusy(false); }
  }

  return (
    <Card>
      <p className="text-xs font-bold uppercase tracking-wider text-primary">Mini-lesson</p><p className="text-lg font-extrabold">{grammar.title}</p><p className="mt-1 text-sm">{grammar.explanation}</p><Turjun text={`${grammar.title}. ${grammar.explanation}`} />
      <ul className="mt-3 space-y-2">{grammar.examples.map((ex) => <li key={ex} className="rounded-xl bg-muted p-3 text-sm"><div className="flex items-start gap-2"><span className="min-w-0 flex-1">{ex}</span><SpeakButton text={ex} label="" className="shrink-0 px-2" /></div><Turjun text={ex} compact /></li>)}</ul>
      <div className="mt-4 rounded-2xl border-2 border-dashed border-primary/30 p-3">
        <p className="flex items-center gap-1 text-sm font-bold"><Sparkles className="size-4 text-primary" /> Your turn</p><p className="text-sm text-muted-foreground">{grammar.task}</p><Turjun text={grammar.task} compact />
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your sentence in English…" className="mt-2 rounded-xl" />
        <button onClick={submit} disabled={busy || !text.trim()} className="mt-2 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-50">{busy && <Loader2 className="size-4 animate-spin" />} Check my sentence</button>
        {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
        {res && <div className={cn("mt-3 rounded-xl p-3 text-sm", res.isCorrect ? "bg-success-soft" : "bg-primary-soft")}><p className="font-bold">{res.isCorrect ? "✅ Perfect!" : "✏️ Almost there"}</p>{!res.isCorrect && <p className="mt-1">Correct: <strong>{res.corrected}</strong></p>}<p className="mt-1">{res.explanation}</p><Turjun text={res.explanation} somali={res.somaliExplanation} compact /></div>}
      </div>
    </Card>
  );
}

function QuickCheckCard({ check, onChecked }: { check: QuickCheck; onChecked: () => void }) {
  const [answer, setAnswer] = useState("");
  const [shown, setShown] = useState(false);
  const correct = answer.trim().toLowerCase().replace(/[.!?]/g, "") === check.answer.trim().toLowerCase().replace(/[.!?]/g, "");
  return (
    <Card>
      <p className="font-bold">{check.question}</p><Turjun text={check.question} compact />
      <input value={answer} onChange={(e) => { setAnswer(e.target.value); setShown(false); }} placeholder="Type a short answer…" className="mt-3 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-hidden focus:border-primary" />
      <button onClick={() => { setShown(true); onChecked(); }} disabled={!answer.trim()} className="mt-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-40">Check answer</button>
      {shown && <div className={cn("mt-3 rounded-xl p-3 text-sm", correct ? "bg-success-soft" : "bg-primary-soft")}><p className="font-bold">{correct ? "Correct!" : "Keep practising"}</p><p className="mt-1">Answer: <strong>{check.answer}</strong></p><Turjun text={check.answer} compact /></div>}
    </Card>
  );
}
