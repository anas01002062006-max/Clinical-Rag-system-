"use client";

import { Clock } from "lucide-react";
import { ConfidenceBadge } from "@/components/chat/confidence-badge";
import { formatRelativeTime } from "@/lib/utils";
import type { HistoryItem } from "@/lib/types";

export function HistorySidebar({
  items,
  onSelect,
}: {
  items: HistoryItem[];
  onSelect: (question: string) => void;
}) {
  if (items.length === 0) {
    return (
      <p className="px-1 text-xs text-[rgb(var(--fg-muted))]">
        Your recent questions will appear here.
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.question)}
          className="group flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[rgb(var(--fg)/0.05)]"
        >
          <p className="line-clamp-2 text-xs font-medium leading-snug">{item.question}</p>
          <div className="flex items-center justify-between">
            <ConfidenceBadge confidence={item.confidence} />
            <span className="flex items-center gap-1 text-[10px] text-[rgb(var(--fg-muted))]">
              <Clock className="h-3 w-3" />
              {formatRelativeTime(item.asked_at)}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
