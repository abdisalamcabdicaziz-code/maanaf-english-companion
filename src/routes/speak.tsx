import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, Send, Volume2, RotateCcw } from "lucide-react";
import { tutorChat } from "@/lib/ai.functions";
import { useApp } from "@/lib/app-state";
import { createRecognizer, playMaanafIntro, speak, stopSpeaking } from "@/lib/speech";
import { Button } from "@/components/ui/button";
import { AppPage } from "@/components/maanaf/page";
import { PageTitle } from "@/components/maanaf/AppShell";
import { Turjun } from "@/components/maanaf/Turjun";
import { ActiveVoiceCard } from "@/components/maanaf/VoiceIdentity";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/speak")({
  head: () => AppPage("Speak", "Practise speaking English with an AI conversation coach."),
  component: Speak,
});

const TOPICS = [
  { id: "Daily Routine", emoji: "☀️", opener: "Good morning! Let's talk about your day. What time do you usually wake up?" },
  { id: "Job Interview", emoji: "💼", opener: "Welcome to the interview! Could you start by telling me a little about yourself?" },
  { id: "Travel", emoji: "✈️", opener: "I love travelling! Where is a place you would really like to visit, and why?" },
  { id: "Ordering Food", emoji: "🍽️", opener: "Hello and welcome to our restaurant! What would you like to order today?" },
  { id: "Free Talk", emoji: "💬", opener: "Hi! I'm your English coach. What would you like to talk about today?" },
];

type Msg = { role: "user" | "assistant"; content: string; corrected?: string; note?: string; ok?: boolean };

