"use client";

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";

export function ToastViewport() {
  const toasts = useAuthStore((s) => s.toasts);
  const dismissToast = useAuthStore((s) => s.dismissToast);
  const language = useAuthStore((s) => s.language);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-20 left-4 z-[90] flex flex-col gap-2.5 sm:right-6 sm:left-auto sm:w-full sm:max-w-sm lg:bottom-6"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="k3-glass k3-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl p-4 shadow-2xl"
        >
          {t.variant === "success" && (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22C55E]" />
          )}
          {t.variant === "error" && (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          )}
          {t.variant === "info" && (
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#C084FC]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">{t.title}</p>
            {t.description && (
              <p className="mt-0.5 text-xs leading-relaxed text-[#A5A0B8]">
                {t.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="rounded-lg p-1 text-[#A5A0B8] transition-colors hover:bg-white/10 hover:text-white"
            aria-label={language === "en" ? "Dismiss notification" : "Đóng thông báo"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
