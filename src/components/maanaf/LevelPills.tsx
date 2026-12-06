import { LEVELS, useApp } from "@/lib/app-state";
import { cn } from "@/lib/utils";

export function LevelPills() {
  const { level, setLevel } = useApp();
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Level">
      {LEVELS.map((l) => (
        <button key={l} role="tab" aria-selected={l === level} onClick={() => setLevel(l)}
          className={cn("shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition", l === level ? "bg-primary text-primary-foreground shadow-card" : "bg-card text-muted-foreground border border-border")}>
          {l}
        </button>
      ))}
    </div>
  );
}
