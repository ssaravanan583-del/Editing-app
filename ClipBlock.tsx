import { memo, useRef } from "react";
import type { TimelineClip } from "@/types/timeline";
import { useTimelineStore } from "@/store/timelineStore";
import { useMediaStore } from "@/store/mediaStore";

const KIND_STYLE: Record<string, string> = {
  video: "from-signal/25 to-signal/10 border-signal/40",
  image: "from-signal/25 to-signal/10 border-signal/40",
  audio: "from-violet/25 to-violet/10 border-violet/40",
  text: "from-amber/25 to-amber/10 border-amber/40"
};

function ClipBlockImpl({ clip, pxPerSecond, locked }: { clip: TimelineClip; pxPerSecond: number; locked: boolean }) {
  const selectedClipId = useTimelineStore((s) => s.selectedClipId);
  const selectClip = useTimelineStore((s) => s.selectClip);
  const moveClipLive = useTimelineStore((s) => s.moveClipLive);
  const trimClipLeftLive = useTimelineStore((s) => s.trimClipLeftLive);
  const trimClipRightLive = useTimelineStore((s) => s.trimClipRightLive);
  const beginGesture = useTimelineStore((s) => s.beginGesture);
  const media = useMediaStore((s) => (clip.mediaId ? s.getMedia(clip.mediaId) : undefined));

  const dragState = useRef<{
    mode: "move" | "trim-left" | "trim-right";
    startX: number;
    originStart: number;
    originIn: number;
    originOut: number;
    /** Whether this gesture has moved enough to have started (and pushed a single history snapshot for). */
    started: boolean;
  } | null>(null);

  const isSelected = selectedClipId === clip.id;
  const label = clip.kind === "text" ? clip.text?.content || "Text" : media?.name ?? "Clip";

  const startDrag = (mode: "move" | "trim-left" | "trim-right") => (e: React.PointerEvent) => {
    if (locked) return;
    e.stopPropagation();
    e.preventDefault();
    (e.target as Element).setPointerCapture(e.pointerId);
    dragState.current = { mode, startX: e.clientX, originStart: clip.start, originIn: clip.sourceIn, originOut: clip.sourceOut, started: false };
    selectClip(clip.id);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragState.current;
    if (!drag) return;
    const deltaSeconds = (e.clientX - drag.startX) / pxPerSecond;
    if (deltaSeconds === 0) return;

    // A whole drag gesture collapses into a single undo step: push history
    // once, on the first actual movement, then apply every further move in
    // this gesture live (no history spam per pointermove event).
    if (!drag.started) {
      beginGesture();
      drag.started = true;
    }

    if (drag.mode === "move") {
      moveClipLive(clip.id, drag.originStart + deltaSeconds);
    } else if (drag.mode === "trim-left") {
      trimClipLeftLive(clip.id, drag.originIn + deltaSeconds);
    } else if (drag.mode === "trim-right") {
      trimClipRightLive(clip.id, drag.originOut + deltaSeconds);
    }
  };

  const endDrag = () => {
    dragState.current = null;
  };

  const style = KIND_STYLE[clip.kind] ?? KIND_STYLE.video;

  return (
    <div
      onPointerDown={startDrag("move")}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      className={`absolute top-1.5 bottom-1.5 rounded-md border bg-gradient-to-b ${style} ${
        isSelected ? "ring-1 ring-signal shadow-glow" : ""
      } ${locked ? "cursor-not-allowed opacity-70" : "cursor-grab active:cursor-grabbing"} flex items-center px-2 overflow-hidden group`}
      style={{ left: clip.start * pxPerSecond, width: Math.max(6, clip.duration * pxPerSecond) }}
    >
      {!locked && (
        <div
          onPointerDown={startDrag("trim-left")}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          className="absolute left-0 top-0 bottom-0 w-1.5 cursor-ew-resize group-hover:bg-signal/40"
        />
      )}
      <span className="text-[10.5px] text-ink truncate select-none pointer-events-none">{label}</span>
      {!locked && (
        <div
          onPointerDown={startDrag("trim-right")}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          className="absolute right-0 top-0 bottom-0 w-1.5 cursor-ew-resize group-hover:bg-signal/40"
        />
      )}
    </div>
  );
}

/**
 * Timeline can hold many clips; memoize so dragging/trimming one clip (which
 * updates the shared `clips` array reference) doesn't force every sibling
 * ClipBlock to re-render — each only re-renders when its own props change.
 */
export const ClipBlock = memo(ClipBlockImpl);
