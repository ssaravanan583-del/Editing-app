import { useState } from "react";
import { Logo } from "./Logo";
import { useProjectStore } from "@/store/projectStore";
import { useTimelineStore } from "@/store/timelineStore";
import { useProjectFile } from "@/hooks/useProjectFile";

export function TopBar() {
  const project = useProjectStore((s) => s.project);
  const isDirty = useProjectStore((s) => s.isDirty);
  const renameProject = useProjectStore((s) => s.renameProject);
  const { saveProject, openProject, busy } = useProjectFile();

  const undo = useTimelineStore((s) => s.undo);
  const redo = useTimelineStore((s) => s.redo);
  // Subscribing to clips/tracks length changes forces re-render so the
  // undo/redo buttons reflect availability after each mutation.
  useTimelineStore((s) => s.clips.length);
  useTimelineStore((s) => s.tracks);
  const canUndo = useTimelineStore.getState().canUndo();
  const canRedo = useTimelineStore.getState().canRedo();

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(project?.name ?? "");

  const commitName = () => {
    setEditingName(false);
    if (nameDraft.trim()) renameProject(nameDraft.trim());
  };

  return (
    <header className="h-14 flex items-center justify-between px-4 border-b border-stroke bg-panel flex-shrink-0">
      <div className="flex items-center gap-3">
        <Logo />
        <span className="font-display font-semibold text-[15px] tracking-tight">VT Video Studio</span>
        <span className="w-px h-5 bg-stroke mx-1" />
        {editingName ? (
          <input
            autoFocus
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => e.key === "Enter" && commitName()}
            className="bg-elevated border border-signal rounded px-2 py-1 text-[13px] outline-none w-48"
          />
        ) : (
          <button
            className="text-[13px] text-ink-muted hover:text-ink px-1"
            onClick={() => {
              setNameDraft(project?.name ?? "");
              setEditingName(true);
            }}
          >
            {project?.name ?? "Untitled Project"}
            {isDirty && <span className="text-signal ml-1">●</span>}
          </button>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button className="btn-ghost" onClick={() => openProject()} disabled={busy}>
          Open
        </button>
        <button className="btn-ghost" onClick={() => saveProject(false)} disabled={busy}>
          Save
        </button>
        <span className="w-px h-5 bg-stroke mx-1.5" />
        <button className="btn-ghost" onClick={undo} disabled={!canUndo} title="Undo">
          ↶ Undo
        </button>
        <button className="btn-ghost" onClick={redo} disabled={!canRedo} title="Redo">
          ↷ Redo
        </button>
        <span className="w-px h-5 bg-stroke mx-1.5" />
        <button className="btn-primary" disabled title="Export is coming in the next milestone">
          Export
        </button>
      </div>
    </header>
  );
}
