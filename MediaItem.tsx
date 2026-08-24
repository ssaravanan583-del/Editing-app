import type { MediaAsset } from "@/types/media";
import { formatTimecode } from "@/utils/time";

const KIND_ICON: Record<MediaAsset["kind"], string> = { video: "📹", image: "🖼", audio: "🎵" };

export function MediaItem({ media, onDelete }: { media: MediaAsset; onDelete: () => void }) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("application/vt-media-id", media.id);
    e.dataTransfer.effectAllowed = "copy";
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="group flex items-center gap-2.5 bg-elevated hover:bg-raised border border-stroke rounded-md p-2 cursor-grab active:cursor-grabbing transition-colors"
    >
      <div className="w-12 h-8 rounded bg-void flex-shrink-0 overflow-hidden flex items-center justify-center">
        {media.thumbnail ? (
          <img src={media.thumbnail} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-sm">{KIND_ICON[media.kind]}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[12px] truncate">{media.name}</div>
        <div className="text-[10.5px] text-ink-faint font-mono">
          {media.kind === "image" ? "image" : formatTimecode(media.duration)}
        </div>
      </div>
      <button
        onClick={onDelete}
        title="Remove from library"
        className="opacity-0 group-hover:opacity-100 text-ink-faint hover:text-danger text-[13px] px-1 transition-opacity"
      >
        ✕
      </button>
    </div>
  );
}