function Speak() {
  const { level, earnXp, voice } = useApp();
  const send = useServerFn(tutorChat);
  const [topic, setTopic] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const conversation = useRef(0);
  const recRef = useRef<ReturnType<typeof createRecognizer>>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMicSupported(createRecognizer() !== null); }, []);
  useEffect(() => () => { conversation.current += 1; recRef.current?.stop(); stopSpeaking(); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  function start(t: (typeof TOPICS)[number]) {
    conversation.current += 1;
    setError(null);
    setTopic(t.id);
    setMsgs([{ role: "assistant", content: t.opener }]);
    const conv = conversation.current;
    // MAANAF greets with the recording, then continues the conversation aloud.
    if (voice === "maanaf") playMaanafIntro(() => { if (conv === conversation.current) speak(t.opener, 1, undefined, "maanaf"); });
    else speak(t.opener, 1, undefined, voice);
  }

  async function submit(text: string) {
    const content = text.trim();
    if (!content || busy || !topic) return;
    const next: Msg[] = [...msgs, { role: "user", content }];
    const currentConversation = conversation.current;
    setError(null);
    setMsgs(next); setInput(""); setBusy(true);
    try {
      const r = await send({ data: { topic, level, messages: next.slice(-20).map((m) => ({ role: m.role, content: m.content })) } });
      if (currentConversation !== conversation.current) return;
      setMsgs((m) => {
        const copy = [...m];
        const last = copy[copy.length - 1];
        if (last) copy[copy.length - 1] = { ...last, ok: !r.hasMistake, ...(r.hasMistake ? { corrected: r.corrected, note: r.note } : {}) };
        return [...copy, { role: "assistant", content: r.reply }];
      });
      speak(r.reply);
      earnXp(r.hasMistake ? 3 : 5);
    } catch (e) {
      if (currentConversation !== conversation.current) return;
      setError(e instanceof Error ? e.message : "The coach could not reply. Please try again.");
      setMsgs(next.slice(0, -1));
      setInput(content);
    } finally { if (currentConversation === conversation.current) setBusy(false); }
  }

  function toggleMic() {
    if (listening) { recRef.current?.stop(); return; }
    const rec = createRecognizer();
    if (!rec) return;
    recRef.current = rec;
    let finalText = "";
    rec.onresult = (e) => {
      finalText = Array.from(e.results).map((r) => r[0]?.transcript ?? "").join(" ");
      setInput(finalText);
    };
    rec.onend = () => { setListening(false); if (finalText.trim()) void submit(finalText); };
    rec.onerror = () => { finalText = ""; setListening(false); setError("Microphone access failed. Allow microphone access or type your message instead."); };
    setListening(true);
    try { rec.start(); } catch { setListening(false); setError("The microphone could not start. Please type your message instead."); }
  }

  if (!topic) {
    return (
      <div>
        <PageTitle title="Speak with your coach" subtitle="Pick a topic and talk — by voice or by typing." />
        <div className="mb-4"><ActiveVoiceCard /></div>
        <div className="grid grid-cols-2 gap-3">
          {TOPICS.map((t) => (
            <button key={t.id} onClick={() => start(t)} className={cn("rounded-[20px] bg-card p-4 text-left shadow-card transition hover:-translate-y-0.5", t.id === "Free Talk" && "col-span-2 bg-hero text-primary-foreground")}>
              <span className="text-3xl">{t.emoji}</span>
              <p className="mt-2 font-extrabold">{t.id}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="min-w-0 truncate text-xl font-extrabold">{TOPICS.find((t) => t.id === topic)?.emoji} {topic}</h1>
        <Button variant="outline" onClick={() => { conversation.current += 1; recRef.current?.stop(); stopSpeaking(); setTopic(null); setMsgs([]); setBusy(false); setListening(false); setInput(""); setError(null); }} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-3 py-1.5 text-xs font-bold shadow-card"><RotateCcw className="size-3.5" /> New topic</Button>
      </div>
      <div className="mb-3"><ActiveVoiceCard compact /></div>
      <div className="space-y-3 pb-24">
        {msgs.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[85%] rounded-[20px] px-4 py-3 text-sm", m.role === "user" ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-card shadow-card")}>
              <p>{m.content}</p>
              {m.role === "assistant" && (
                <div className="mt-1 flex flex-wrap items-start gap-2">
                  <button onClick={() => speak(m.content)} aria-label="Play reply" className="mt-2 inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold"><Volume2 className="size-3.5" /> Listen</button>
                  <Turjun text={m.content} className="min-w-0 flex-1" />
                </div>
              )}
              {m.role === "user" && m.ok === true && <span className="mt-1 inline-block rounded-full bg-primary-foreground/20 px-2 py-0.5 text-[11px] font-bold">✓ Great grammar</span>}
              {m.role === "user" && m.corrected && (
                <div className="mt-2 rounded-xl bg-card p-2 text-foreground">
                  <span className="rounded-full bg-gold/30 px-2 py-0.5 text-[11px] font-bold">✏️ Correction</span>
                  <p className="mt-1 font-semibold">{m.corrected}</p>
                  {m.note && <p className="text-xs text-muted-foreground">{m.note}</p>}
                  <Turjun text={m.note || m.corrected} compact />
                </div>
              )}
            </div>
          </div>
        ))}
        {busy && <div className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm text-muted-foreground shadow-card"><Loader2 className="size-4 animate-spin text-primary" /> Coach is thinking…</div>}
        {error && <div role="alert" className="border-l-4 border-destructive bg-card p-3 text-sm"><p>{error}</p><Turjun text={error} compact /></div>}
        <div ref={endRef} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); void submit(input); }} className="fixed inset-x-0 bottom-[68px] z-20 mx-auto flex max-w-lg gap-2 bg-background/95 px-4 py-2 backdrop-blur-md">
        {micSupported && (
          <button type="button" onClick={toggleMic} aria-label={listening ? "Stop recording" : "Speak"}
            className={cn("grid size-12 shrink-0 place-items-center rounded-full text-primary-foreground", listening ? "animate-pulse bg-destructive" : "bg-primary")}>
            {listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </button>
        )}
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={listening ? "Listening…" : "Type or tap the mic…"}
          className="h-12 min-w-0 flex-1 rounded-full border border-border bg-card px-4 text-sm outline-hidden focus:border-primary" />
        <button disabled={busy || !input.trim()} aria-label="Send" className="grid size-12 shrink-0 place-items-center rounded-full bg-foreground text-background disabled:opacity-40"><Send className="size-5" /></button>
      </form>
    </div>
  );
}
