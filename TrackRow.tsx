import type { TrackState } from "@/types/timeline";
import { useTimelineStore } from "@/store/timelineStore";
import { useMediaStore } from "@/store/mediaStore";
import { shallow } from "zustand/shallow";
import { ClipBlock } from "./ClipBlock";
import { TRACK_LABEL_WIDTH } from "./TimelineRuler";

const TRACK_KIND_MATCH: Record<TrackState["type"], string[]> = {
  video: ["video", "image"],
  overlay: ["video", "image"],
  text: ["text"],
  audio: ["audio"]
};

export function TrackRow({ track, laneWidth }: { track: TrackState; laneWidth: number }) {
  // `shallow` compares the filtered array element-by-element rather than by
  // reference, so a mutation on a different track (which still produces a
  // brand-new `clips` array) doesn't force every unrelated TrackRow to
  // re-render — only tracks whose own clip set actually changed do.
  const clips = useTimelineStore((s) => s.clips.filter((c) => c.trackId === track.id), shallow);
  const pxPerSecond = useTimelineStore((s) => s.pxPerSecond);
  const addMediaToTrack = useTimelineStore((s) => s.addMediaToTrack);
  const toggleTrackMute = useTimelineStore((s) => s.toggleTrackMute);
  const toggleTrackLock = useTimelineStore((s) => s.toggleTrackLock);
  const getMedia = useMediaStore((s) => s.getMedia);

  const handleDragOver = (e: React.DragEvent) => {
    if (track.locked) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleDrop = (e: React.DragEvent) => {
    if (track.locked) return;
    e.preventDefault();
    const mediaId = e.dataTransfer.getData("application/vt-media-id");
    const media = getMedia(mediaId);
    if (!media) return;
    if (!TRACK_KIND_MATCH[track.type].includes(media.kind)) return; // wrong track for this media kind

    const rect = e.currentTarget.getBoundingClientRect();
    const dropSeconds = Math.max(0, (e.clientX - rect.left) / pxPerSecond);
    addMediaToTrack(media, track.type, dropSeconds);
  };

  return (
    <div className="flex border-b border-stroke-soft">
      <div style={{ width: TRACK_LABEL_WIDTH }} className="flex-shrink-0 border-r border-stroke-soft px-3 py-2 flex items-center justify-between">
        <span className="text-[11.5px] text-ink-muted truncate">{track.name}</span>
        <div className="flex gap-1">
          <button
            onClick={() => toggleTrackMute(track.id)}
            title={track.muted ? "Unmute track" : "Mute track"}
            className={`text-[11px] w-5 h-5 rounded ${track.muted ? "text-danger bg-danger/10" : "text-ink-faint hover:text-ink-muted"}`}
          >
            {track.muted ? "🔇" : "🔊"}
          </button>
          <button
            onClick={() => toggleTrackLock(track.id)}
            title={track.locked ? "Unlock track" : "Lock track"}
            className={`text-[11px] w-5 h-5 rounded ${track.locked ? "text-amber bg-amber/10" : "text-ink-faint hover:text-ink-muted"}`}
          >
            {track.locked ? "🔒" : "🔓"}
          </button>
        </div>
      </div>
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative h-14 ${track.locked ? "bg-void/40" : ""}`}
        style={{ width: laneWidth }}
      >
        {clips.map((clip) => (
          <ClipBlock key={clip.id} clip={clip} pxPerSecond={pxPerSecond} locked={track.locked} />
        ))}
      </div>
    </div>
  );
}
