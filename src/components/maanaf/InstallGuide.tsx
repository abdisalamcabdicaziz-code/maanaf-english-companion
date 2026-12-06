import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Turjun } from "./Turjun";

const steps = {
  Android: ["Open MAANAF in Chrome.", "Tap the ⋮ menu in the top-right corner.", "Tap \"Install app\" or \"Add to Home screen\".", "Tap \"Install\" — the MAANAF icon appears on your home screen."],
  iPhone: ["Open MAANAF in Safari.", "Tap the Share button (the square with an arrow).", "Scroll down and tap \"Add to Home Screen\".", "Tap \"Add\" — MAANAF now opens like a real app."],
};

export function InstallGuide({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle>Install on Phone Screen</DialogTitle>
          <DialogDescription>Add MAANAF to your home screen and open it like an app.</DialogDescription>
        </DialogHeader>
        {Object.entries(steps).map(([os, list]) => (
          <div key={os} className="rounded-2xl bg-muted p-4">
            <h3 className="mb-2 font-bold">{os === "Android" ? "🤖 Android" : "🍎 iPhone / iPad"}</h3>
            <ol className="list-decimal space-y-1 pl-5 text-sm">{list.map((s) => <li key={s}>{s}</li>)}</ol>
            <Turjun text={list.join(" ")} compact />
          </div>
        ))}
      </DialogContent>
    </Dialog>
  );
}
