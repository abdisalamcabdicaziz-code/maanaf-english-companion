import { useEffect, useState } from "react";
import { Languages, Loader2 } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { toSomali } from "@/lib/translate";
import { cn } from "@/lib/utils";

/** Shows a "Turjun" button; reveals the Somali translation (auto-shown when SO is on). `somali` skips the AI call when known. */
export function Turjun({ text, somali, className, compact }: { text: string; somali?: string; className?: string; compact?: boolean }) {
  const { somaliOn } = useApp();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string | null>(somali ?? null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(false);
  const show = open || somaliOn;

  useEffect(() => { setValue(somali ?? null); }, [text, somali]);
  useEffect(() => {
    if (!show || value !== null || !text.trim()) return;
    let alive = true;
    setLoading(true); setErr(false);
    toSomali(text).then((s) => alive && setValue(s)).catch(() => alive && setErr(true)).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [show, value, text]);

  return (
    <div className={cn("mt-2", className)}>
      {!somaliOn && (
        <button type="button" onClick={() => setOpen((o) => !o)}
          className={cn("inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary-soft font-semibold text-accent-foreground transition hover:bg-primary/15", compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs")}>
          <Languages className="size-3.5" /> {open ? "Qari" : "Turjun"}
        </button>
      )}
      {show && (
        <div className="mt-1.5 rounded-xl border-l-4 border-primary bg-primary-soft/60 px-3 py-2 text-sm text-foreground/80">
          {loading ? <span className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> Turjumaya…</span>
            : err ? <button className="text-destructive underline" onClick={() => { setValue(null); setErr(false); }}>Turjumaadda way fashilantay — isku day mar kale</button>
            : <span lang="so">🇸🇴 {value}</span>}
        </div>
      )}
    </div>
  );
}
