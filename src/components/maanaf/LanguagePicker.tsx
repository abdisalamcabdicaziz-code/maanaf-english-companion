import { useMemo, useState } from "react";
import { Check, Globe2, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useApp } from "@/lib/app-state";
import { getLanguage, searchLanguages } from "@/lib/languages";

export function LanguagePicker() {
  const { translationLanguage, setTranslationLanguage } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = getLanguage(translationLanguage);
  const results = useMemo(() => searchLanguages(query), [query]);

  function choose(code: string | null) {
    setTranslationLanguage(code);
    setOpen(false);
    setQuery("");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-bold shadow-card" aria-label="Choose world translation language">
          <Globe2 className="size-4 text-primary" />
          <span className="max-w-20 truncate">{selected?.nativeName ?? "Language"}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden rounded-[24px]">
        <DialogHeader>
          <DialogTitle>World translations</DialogTitle>
          <DialogDescription>Add a translation language alongside Somali Turjun. Results are cached on this device.</DialogDescription>
        </DialogHeader>
        <label className="flex h-12 shrink-0 items-center gap-2 rounded-2xl border border-border bg-card px-3 focus-within:border-primary">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search 70 world languages…" aria-label="Search languages" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
        </label>
        <div className="min-h-0 space-y-1 overflow-y-auto pr-1">
          {translationLanguage && (
            <button onClick={() => choose(null)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-semibold hover:bg-muted">
              <Globe2 className="size-5 text-muted-foreground" /><span className="flex-1">Turn off extra translation</span>
            </button>
          )}
          {results.map((language) => {
            const active = translationLanguage === language.code;
            return (
              <button key={language.code} onClick={() => choose(language.code)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left hover:bg-muted" aria-pressed={active}>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{language.nativeName}</span><span className="block text-xs text-muted-foreground">{language.name}</span></span>
                {active && <Check className="size-5 shrink-0 text-primary" />}
              </button>
            );
          })}
          {results.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted-foreground">No language matches “{query}”.</p>}
        </div>
        <p className="shrink-0 text-xs leading-relaxed text-muted-foreground">New translations need internet. Previously translated text opens from the local cache.</p>
      </DialogContent>
    </Dialog>
  );
}
