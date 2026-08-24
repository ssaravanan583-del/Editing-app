import { useTimelineStore } from "@/store/timelineStore";
import { useMediaStore } from "@/store/mediaStore";
import { PanelSection } from "@/components/common/PanelSection";
import { formatTimecode } from "@/utils/time";

export function Inspector() {
  const selectedClipId = useTimelineStore((s) => s.selectedClipId);
  const clip = useTimelineStore((s) => s.clips.find((c) => c.id === selectedClipId));
  const updateClip = useTimelineStore((s) => s.updateClip);
  const media = useMediaStore((s) => (clip?.mediaId ? s.getMedia(clip.mediaId) : undefined));

  if (!clip) {
    return (
      <div className="w-72 flex-shrink-0 bg-panel border-l border-stroke p-4 flex flex-col items-center justify-center text-center gap-2">
        <span className="text-2xl opacity-40">🎛</span>
        <p className="text-ink-faint text-[12px]">Select a clip on the timeline to edit its properties.</p>
      </div>
    );
  }

  const t = clip.transform;
  const set = (patch: Partial<typeof t>) => updateClip(clip.id, { transform: { ...t, ...patch } });

  return (
    <div className="w-72 flex-shrink-0 bg-panel border-l border-stroke p-4 overflow-y-auto">
      <div className="mb-4">
        <div className="label-eyebrow mb-1">Selected clip</div>
        <div className="text-[13px] truncate">{media?.name ?? clip.text?.content ?? "Clip"}</div>
        <div className="text-[11px] text-ink-faint font-mono mt-0.5">
          {formatTimecode(clip.start)} → {formatTimecode(clip.start + clip.duration)}
        </div>
      </div>

      <PanelSection title="Transform">
        <SliderRow label="Position X" value={t.x} min={-100} max={100} onChange={(x) => set({ x })} />
        <SliderRow label="Position Y" value={t.y} min={-100} max={100} onChange={(y) => set({ y })} />
        <SliderRow label="Scale" value={t.scale} min={0.1} max={3} step={0.01} format={(v) => `${Math.round(v * 100)}%`} onChange={(scale) => set({ scale })} />
        <SliderRow label="Rotation" value={t.rotation} min={-180} max={180} format={(v) => `${Math.round(v)}°`} onChange={(rotation) => set({ rotation })} />
        <SliderRow label="Opacity" value={t.opacity} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} onChange={(opacity) => set({ opacity })} />
      </PanelSection>

      <PanelSection title="Crop (%)">
        <SliderRow label="Top" value={t.crop.top} min={0} max={45} onChange={(v) => set({ crop: { ...t.crop, top: v } })} />
        <SliderRow label="Right" value={t.crop.right} min={0} max={45} onChange={(v) => set({ crop: { ...t.crop, right: v } })} />
        <SliderRow label="Bottom" value={t.crop.bottom} min={0} max={45} onChange={(v) => set({ crop: { ...t.crop, bottom: v } })} />
        <SliderRow label="Left" value={t.crop.left} min={0} max={45} onChange={(v) => set({ crop: { ...t.crop, left: v } })} />
      </PanelSection>

      {clip.kind !== "text" && (
        <PanelSection title="Playback">
          <SliderRow
            label="Speed"
            value={clip.speed}
            min={0.25}
            max={4}
            step={0.05}
            format={(v) => `${v.toFixed(2)}×`}
            onChange={(speed) => updateClip(clip.id, { speed })}
          />
          <button
            className={`btn-outline w-full mb-3 ${clip.reversed ? "border-signal text-signal" : ""}`}
            onClick={() => updateClip(clip.id, { reversed: !clip.reversed })}
          >
            {clip.reversed ? "Reversed ✓" : "Reverse Clip"}
          </button>
        </PanelSection>
      )}

      {(clip.kind === "video" || clip.kind === "audio") && (
        <PanelSection title="Audio">
          <SliderRow label="Volume" value={clip.volume} min={0} max={1} step={0.01} format={(v) => `${Math.round(v * 100)}%`} onChange={(volume) => updateClip(clip.id, { volume })} />
          <button
            className={`btn-outline w-full ${clip.muted ? "border-danger text-danger" : ""}`}
            onClick={() => updateClip(clip.id, { muted: !clip.muted })}
          >
            {clip.muted ? "Muted ✓" : "Mute Clip"}
          </button>
        </PanelSection>
      )}
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  format,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11.5px] text-ink-muted">{label}</span>
        <span className="text-[11px] font-mono text-ink-faint">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-signal h-1"
      />
    </div>
  );
}
