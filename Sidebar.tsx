import { useState } from "react";
import { MediaLibrary } from "@/components/media/MediaLibrary";

type Tab = "media" | "audio" | "text" | "effects" | "transitions" | "filters";

const TABS: { id: Tab; label: string; icon: string; ready: boolean }[] = [
  { id: "media", label: "Media", icon: "🗂", ready: true },
  { id: "audio", label: "Audio", icon: "🎵", ready: false },
  { id: "text", label: "Text", icon: "🔤", ready: false },
  { id: "effects", label: "Effects", icon: "✨", ready: false },
  { id: "transitions", label: "Transitions", icon: "⇄", ready: false },
  { id: "filters", label: "Filters", icon: "🎚", ready: false }
];

export function Sidebar() {
  const [tab, setTab] = useState<Tab>("media");
  const activeMeta = TABS.find((t) => t.id === tab)!;

  return (
    <div className="flex h-full">
      <div className="w-14 flex flex-col items-center gap-1 py-3 border-r border-stroke bg-panel">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            title={t.ready ? t.label : `${t.label} — coming soon`}
            className={`w-11 h-11 rounded-md flex flex-col items-center justify-center gap-0.5 text-[9.5px] transition-colors ${
              tab === t.id ? "bg-elevated text-signal" : "text-ink-faint hover:text-ink-muted hover:bg-elevated/60"
            }`}
          >
            <span className="text-[15px]">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>
      <div className="w-72 p-4 bg-panel overflow-hidden flex flex-col">
        {activeMeta.ready ? (
          <MediaLibrary />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 px-4">
            <span className="text-2xl opacity-50">{activeMeta.icon}</span>
            <p className="text-ink-faint text-[12px] leading-relaxed">
              {activeMeta.label} tools are coming in a later milestone.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
