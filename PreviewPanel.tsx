import { useEffect, useRef, useState } from "react";
import { useProjectStore } from "@/store/projectStore";
import { PreviewCanvas } from "./PreviewCanvas";
import { PreviewControls } from "./PreviewControls";

export function PreviewPanel() {
  const project = useProjectStore((s) => s.project);
  const containerRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [renderSize, setRenderSize] = useState({ width: 640, height: 360 });

  const resolution = project?.settings.resolution ?? { width: 1920, height: 1080 };
  const aspectRatio = resolution.width / resolution.height;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width: availW, height: availH } = entry.contentRect;
      const fitScale = Math.min(availW / resolution.width, availH / resolution.height, 1);
      setRenderSize({
        width: Math.max(1, Math.round(resolution.width * fitScale)),
        height: Math.max(1, Math.round(resolution.height * fitScale))
      });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [resolution.width, resolution.height, aspectRatio]);

  const handleFullscreen = () => {
    screenRef.current?.requestFullscreen?.();
  };

  return (
    <div className="flex flex-col h-full p-4 min-h-0">
      <div className="label-eyebrow mb-2">Preview</div>
      <div ref={containerRef} className="flex-1 min-h-0 flex items-center justify-center">
        <div ref={screenRef} className="bg-black rounded-md flex items-center justify-center overflow-hidden">
          <PreviewCanvas width={renderSize.width} height={renderSize.height} />
        </div>
      </div>
      <PreviewControls onFullscreen={handleFullscreen} />
    </div>
  );
}
