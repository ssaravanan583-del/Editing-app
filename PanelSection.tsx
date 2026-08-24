import type { ReactNode } from "react";

export function PanelSection({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2">
        <span className="label-eyebrow">{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}
