"use client";

import { useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function AskBox({
  onAsk,
  disabled,
  scopeLabel,
}: {
  onAsk: (question: string) => void;
  disabled: boolean;
  scopeLabel: string;
}) {
  const [value, setValue] = useState("");

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onAsk(trimmed);
    setValue("");
  };

  return (
    <div className="glass-panel rounded-xl2 p-3 shadow-soft dark:shadow-softDark">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        rows={2}
        placeholder="Ask a clinical question…"
        className="w-full resize-none bg-transparent px-2 py-1 text-sm outline-none placeholder:text-[rgb(var(--fg-muted))]"
      />
      <div className="flex items-center justify-between px-2 pt-1">
        <span className="text-[11px] text-[rgb(var(--fg-muted))]">{scopeLabel}</span>
        <button
          onClick={submit}
          disabled={disabled || !value.trim()}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full bg-clinical-500 text-white transition-transform disabled:opacity-40",
            !disabled && value.trim() && "hover:scale-105 active:scale-95"
          )}
          aria-label="Ask question"
        >
          {disabled ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
