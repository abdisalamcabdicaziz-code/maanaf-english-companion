import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play } from "lucide-react";
import { stories, type Story } from "@/lib/stories";
import { useApp } from "@/lib/app-state";
import { speak, stopSpeaking } from "@/lib/speech";
import { toSomali } from "@/lib/translate";
import { AppPage } from "@/components/maanaf/page";
import { Card, PageTitle } from "@/components/maanaf/AppShell";
import { LevelPills } from "@/components/maanaf/LevelPills";
import { Turjun } from "@/components/maanaf/Turjun";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/read")({
  head: () => AppPage("Read & Listen", "Graded English short stories with read-along audio and Somali translation."),
  component: Read,
});

function Read() {
  const { level } = useApp();
  const [open, setOpen] = useState<Story | null>(null);
  if (open) return <Reader story={open} onBack={() => setOpen(null)} />;
  const list = stories.filter((s) => s.level === level);
  const others = stories.filter((s) => s.level !== level);
  return (
    <div className="space-y-4">
      <PageTitle title="Read & Listen" subtitle="Short stories with audio. Tap any sentence to hear it." />
      <LevelPills />
      {[...list, ...others].map((s) => (
        <button key={s.id} onClick={() => setOpen(s)} className="block w-full text-left">
          <Card className={cn("flex items-center gap-4 transition hover:-translate-y-0.5", s.level !== level && "opacity-70")}>
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft text-3xl">{s.emoji}</span>
            <div className="min-w-0">
              <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">{s.level}</span>
              <p className="mt-1 truncate font-extrabold">{s.title}</p>
              <p className="truncate text-xs text-muted-foreground">{s.sentences[0]}</p>
            </div>
          </Card>
        </button>
      ))}
    </div>
  );
}

function Reader({ story, onBack }: { story: Story; onBack: () => void }) {
  const { earnXp } = useApp();
  const [playing, setPlaying] = useState(false);
  const [idx, setIdx] = useState(-1);
  const [rate, setRate] = useState(1);
  const [lineSo, setLineSo] = useState(false);
  const playingRef = useRef(false);
  const rewarded = useRef(false);

  useEffect(() => () => { playingRef.current = false; stopSpeaking(); }, []);

  function playFrom(i: number) {
    if (i >= story.sentences.length) {
      setPlaying(false); playingRef.current = false; setIdx(-1);
      if (!rewarded.current) { rewarded.current = true; earnXp(10); }
      return;
    }
    setIdx(i);
    speak(story.sentences[i] ?? "", rate * 0.95, () => { if (playingRef.current) playFrom(i + 1); });
  }

  function toggle() {
    if (playing) { playingRef.current = false; setPlaying(false); stopSpeaking(); return; }
    playingRef.current = true; setPlaying(true); playFrom(idx < 0 ? 0 : idx);
  }

  return (
    <div>
      <button onClick={onBack} className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-muted-foreground"><ArrowLeft className="size-4" /> All stories</button>
      <div className="bg-hero rounded-[24px] p-5 text-primary-foreground shadow-card">
        <span className="text-4xl">{story.emoji}</span>
        <p className="mt-2 text-xs font-bold opacity-90">LEVEL {story.level}</p>
        <h1 className="text-2xl font-extrabold">{story.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="grid size-12 place-items-center rounded-full bg-primary-foreground text-primary">
            {playing ? <Pause className="size-5" /> : <Play className="size-5 translate-x-0.5" />}
          </button>
          {[0.75, 1].map((r) => (
            <button key={r} onClick={() => setRate(r)} className={cn("rounded-full px-3 py-1.5 text-xs font-bold", rate === r ? "bg-primary-foreground text-primary" : "bg-primary-foreground/20")}>{r === 1 ? "1.0x" : "0.75x"}</button>
          ))}
          <button onClick={() => setLineSo((v) => !v)} className={cn("ml-auto rounded-full px-3 py-1.5 text-xs font-bold", lineSo ? "bg-primary-foreground text-primary" : "bg-primary-foreground/20")}>
            Somali lines: {lineSo ? "On" : "Off"}
          </button>
        </div>
      </div>
      <Card className="mt-4 space-y-1">
        {story.sentences.map((s, i) => (
          <div key={s} className={cn("rounded-xl p-2 transition", idx === i && "bg-primary-soft")}>
            <button onClick={() => speak(s, rate)} className="text-left text-[15px] leading-relaxed hover:text-primary">{s}</button>
            {lineSo ? <LineSo text={s} /> : <Turjun text={s} compact />}
          </div>
        ))}
      </Card>
    </div>
  );
}

function LineSo({ text }: { text: string }) {
  return <ForcedTurjun text={text} />;
}

// Line-by-line mode: same Turjun UI but always open.
function ForcedTurjun({ text }: { text: string }) {
  const [v, setV] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    toSomali(text).then((s) => alive && setV(s)).catch(() => alive && setV("—"));
    return () => { alive = false; };
  }, [text]);
  return <p lang="so" className="mt-1 border-l-4 border-primary pl-2 text-sm text-muted-foreground">🇸🇴 {v ?? "…"}</p>;
}
