import { useState } from "react";
import { useProjectStore } from "@/store/projectStore";
import { NewProjectModal } from "@/components/common/NewProjectModal";
import { TopBar } from "@/components/common/TopBar";
import { Sidebar } from "@/components/common/Sidebar";
import { PreviewPanel } from "@/components/preview/PreviewPanel";
import { Timeline } from "@/components/timeline/Timeline";
import { Inspector } from "@/components/inspector/Inspector";
import { ToastStack } from "@/components/common/ToastStack";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";

export default function App() {
  const project = useProjectStore((s) => s.project);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);

  useKeyboardShortcuts();

  if (!project) {
    return (
      <>
        <NewProjectModal onClose={() => {}} canClose={false} />
        <ToastStack />
      </>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-void">
      <TopBar />
      <div className="flex-1 flex min-h-0">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 flex min-h-0">
            <div className="flex-1 min-w-0">
              <PreviewPanel />
            </div>
            <Inspector />
          </div>
          <div className="h-64 flex-shrink-0">
            <Timeline />
          </div>
        </div>
      </div>

      {showNewProjectModal && <NewProjectModal onClose={() => setShowNewProjectModal(false)} canClose />}
      <ToastStack />
    </div>
  );
}
