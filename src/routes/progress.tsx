import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Flame, Star, BookCheck, Smartphone, LogOut } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { currentStreak, todayKey } from "@/lib/progress";
import { AppPage } from "@/components/maanaf/page";
import { Card, PageTitle } from "@/components/maanaf/AppShell";
import { InstallGuide } from "@/components/maanaf/InstallGuide";
import { MasteryCard } from "@/components/maanaf/MasteryCard";
import { ShareApp } from "@/components/maanaf/ShareApp";
import { OnlineNotice } from "@/components/maanaf/OnlineNotice";
import { LevelPills } from "@/components/maanaf/LevelPills";

export const Route = createFileRoute("/progress")({
  head: () => AppPage("Progress", "Your MAANAF level mastery, streak, XP, words mastered and exam history."),
  component: ProgressPage,
});

function ProgressPage() {
  const { progress, displayName, mode, signOut } = useApp();
  const navigate = useNavigate();
  const [install, setInstall] = useState(false);
  const stats = [
    { label: "Day streak", value: currentStreak(progress, todayKey()), icon: Flame },
    { label: "Total XP", value: progress.xp, icon: Star },
    { label: "Words", value: progress.learnedWords.length, icon: BookCheck },
  ];
  return (
    <div className="space-y-4">
      <PageTitle title={`Hi, ${displayName} 👋`} subtitle={mode === "guest" ? "Guest mode — progress saved on this phone." : "Your progress is saved to your account."} />
      <LevelPills />
      <MasteryCard />
      <OnlineNotice liveFeature="Cloud profile sync and new translations" />
      <div className="grid grid-cols-3 gap-2">
        {stats.map(({ label, value, icon: Icon }) => <Card key={label} className="p-3 text-center"><Icon className="mx-auto size-6 text-primary" /><p className="mt-1 text-2xl font-extrabold">{value}</p><p className="text-[11px] font-semibold text-muted-foreground">{label}</p></Card>)}
      </div>
      <button onClick={() => setInstall(true)} className="bg-hero flex w-full items-center gap-3 rounded-[20px] p-4 text-left text-primary-foreground shadow-card">
        <Smartphone className="size-8 shrink-0" /><div><p className="font-extrabold">Install on Phone Screen</p><p className="text-xs opacity-90">Open MAANAF like a real app — no Play Store needed</p></div>
      </button>
      <ShareApp />
      <Card>
        <h2 className="font-extrabold">Exam history</h2>
        {progress.exams.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">No exams yet — try one in the Exam tab.</p> : <ul className="mt-2 divide-y divide-border">{progress.exams.slice(0, 15).map((e, k) => <li key={k} className="flex items-center justify-between py-2 text-sm"><span><span className="mr-2 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-bold text-accent-foreground">{e.level}</span>{new Date(e.date).toLocaleDateString()}</span><span className="font-bold">{e.score}/{e.total} · +{e.xp} XP</span></li>)}</ul>}
      </Card>
      {progress.learnedWords.length > 0 && <Card><h2 className="font-extrabold">Words mastered</h2><div className="mt-2 flex flex-wrap gap-1.5">{progress.learnedWords.map((w) => <span key={w} className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold">{w}</span>)}</div></Card>}
      <button onClick={async () => { await signOut(); void navigate({ to: "/", replace: true }); }} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-bold"><LogOut className="size-4" /> {mode === "guest" ? "Leave guest mode" : "Log out"}</button>
      <InstallGuide open={install} onOpenChange={setInstall} />
    </div>
  );
}
