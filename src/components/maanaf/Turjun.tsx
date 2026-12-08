import { useEffect, useState } from "react";
import { Globe2, Languages, Loader2 } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { getLanguage } from "@/lib/languages";
import { toSomali, toWorldLanguage } from "@/lib/translate";
import { cn } from "@/lib/utils";

/** Somali Turjun plus an optional cached world-language translation. `somali` skips the Somali AI call when known. */
export function Turjun({ text, somali, className, compact }: { text: string; somali?: string; className?: string; compact?: boolean }) {
  const { somaliOn, translationLanguage } = useApp();
  const language = getLanguage(translationLanguage);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string | null>(somali ?? null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(false);
  const [worldOpen, setWorldOpen] = useState(false);
  const [worldValue, setWorldValue] = useState<string | null>(null);
  const [worldLoading, setWorldLoading] = useState(false);
  const [worldErr, setWorldErr] = useState(false);
  const show = open || somaliOn;

  useEffect(() => { setValue(somali ?? null); }, [text, somali]);
  useEffect(() => {
    if (!show || value !== null || !text.trim()) return;
    let alive = true;
    setLoading(true); setErr(false);
    toSomali(text).then((s) => alive && setValue(s)).catch(() => alive && setErr(true)).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [show, value, text]);

  useEffect(() => { setWorldValue(null); setWorldErr(false); }, [text, translationLanguage]);
  useEffect(() => {
    if (!worldOpen || !language || worldValue !== null || !text.trim()) return;
    let alive = true;
    setWorldLoading(true); setWorldErr(false);
    toWorldLanguage(text, language).then((s) => alive && setWorldValue(s)).catch(() => alive && setWorldErr(true)).finally(() => alive && setWorldLoading(false));
    return () => { alive = false; };
  }, [worldOpen, language, worldValue, text]);

  return (
    <div className={cn("mt-2", className)}>
      <div className="flex flex-wrap gap-1.5">
        {!somaliOn && (
          <button type="button" onClick={() => setOpen((o) => !o)}
            className={cn("inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary-soft font-semibold text-accent-foreground transition hover:bg-primary/15", compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs")}>
            <Languages className="size-3.5" /> {open ? "Qari" : "Turjun"}
          </button>
        )}
        {language && (
          <button type="button" onClick={() => setWorldOpen((current) => !current)} aria-label={`Translate to ${language.name}`} aria-expanded={worldOpen}
            className={cn("inline-flex items-center gap-1 rounded-full border border-border bg-card font-semibold text-muted-foreground transition hover:bg-muted", compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs")}>
            <Globe2 className="size-3.5 text-primary" /> {language.code.toUpperCase()}
          </button>
        )}
      </div>
      {show && (
        <div className="mt-1.5 rounded-xl border-l-4 border-primary bg-primary-soft/60 px-3 py-2 text-sm text-foreground/80">
          {loading ? <span className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> Turjumaya…</span>
            : err ? <button className="text-destructive underline" onClick={() => { setValue(null); setErr(false); }}>Turjumaadda way fashilantay — isku day mar kale</button>
            : <span lang="so">🇸🇴 {value}</span>}
        </div>
      )}
      {worldOpen && language && (
        <div className="mt-1.5 rounded-xl border-l-4 border-border bg-muted px-3 py-2 text-sm text-foreground/80">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{language.name}</span>
          {worldLoading ? <span className="inline-flex items-center gap-2 text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> Translating…</span>
            : worldErr ? <button className="text-destructive underline" onClick={() => { setWorldValue(null); setWorldErr(false); }}>Translation failed — try again</button>
            : <span lang={language.code}>{worldValue}</span>}
        </div>
      )}
    </div>
  );
}
