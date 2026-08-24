import { useTimelineStore } from "@/store/timelineStore";
import { formatTimecode } from "@/utils/time";

export function PreviewControls({ onFullscreen }: { onFullscreen: () => void }) {
  const playhead = useTimelineStore((s) => s.playhead);
  const isPlaying = useTimelineStore((s) => s.isPlaying);
  const setPlaying = useTimelineStore((s) => s.setPlaying);
  const setPlayhead = useTimelineStore((s) => s.setPlayhead);
  const totalDuration = useTimelineStore((s) => s.totalDuration());

  const handleStop = () => {
    setPlaying(false);
    setPlayhead(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlaying(false);
    setPlayhead(parseFloat(e.target.value));
  };

  return (
    <div className="flex items-center gap-3 px-1 pt-2">
      <button className="btn-ghost" onClick={() => setPlaying(!isPlaying)} disabled={totalDuration === 0}>
        {isPlaying ? "⏸" : "▶"}
      </button>
      <button className="btn-ghost" onClick={handleStop} disabled={totalDuration === 0}>
        ⏹
      </button>

      <span className="font-mono text-[11.5px] text-ink-muted tabular-nums">
        {formatTimecode(playhead)} <span className="text-ink-faint">/ {formatTimecode(totalDuration)}</span>
      </span>

      <input
        type="range"
        min={0}
        max={Math.max(totalDuration, 0.01)}
        step={0.01}
        value={Math.min(playhead, totalDuration)}
        onChange={handleSeek}
        className="flex-1 accent-signal h-1"
      />

      <button className="btn-ghost" onClick={onFullscreen} title="Fullscreen preview">
        ⛶
      </button>
    </div>
  );
}
