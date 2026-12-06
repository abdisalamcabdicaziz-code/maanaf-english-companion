import { Volume2, Snail } from "lucide-react";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export function SpeakButton({ text, slow, label, className }: { text: string; slow?: boolean; label?: string; className?: string }) {
  const Icon = slow ? Snail : Volume2;
  return (
    <button type="button" aria-label={label ?? (slow ? "Play slowly" : "Play")} onClick={() => speak(text, slow ? 0.6 : 1)}
      className={cn("inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1.5 text-xs font-semibold text-secondary-foreground transition hover:bg-primary-soft hover:text-accent-foreground", className)}>
      <Icon className="size-4" />{label !== undefined ? label : slow ? "0.6x" : "1.0x"}
    </button>
  );
}
