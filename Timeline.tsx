import { useCallback, useRef } from "react";
import { useTimelineStore } from "@/store/timelineStore";
import { TrackRow } from "./TrackRow";
import { TimelineRuler, TRACK_LABEL_WIDTH } from "./TimelineRuler";
import { formatTimecode } from "@/utils/time";

export function Timeline() {
  const tracks = useTimelineStore((s) => [...s.tracks].sort((a, b) => a.order - b.order));
  const pxPerSecond = useTimelineStore((s) => s.pxPerSecond);
  const playhead = useTimelineStore((s) => s.playhead);
  const totalDuration = useTimelineStore((s) => s.totalDuration());
  const selectedClipId = useTimelineStore((s) => s.selectedClipId);

  const splitClipAtPlayhead = useTimelineStore((s) => s.splitClipAtPlayhead);
  const deleteClip = useTimelineStore((s) => s.deleteClip);
  const duplicateClip = useTimelineStore((s) => s.duplicateClip);
  const zoomIn = useTimelineStore((s) => s.zoomIn);
  const zoomOut = useTimelineStore((s) => s.zoomOut);
  const setPlayhead = useTimelineStore((s) => s.setPlayhead);
  const setPlaying = useTimelineStore((s) => s.setPlaying);

  const scrollRef = useRef<HTMLDivElement>(null);
  const laneWidth = Math.max(totalDuration + 10, 30) * pxPerSecond;

  // Dragging the playhead marker itself: track position with page-level
  // listeners so the drag keeps working even once the cursor leaves the
  // narrow marker hitbox.
  const handlePlayheadPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      const track = scrollRef.current;
      if (!track) return;
      setPlaying(false);

      const onMove = (ev: PointerEvent) => {
        const rect = track.getBoundingClientRect();
        const seconds = (ev.clientX - rect.left + track.scrollLeft - TRACK_LABEL_WIDTH) / pxPerSecond;
        setPlayhead(Math.max(0, seconds));
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [pxPerSecond, setPlayhead, setPlaying]
  );

  return (
    <div className="flex flex-col h-full bg-void border-t border-stroke">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-stroke-soft flex-shrink-0">
        <span className="label-eyebrow mr-2">Timeline</span>
        <button className="btn-ghost" disabled={!selectedClipId} onClick={() => selectedClipId && splitClipAtPlayhead(selectedClipId)}>
          ✂ Split
        </button>
        <button className="btn-ghost" disabled={!selectedClipId} onClick={() => selectedClipId && duplicateClip(selectedClipId)}>
          ⧉ Duplicate
        </button>
        <button className="btn-ghost" disabled={!selectedClipId} onClick={() => selectedClipId && deleteClip(selectedClipId)}>
          🗑 Delete
        </button>
        <span className="w-px h-4 bg-stroke mx-1.5" />
        <button className="btn-ghost" onClick={zoomOut}>
          −
        </button>
        <span className="text-[11px] text-ink-faint font-mono w-10 text-center">{Math.round(pxPerSecond)}px/s</span>
        <button className="btn-ghost" onClick={zoomIn}>
          +
        </button>
        <span className="ml-auto text-[11px] text-ink-faint font-mono">{formatTimecode(playhead)}</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-auto relative">
        <TimelineRuler totalDuration={totalDuration} />
        <div className="relative">
          {tracks.map((track) => (
            <TrackRow key={track.id} track={track} laneWidth={laneWidth} />
          ))}

          {/* Playhead line — spans the full track height, offset by the track-label column */}
          <div
            className="absolute top-0 bottom-0 w-px bg-signal pointer-events-none z-10"
            style={{ left: TRACK_LABEL_WIDTH + playhead * pxPerSecond }}
          >
            <div
              onPointerDown={handlePlayheadPointerDown}
              className="w-2.5 h-2.5 -ml-[5px] -mt-1 rotate-45 bg-signal shadow-glow cursor-ew-resize pointer-events-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
