import { Check } from "lucide-react";
import { LEVELS, useApp } from "@/lib/app-state";
import { cn } from "@/lib/utils";

export function LevelPills() {
  const { level, setLevel, progress } = useApp();
  return (
    <div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Level">
        {LEVELS.map((l) => (
          <button key={l} role="tab" aria-selected={l === level} onClick={() => setLevel(l)} title={`Review ${l}`} className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-4 py-1.5 text-sm font-bold transition", l === level ? "bg-primary text-primary-foreground shadow-card" : "border border-border bg-card text-muted-foreground")}>
            {progress.passedLevels.includes(l) && <Check className="size-3.5" aria-label="Exam passed" />}{l}
          </button>
        ))}
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">Review any level freely. MAANAF moves you up automatically when your current level is mastered.</p>
    </div>
  );
}
