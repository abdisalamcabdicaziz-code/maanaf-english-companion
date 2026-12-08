import { AudioLines, Play } from "lucide-react";
import maanafAvatar from "@/assets/maanaf-avatar.jpg.asset.json";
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
    <span aria-label={`${profile.name} avatar`} className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-accent-foreground", className)}>
      {profile.name.slice(0, 1)}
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
          <button type="button" onClick={() => playMaanafIntro()} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-bold text-primary-foreground">
            <Play className="size-3.5" /> Welcome
          </button>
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
