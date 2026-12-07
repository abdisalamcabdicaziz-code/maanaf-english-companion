import { useState } from "react";
import { AudioLines, Check, Play, Venus, Mars } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useApp } from "@/lib/app-state";
import { canSpeak, speak, VOICE_PROFILES } from "@/lib/speech";
import { Turjun } from "./Turjun";
import { cn } from "@/lib/utils";

export function VoiceSelector() {
  const { voice, setVoice } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button aria-label="Choose AI voice" className="grid size-9 shrink-0 place-items-center rounded-full bg-card text-primary shadow-card">
          <AudioLines className="size-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle>Choose your AI voice</DialogTitle>
          <DialogDescription>Used for words, your speaking coach, listening exams and stories.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {VOICE_PROFILES.map((profile) => {
            const selected = voice === profile.id;
            const GenderIcon = profile.gender === "Female" ? Venus : Mars;
            return (
              <div key={profile.id} className={cn("flex items-center gap-3 rounded-2xl border-2 p-3", selected ? "border-primary bg-primary-soft" : "border-border bg-card")}>
                <button onClick={() => setVoice(profile.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-pressed={selected}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-background text-primary"><GenderIcon className="size-5" /></span>
                  <span className="min-w-0 flex-1"><span className="block font-extrabold">{profile.name}</span><span className="text-xs text-muted-foreground">{profile.gender} · {profile.lang}</span></span>
                  {selected && <Check className="size-5 shrink-0 text-primary" />}
                </button>
                <button onClick={() => speak(`Hello! I'm ${profile.name}. Let's practise English together.`, 1, undefined, profile.id)} disabled={!canSpeak()} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-3 py-2 text-xs font-bold text-secondary-foreground disabled:opacity-50" aria-label={`Preview ${profile.name}`}>
                  <Play className="size-3.5" /> Test
                </button>
              </div>
            );
          })}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">MAANAF matches each preset to the closest voice installed on your device, so the exact sound and accent can vary. Pitch and pacing keep the presets distinct.</p>
        <Turjun text="Choose a female or male voice. The exact sound depends on your device. Your choice is used for lessons, the speaking coach and stories." compact />
      </DialogContent>
    </Dialog>
  );
}
