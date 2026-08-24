import { useRef } from "react";
import { useTimelineStore } from "@/store/timelineStore";
import { formatTimecode } from "@/utils/time";

const TRACK_LABEL_WIDTH = 128;

export function TimelineRuler({ totalDuration }: { totalDuration: number }) {
  const pxPerSecond = useTimelineStore((s) => s.pxPerSecond);
  const setPlayhead = useTimelineStore((s) => s.setPlayhead);
  const setPlaying = useTimelineStore((s) => s.setPlaying);
  const scrubbing = useRef(false);

  // Choose a tick interval that keeps labels legible at the current zoom
  const interval = pxPerSecond > 120 ? 1 : pxPerSecond > 50 ? 2 : pxPerSecond > 20 ? 5 : 10;
  const visibleSeconds = Math.max(totalDuration + 10, 30);
  const tickCount = Math.ceil(visibleSeconds / interval);
  const width = visibleSeconds * pxPerSecond;

  const seekFromClientX = (rect: DOMRect, clientX: number) => {
    const seconds = (clientX - rect.left) / pxPerSecond;
    setPlayhead(Math.max(0, seconds));
  };

  // Click-to-seek and drag-to-scrub share the same handler: pointer down
  // seeks immediately and starts a drag; pointer move continues scrubbing
  // while the button is held, even if the cursor leaves the ruler bounds.
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    scrubbing.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
    setPlaying(false);
    seekFromClientX(rect, e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbing.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    seekFromClientX(rect, e.clientX);
  };

  const handlePointerUp = () => {
    scrubbing.current = false;
  };

  return (
    <div className="flex border-b border-stroke-soft bg-panel">
      <div style={{ width: TRACK_LABEL_WIDTH }} className="flex-shrink-0 border-r border-stroke-soft" />
      <div
        className="relative h-7 cursor-pointer"
        style={{ width }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {Array.from({ length: tickCount }).map((_, i) => {
          const seconds = i * interval;
          return (
            <div key={i} className="absolute top-0 h-full flex flex-col justify-end" style={{ left: seconds * pxPerSecond }}>
              <div className="w-px h-2.5 bg-stroke" />
              <span className="absolute bottom-2.5 left-1 text-[9.5px] font-mono text-ink-faint whitespace-nowrap">
                {formatTimecode(seconds)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { TRACK_LABEL_WIDTH };
