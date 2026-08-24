import { useState } from "react";
import type { AspectPreset } from "@/types/project";
import { ASPECT_PRESETS } from "@/types/project";
import { useProjectStore } from "@/store/projectStore";

const ASPECT_OPTIONS: { value: AspectPreset; label: string; hint: string }[] = [
  { value: "16:9", label: "16:9", hint: "Landscape · 1920×1080" },
  { value: "9:16", label: "9:16", hint: "Vertical · 1080×1920" },
  { value: "1:1", label: "1:1", hint: "Square · 1080×1080" },
  { value: "custom", label: "Custom", hint: "Set your own" }
];

export function NewProjectModal({ onClose, canClose }: { onClose: () => void; canClose: boolean }) {
  const createProject = useProjectStore((s) => s.createProject);
  const [name, setName] = useState("Untitled Project");
  const [aspect, setAspect] = useState<AspectPreset>("16:9");
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);
  const [fps, setFps] = useState<24 | 30 | 60>(30);

  const handleAspectChange = (value: AspectPreset) => {
    setAspect(value);
    if (value !== "custom") {
      setWidth(ASPECT_PRESETS[value].width);
      setHeight(ASPECT_PRESETS[value].height);
    }
  };

  const handleCreate = () => {
    createProject({ name, aspect, width, height, fps });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-void/70 flex items-center justify-center z-50">
      <div className="panel w-[420px] p-6">
        <h2 className="font-display text-lg font-semibold mb-1">New Project</h2>
        <p className="text-ink-muted text-[12.5px] mb-5">Set up your canvas — you can change this later in project settings.</p>

        <label className="label-eyebrow block mb-1.5">Project name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-elevated border border-stroke rounded-md px-3 py-2 text-sm mb-5 outline-none focus:border-signal"
          placeholder="Untitled Project"
        />

        <label className="label-eyebrow block mb-1.5">Canvas</label>
        <div className="grid grid-cols-4 gap-2 mb-5">
          {ASPECT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleAspectChange(opt.value)}
              className={`rounded-md border px-2 py-2.5 text-left transition-colors ${
                aspect === opt.value ? "border-signal bg-elevated" : "border-stroke hover:bg-elevated"
              }`}
            >
              <div className="text-[12.5px] font-semibold">{opt.label}</div>
              <div className="text-[10px] text-ink-faint mt-0.5 leading-tight">{opt.hint}</div>
            </button>
          ))}
        </div>

        {aspect === "custom" && (
          <div className="flex gap-3 mb-5">
            <div className="flex-1">
              <label className="label-eyebrow block mb-1.5">Width</label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value) || 0)}
                className="w-full bg-elevated border border-stroke rounded-md px-3 py-2 text-sm outline-none focus:border-signal"
              />
            </div>
            <div className="flex-1">
              <label className="label-eyebrow block mb-1.5">Height</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value) || 0)}
                className="w-full bg-elevated border border-stroke rounded-md px-3 py-2 text-sm outline-none focus:border-signal"
              />
            </div>
          </div>
        )}

        <label className="label-eyebrow block mb-1.5">Frame rate</label>
        <div className="flex gap-2 mb-6">
          {([24, 30, 60] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFps(f)}
              className={`px-3 py-1.5 rounded-md border text-[12.5px] font-medium ${
                fps === f ? "border-signal bg-elevated text-signal" : "border-stroke text-ink-muted hover:bg-elevated"
              }`}
            >
              {f} fps
            </button>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          {canClose && (
            <button className="btn-outline" onClick={onClose}>
              Cancel
            </button>
          )}
          <button className="btn-primary" onClick={handleCreate}>
            Create Project
          </button>
        </div>
      </div>
    </div>
  );
}
