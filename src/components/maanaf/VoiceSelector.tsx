import { useState } from "react";
import { AudioLines, Check, ChevronDown, Play, Venus, Mars } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useApp } from "@/lib/app-state";
import { canSpeak, MAANAF_INTRO, playMaanafIntro, speak, stopSpeaking, VOICE_PROFILES, type VoiceId } from "@/lib/speech";
import { Turjun } from "./Turjun";
import { VoiceAvatar } from "./VoiceIdentity";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { getVoiceProfile } from "@/lib/speech";

export function VoiceSelector() {
  const { voice, setVoice } = useApp();
  const [open, setOpen] = useState(false);
  const active = getVoiceProfile(voice);

  function choose(id: VoiceId) {
    setVoice(id);
    if (id === "maanaf") playMaanafIntro();
    else stopSpeaking();
  }

  function preview(id: VoiceId) {
    if (id === "maanaf") playMaanafIntro();
    else {
      speak("Every day brings a new opportunity to learn. What did you learn today?", 1, undefined, id);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={`AI voice: ${active.name}. Choose voice`} className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-2 py-1 text-left shadow-card">
          <VoiceAvatar voice={voice} className="size-8" />
          <span className="min-w-0 flex-1"><span className="block text-[9px] font-bold uppercase tracking-wider text-muted-foreground">AI voice</span><span className="block truncate text-xs font-extrabold">{active.name}{voice === "maanaf" ? " · Custom" : ""}</span></span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-[24px]">
        <DialogHeader>
          <DialogTitle>Choose your AI voice</DialogTitle>
          <DialogDescription>Used for words, your speaking coach, listening exams and story narration.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {VOICE_PROFILES.map((profile) => {
            const selected = voice === profile.id;
            const GenderIcon = profile.gender === "Female" ? Venus : profile.gender === "Male" ? Mars : AudioLines;
            return (
              <div key={profile.id} className={cn("flex items-center gap-3 rounded-2xl border-2 p-3", selected ? "border-primary bg-primary-soft" : "border-border bg-card")}>
                <Button variant="ghost" onClick={() => choose(profile.id)} className="flex h-auto min-w-0 flex-1 items-center gap-3 p-0 text-left" aria-pressed={selected}>
                  <VoiceAvatar voice={profile.id} className="size-11" />
                  <span className="min-w-0 flex-1"><span className="block font-extrabold">{profile.name}</span><span className="flex items-center gap-1 text-xs text-muted-foreground"><GenderIcon className="size-3" />{profile.gender === "Custom" ? "Custom Voice" : profile.gender} · {profile.lang}</span></span>
                  {selected && <Check className="size-5 shrink-0 text-primary" />}
                </Button>
                <Button variant="secondary" onClick={() => preview(profile.id)} disabled={profile.id !== "maanaf" && !canSpeak()} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-3 py-2 text-xs font-bold text-secondary-foreground disabled:opacity-50" aria-label={`Preview ${profile.name}`}>
                  <Play className="size-3.5" /> Test
                </Button>
              </div>
            );
          })}
        </div>
        {voice === "maanaf" && (
          <div className="rounded-2xl border border-primary/20 bg-card p-3">
            <p className="text-xs font-bold text-primary">Welcome transcript</p>
            <p className="mt-1 text-sm leading-relaxed">{MAANAF_INTRO}</p>
          </div>
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">MAANAF opens with your recorded welcome, then reads new replies and lessons in its own separate device voice. Distinct English device voices are used when available; Clara is never substituted for another coach.</p>
        <Turjun text="MAANAF starts with a recorded welcome, then reads new text in its own voice. Clara is never used as another coach’s fallback." compact />
      </DialogContent>
    </Dialog>
  );
}
