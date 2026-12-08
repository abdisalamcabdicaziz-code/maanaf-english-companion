import { Link, Navigate, useRouterState } from "@tanstack/react-router";
import { BookOpen, MessageCircle, Headphones, ClipboardCheck, TrendingUp, Flame } from "lucide-react";
import type { ReactNode } from "react";
import { useApp } from "@/lib/app-state";
import { currentStreak, todayKey } from "@/lib/progress";
import { LogoMark } from "./Logo";
import { Switch } from "@/components/ui/switch";
import { VoiceSelector } from "./VoiceSelector";
import { LanguagePicker } from "./LanguagePicker";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/learn", label: "Learn", icon: BookOpen },
  { to: "/speak", label: "Speak", icon: MessageCircle },
  { to: "/read", label: "Read", icon: Headphones },
  { to: "/exam", label: "Exam", icon: ClipboardCheck },
  { to: "/progress", label: "Progress", icon: TrendingUp },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { somaliOn, setSomaliOn, progress, mode } = useApp();
  if (path === "/") return <>{children}</>;
  if (mode === "none") return <Navigate to="/" replace />;
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex items-center gap-2 px-4 pb-1.5 pt-2.5">
          <LogoMark className="size-8" />
          <span className="min-w-0 truncate text-lg font-extrabold tracking-tight">MAANAF</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-sm font-bold shadow-card">
            <Flame className="size-4 text-primary" />{currentStreak(progress, todayKey())}
          </span>
          <label className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-bold shadow-card">
            SO: {somaliOn ? "On" : "Off"}
            <Switch checked={somaliOn} onCheckedChange={setSomaliOn} aria-label="Somali translations" />
          </label>
        </div>
        <div className="flex items-center gap-2 px-4 pb-2">
          <VoiceSelector />
          <LanguagePicker />
        </div>
      </header>
      <main className="flex-1 px-4 pb-28 pt-4">{children}</main>
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {tabs.map(({ to, label, icon: Icon }) => {
            const active = path.startsWith(to);
            return (
              <Link key={to} to={to} className={cn("flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold", active ? "text-primary" : "text-muted-foreground")}>
                <span className={cn("rounded-full px-3 py-1 transition", active && "bg-primary-soft")}><Icon className="size-5" /></span>
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-[20px] bg-card p-4 shadow-card", className)}>{children}</div>;
}
