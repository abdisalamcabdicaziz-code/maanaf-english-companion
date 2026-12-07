import { LockKeyhole, CheckCircle2 } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { levelMastery, nextLevel, PACKS_PER_LEVEL } from "@/lib/progress";
import { Card } from "./AppShell";
import { Turjun } from "./Turjun";

export function MasteryCard() {
  const { level, progress } = useApp();
  const mastery = levelMastery(progress, level);
  const following = nextLevel(level);
  return (
    <Card className="bg-primary-soft/60">
      <div className="flex items-center justify-between gap-3">
        <div><p className="text-sm font-extrabold">{level} Mastery: {mastery.percent}%</p><p className="mt-0.5 text-xs text-muted-foreground">{mastery.packs}/{PACKS_PER_LEVEL} daily packs · Best exam {Math.round(mastery.bestRate * 100)}%</p></div>
        {mastery.canAdvance ? <CheckCircle2 className="size-7 shrink-0 text-success" /> : <LockKeyhole className="size-6 shrink-0 text-primary" />}
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${mastery.percent}%` }} /></div>
      <p className="mt-2 text-xs font-semibold">{following ? mastery.canAdvance ? `Ready for ${following}! Finish a passing exam to move up.` : `Complete ${PACKS_PER_LEVEL} ${level} packs and score at least 80% on the exam to advance to ${following}.` : "C2 is the highest level. Keep reviewing to maintain your mastery."}</p>
      <Turjun text={following ? `Complete seven ${level} daily packs and score at least eighty percent on the exam to advance to ${following}. You can review earlier packs and levels at any time.` : "Keep reviewing your C2 lessons to maintain your mastery."} compact />
    </Card>
  );
}
