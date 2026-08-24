import { useEffect } from "react";
import { useUiStore } from "@/store/uiStore";

const KIND_STYLE: Record<string, string> = {
  error: "border-danger/50 bg-danger/10 text-danger",
  warning: "border-amber/50 bg-amber/10 text-amber",
  info: "border-signal/50 bg-signal/10 text-signal"
};

/** Fixed-position stack of dismissible, auto-expiring toast notifications. */
export function ToastStack() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) => setTimeout(() => dismissToast(t.id), 5000));
    return () => timers.forEach(clearTimeout);
  }, [toasts, dismissToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-2 rounded-md border px-3 py-2 text-[12px] shadow-lg backdrop-blur-sm ${KIND_STYLE[t.kind]}`}
        >
          <span className="flex-1">{t.message}</span>
          <button className="opacity-70 hover:opacity-100" onClick={() => dismissToast(t.id)}>
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
