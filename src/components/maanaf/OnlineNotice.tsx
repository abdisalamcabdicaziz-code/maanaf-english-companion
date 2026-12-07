import { useEffect, useState } from "react";
import { CloudOff, Wifi } from "lucide-react";

export function OnlineNotice({ liveFeature = "Live AI lessons, translations and cloud sync" }: { liveFeature?: string }) {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  return (
    <div className={`flex items-start gap-2 rounded-2xl px-3 py-2 text-xs ${online ? "bg-muted text-muted-foreground" : "bg-gold/20 text-foreground"}`} role="status">
      {online ? <Wifi className="mt-0.5 size-3.5 shrink-0" /> : <CloudOff className="mt-0.5 size-3.5 shrink-0" />}
      <span>{online ? `${liveFeature} need internet. Cached lessons and stories can be reviewed offline.` : `You're offline. ${liveFeature} need internet; your cached screens, lessons and stories still work.`}</span>
    </div>
  );
}
