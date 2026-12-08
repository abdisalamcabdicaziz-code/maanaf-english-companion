import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play } from "lucide-react";
import { stories, type Story } from "@/lib/stories";
import { useApp } from "@/lib/app-state";
import { getVoiceProfile, speakWithOptions, stopSpeaking } from "@/lib/speech";
import { toSomali } from "@/lib/translate";
import { AppPage } from "@/components/maanaf/page";
import { Card, PageTitle } from "@/components/maanaf/AppShell";
import { LevelPills } from "@/components/maanaf/LevelPills";
import { Turjun } from "@/components/maanaf/Turjun";
import { OnlineNotice } from "@/components/maanaf/OnlineNotice";
import { VoiceAvatar } from "@/components/maanaf/VoiceIdentity";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/read")({
  head: () => AppPage("Read & Listen", "Full graded English stories with multi-speaker audio and Somali translation."),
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
      <PageTitle title="Read & Listen" subtitle="Complete stories with narrators, character voices and pauses. Tap any paragraph to hear it." />
      <LevelPills />
      <OnlineNotice liveFeature="New Somali and world-language translations" />
      {[...list, ...others].map((story) => (
        <button key={story.id} onClick={() => setOpen(story)} className="block w-full text-left">
          <Card className={cn("flex items-center gap-4 transition hover:-translate-y-0.5", story.level !== level && "opacity-70")}>
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft text-3xl">{story.emoji}</span>
            <div className="min-w-0">
              <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">{story.level}</span>
              <p className="mt-1 truncate font-extrabold">{story.title}</p>
              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{story.turns[0]?.text}</p>
            </div>
          </Card>
        </button>
      ))}
    </div>
  );
}

function Reader({ story, onBack }: { story: Story; onBack: () => void }) {
  const { earnXp, voice } = useApp();
  const [playing, setPlaying] = useState(false);
  const [idx, setIdx] = useState(-1);
  const [rate, setRate] = useState(1);
  const [lineSo, setLineSo] = useState(false);
  const playingRef = useRef(false);
  const rewarded = useRef(false);
  const pauseTimer = useRef<number | null>(null);

  function clearPause() {
    if (pauseTimer.current !== null) window.clearTimeout(pauseTimer.current);
    pauseTimer.current = null;
  }

  useEffect(() => () => {
    playingRef.current = false;
    clearPause();
    stopSpeaking();
  }, []);

  function playFrom(index: number) {
    clearPause();
    const turn = story.turns[index];
    if (!turn) {
      setPlaying(false);
      playingRef.current = false;
      setIdx(-1);
      if (!rewarded.current) { rewarded.current = true; earnXp(10); }
      return;
    }
    setIdx(index);
    speakWithOptions(turn.text, {
      rate: rate * turn.pace,
      voice: turn.voice ?? voice,
      onEnd: () => {
        if (!playingRef.current) return;
        pauseTimer.current = window.setTimeout(() => {
          if (playingRef.current) playFrom(index + 1);
        }, turn.pauseAfter);
      },
    });
  }

  function toggle() {
    if (playing) {
      playingRef.current = false;
      setPlaying(false);
      clearPause();
      stopSpeaking();
      return;
    }
    playingRef.current = true;
    setPlaying(true);
    playFrom(idx < 0 ? 0 : idx);
  }

  function hearParagraph(index: number) {
    const turn = story.turns[index];
    if (!turn) return;
    playingRef.current = false;
    setPlaying(false);
    clearPause();
    setIdx(index);
    speakWithOptions(turn.text, { rate: rate * turn.pace, voice: turn.voice ?? voice });
  }

  return (
    <div>
      <button onClick={() => { playingRef.current = false; clearPause(); stopSpeaking(); onBack(); }} className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-muted-foreground"><ArrowLeft className="size-4" /> All stories</button>
      <div className="bg-hero rounded-[24px] p-5 text-primary-foreground shadow-card">
        <span className="text-4xl">{story.emoji}</span>
        <p className="mt-2 text-xs font-bold opacity-90">LEVEL {story.level} · {story.turns.length} PARAGRAPHS</p>
        <h1 className="text-2xl font-extrabold">{story.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button onClick={toggle} aria-label={playing ? "Pause story" : "Play story"} className="grid size-12 place-items-center rounded-full bg-primary-foreground text-primary">
            {playing ? <Pause className="size-5" /> : <Play className="size-5 translate-x-0.5" />}
          </button>
          {[0.75, 1].map((r) => (
            <button key={r} onClick={() => setRate(r)} className={cn("rounded-full px-3 py-1.5 text-xs font-bold", rate === r ? "bg-primary-foreground text-primary" : "bg-primary-foreground/20")}>{r === 1 ? "1.0x" : "0.75x"}</button>
          ))}
          <button onClick={() => setLineSo((value) => !value)} className={cn("ml-auto rounded-full px-3 py-1.5 text-xs font-bold", lineSo ? "bg-primary-foreground text-primary" : "bg-primary-foreground/20")}>
            Somali lines: {lineSo ? "On" : "Off"}
          </button>
        </div>
      </div>
      <Card className="mt-4 space-y-3">
        {story.turns.map((turn, index) => {
          const turnVoice = turn.voice ?? voice;
          return (
            <article key={`${story.id}-${index}`} className={cn("rounded-2xl border border-transparent p-3 transition", idx === index && "border-primary/20 bg-primary-soft")}>
              <div className="mb-2 flex items-center gap-2">
                <VoiceAvatar voice={turnVoice} className="size-8 text-xs" />
                <div className="min-w-0 flex-1"><p className="text-xs font-extrabold">{turn.speaker}</p><p className="text-[10px] text-muted-foreground">{turn.role === "narrator" ? "Narrator" : getVoiceProfile(turnVoice).name} · {(turn.pauseAfter / 1000).toFixed(1)}s pause</p></div>
              </div>
              <button onClick={() => hearParagraph(index)} className="text-left text-[15px] leading-7 hover:text-primary" aria-label={`Hear ${turn.speaker}, paragraph ${index + 1}`}>{turn.text}</button>
              {lineSo ? <ForcedTurjun text={turn.text} /> : <Turjun text={turn.text} compact />}
            </article>
          );
        })}
      </Card>
    </div>
  );
}

// Line-by-line mode: the same cached Somali translation, always open.
function ForcedTurjun({ text }: { text: string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    toSomali(text).then((translated) => alive && setValue(translated)).catch(() => alive && setValue("—"));
    return () => { alive = false; };
  }, [text]);
  return <p lang="so" className="mt-2 border-l-4 border-primary pl-2 text-sm text-muted-foreground">🇸🇴 {value ?? "…"}</p>;
}
