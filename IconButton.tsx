import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  active?: boolean;
  showLabel?: boolean;
}

/** A single reusable icon button used across the top bar, timeline toolbar and sidebar. */
export function IconButton({ icon, label, active, showLabel, className = "", ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`btn-ghost flex-col gap-1 ${active ? "text-signal bg-elevated" : ""} ${className}`}
      {...rest}
    >
      <span className="text-[17px] leading-none">{icon}</span>
      {showLabel && <span className="text-[10px] leading-none">{label}</span>}
    </button>
  );
}
