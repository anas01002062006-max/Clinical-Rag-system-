"use client";

import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import type { RetrievalStage } from "@/lib/types";
import { cn } from "@/lib/utils";

const STAGES: { key: RetrievalStage; label: string }[] = [
  { key: "searching", label: "Searching Evidence…" },
  { key: "retrieving", label: "Retrieving Chunks…" },
  { key: "generating", label: "Generating Answer…" },
  { key: "done", label: "Done" },
];

export function RetrievalStatusBar({ stage }: { stage: RetrievalStage }) {
  if (stage === "idle") return null;
  const activeIndex = STAGES.findIndex((s) => s.key === stage);

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl2 border border-[rgb(var(--border))] bg-[rgb(var(--bg-elevated))] px-4 py-3">
      {STAGES.map((s, i) => {
        const isDone = i < activeIndex || stage === "done";
        const isActive = i === activeIndex && stage !== "done";
        return (
          <div key={s.key} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                isDone
                  ? "bg-success text-white"
                  : isActive
                  ? "bg-clinical-500 text-white"
                  : "bg-[rgb(var(--fg)/0.08)] text-[rgb(var(--fg-muted))]"
              )}
            >
              {isDone ? <Check className="h-3 w-3" /> : isActive ? <Loader2 className="h-3 w-3 animate-spin" /> : i + 1}
            </div>
            <motion.span
              animate={isActive ? { opacity: [0.5, 1, 0.5] } : { opacity: 1 }}
              transition={isActive ? { repeat: Infinity, duration: 1.4 } : {}}
              className={cn(
                "text-xs font-medium",
                isDone || isActive ? "text-[rgb(var(--fg))]" : "text-[rgb(var(--fg-muted))]"
              )}
            >
              {s.label}
            </motion.span>
            {i < STAGES.length - 1 && <div className="h-px w-4 bg-[rgb(var(--border))]" />}
          </div>
        );
      })}
    </div>
  );
}
