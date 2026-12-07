import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Turjun } from "./Turjun";

const LIVE_APP_URL = "https://maanab-english-companion.lovable.app";

export function ShareApp() {
  async function share() {
    const data = { title: "MAANAF — Personal English Tutor", text: "Learn English with MAANAF — free daily lessons, speaking practice and Somali help.", url: LIVE_APP_URL };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(LIVE_APP_URL);
      toast.success("MAANAF link copied — send it to your friends!");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(LIVE_APP_URL);
        toast.success("MAANAF link copied — send it to your friends!");
      } catch {
        toast.error(`Copy this link: ${LIVE_APP_URL}`);
      }
    }
  }
  return (
    <div className="rounded-[20px] border border-primary/20 bg-card p-4 shadow-card">
      <button onClick={share} className="flex w-full items-center gap-3 text-left">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Share2 className="size-5" /></span>
        <span><span className="block font-extrabold">Share App</span><span className="text-xs text-muted-foreground">Friends open the link in Chrome and install free — no Play Store needed.</span></span>
      </button>
      <Turjun text="Share MAANAF with friends. They open the link in Chrome and tap Install or Add to Home Screen. No Play Store is needed." compact />
    </div>
  );
}
