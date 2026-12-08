import React from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import type { ToastMessage } from "../types/truthlens";

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "success"
            ? CheckCircle2
            : toast.tone === "warning"
            ? AlertTriangle
            : toast.tone === "error"
            ? XCircle
            : Info;

        const iconColor =
          toast.tone === "success"
            ? "text-[#0D9488]"
            : toast.tone === "warning"
            ? "text-amber-700"
            : toast.tone === "error"
            ? "text-rose-700"
            : "text-[#0F766E]";

        return (
          <div
            key={toast.id}
            role="status"
            className="glass-panel-strong flex items-start gap-3 rounded-2xl p-3.5 text-sm shadow-lg"
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[#123C35]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-[#64748B] transition hover:bg-[#CCFBF1]/60 hover:text-[#123C35] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};