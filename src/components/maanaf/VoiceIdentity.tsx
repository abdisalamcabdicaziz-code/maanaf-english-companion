import { AudioLines, Play } from "lucide-react";
import maanafAvatar from "@/assets/maanaf-portrait.jpg.asset.json";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { getVoiceProfile, MAANAF_INTRO, playMaanafIntro, type VoiceId } from "@/lib/speech";
import { Card } from "./AppShell";
import { Turjun } from "./Turjun";
import { cn } from "@/lib/utils";

export function VoiceAvatar({ voice, className }: { voice: VoiceId; className?: string }) {
  const profile = getVoiceProfile(voice);
  if (voice === "maanaf") {
    return <img src={maanafAvatar.url} alt="MAANAF custom voice portrait" className={cn("size-10 shrink-0 rounded-full border-2 border-primary/20 object-cover", className)} />;
  }
  return (
    <span aria-label={`${profile.name} avatar`} className={cn("voice-portrait size-10 shrink-0 overflow-hidden rounded-full", `voice-portrait-${voice}`, className)}>
      <svg viewBox="0 0 48 48" role="img" aria-label={`${profile.name} portrait`} className="size-full!">
        <circle cx="24" cy="24" r="24" className="fill-voice-backdrop" />
        <path d="M8 48v-5c0-9 7-13 16-13s16 4 16 13v5" className="fill-voice-shirt" />
        <path d={profile.gender === "Female" ? "M12 31V19c0-17 24-17 24 0v12Z" : "M13 22V17C13 3 36 6 36 18v6Z"} className="fill-voice-hair" />
        <rect x="20" y="28" width="8" height="8" rx="3" className="fill-voice-skin" />
        <ellipse cx="24" cy="22" rx="10" ry="12" className="fill-voice-skin" />
        <path d={voice === "maya" ? "M13 21C12 6 35 6 35 17c-9 0-10-7-10-7s-3 10-12 11" : "M13 18C12 5 35 6 35 18l-5-5-14 2Z"} className="fill-voice-hair" />
        <g className="fill-voice-hair"><circle cx="20" cy="23" r="1" /><circle cx="28" cy="23" r="1" /></g>
        <path d="M21 28q3 3 6 0" fill="none" className="stroke-voice-hair" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function ActiveVoiceCard({ compact = false }: { compact?: boolean }) {
  const { voice } = useApp();
  const profile = getVoiceProfile(voice);
  const custom = voice === "maanaf";
  return (
    <Card className={cn("border border-primary/15 bg-primary-soft/45", compact && "p-3")}>
      <div className="flex items-center gap-3">
        <VoiceAvatar voice={voice} className={compact ? "size-10" : "size-14"} />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-primary">Your speaking coach</p>
          <p className="truncate font-extrabold">{profile.name} {custom && <span className="text-xs font-semibold text-muted-foreground">· Custom Voice</span>}</p>
        </div>
        {custom && (
          <Button type="button" onClick={() => playMaanafIntro()} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-bold text-primary-foreground">
            <Play className="size-3.5" /> Welcome
          </Button>
        )}
        {!custom && <AudioLines className="size-5 shrink-0 text-primary" />}
      </div>
      {custom && !compact && (
        <div className="mt-3 rounded-2xl bg-card p-3">
          <p className="text-xs font-bold text-primary">MAANAF welcome transcript</p>
          <p className="mt-1 text-sm leading-relaxed">{MAANAF_INTRO}</p>
          <Turjun text={MAANAF_INTRO} compact />
        </div>
      )}
    </Card>
  );
}
