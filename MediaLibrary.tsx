import { useMediaStore } from "@/store/mediaStore";
import { useMediaImport } from "@/hooks/useMediaImport";
import { MediaItem } from "./MediaItem";

export function MediaLibrary() {
  const items = useMediaStore((s) => s.items);
  const removeMedia = useMediaStore((s) => s.removeMedia);
  const { importMedia, importing, error } = useMediaImport();

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-3 gap-2 mb-4">
        <button className="btn-outline flex-col py-3 gap-1" onClick={() => importMedia("video")} disabled={importing}>
          <span className="text-base">📹</span>
          <span className="text-[10.5px]">Video</span>
        </button>
        <button className="btn-outline flex-col py-3 gap-1" onClick={() => importMedia("image")} disabled={importing}>
          <span className="text-base">🖼</span>
          <span className="text-[10.5px]">Image</span>
        </button>
        <button className="btn-outline flex-col py-3 gap-1" onClick={() => importMedia("audio")} disabled={importing}>
          <span className="text-base">🎵</span>
          <span className="text-[10.5px]">Audio</span>
        </button>
      </div>

      {importing && <div className="text-[11.5px] text-signal mb-2">Reading media…</div>}
      {error && <div className="text-[11.5px] text-danger mb-2">{error}</div>}

      <div className="label-eyebrow mb-2">Media Library ({items.length})</div>

      {items.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-center px-4">
          <p className="text-ink-faint text-[12px] leading-relaxed">
            Nothing imported yet. Bring in a video, image or audio file to get started.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
          {items.map((item) => (
            <MediaItem key={item.id} media={item} onDelete={() => removeMedia(item.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
