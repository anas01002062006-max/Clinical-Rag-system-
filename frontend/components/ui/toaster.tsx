"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";
import { useToast, type ToastVariant } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const ICONS: Record<ToastVariant, React.ElementType> = {
  default: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
};

const STYLES: Record<ToastVariant, string> = {
  default: "border-[rgb(var(--border))]",
  success: "border-success/40",
  warning: "border-warn/40",
  error: "border-danger/40",
};

const ICON_COLORS: Record<ToastVariant, string> = {
  default: "text-clinical-500",
  success: "text-success",
  warning: "text-warn",
  error: "text-danger",
};

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = ICONS[t.variant];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, transition: { duration: 0.15 } }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className={cn(
                "glass-panel pointer-events-auto flex items-start gap-3 rounded-xl2 border p-3.5 shadow-soft dark:shadow-softDark",
                STYLES[t.variant]
              )}
            >
              <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", ICON_COLORS[t.variant])} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium leading-tight">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs text-[rgb(var(--fg-muted))]">{t.description}</p>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="text-[rgb(var(--fg-muted))] hover:text-[rgb(var(--fg))]"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
