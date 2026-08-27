"use client";

import { FileText, Hash, Layers } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Citation } from "@/lib/types";

function scoreTier(score: number): { color: string; label: string } {
  if (score >= 0.4) return { color: "bg-success", label: "strong match" };
  if (score >= 0.3) return { color: "bg-warn", label: "partial match" };
  return { color: "bg-evidence-low", label: "weak match" };
}

export function EvidenceAccordion({ citations }: { citations: Citation[] }) {
  if (citations.length === 0) {
    return (
      <p className="rounded-xl2 border border-dashed border-[rgb(var(--border))] px-4 py-6 text-center text-xs text-[rgb(var(--fg-muted))]">
        No evidence chunks cleared the relevance threshold for this question.
      </p>
    );
  }

  return (
    <Accordion type="multiple" className="rounded-xl2 border border-[rgb(var(--border))] px-4">
      {citations.map((c) => {
        const tier = scoreTier(c.similarity);
        return (
          <AccordionItem key={c.chunk_id} value={c.chunk_id}>
            <AccordionTrigger>
              <div className="flex flex-1 items-center gap-3 pr-2">
                <span className={`h-2 w-2 shrink-0 rounded-full ${tier.color}`} />
                <div className="min-w-0 flex-1 text-left">
                  <p className="truncate text-sm font-medium">{c.source}</p>
                  <p className="truncate text-[11px] text-[rgb(var(--fg-muted))]">
                    {c.section || "General"} · Page {c.page ?? "—"}
                  </p>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[rgb(var(--fg-muted))]">
                  Score: {c.similarity.toFixed(2)}
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2.5 rounded-lg bg-[rgb(var(--fg)/0.03)] p-3">
                <p className="text-sm leading-relaxed text-[rgb(var(--fg)/0.85)]">{c.text}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[rgb(var(--border))] pt-2 font-mono text-[11px] text-[rgb(var(--fg-muted))]">
                  <span className="flex items-center gap-1">
                    <FileText className="h-3 w-3" /> {c.document_id}
                  </span>
                  <span className="flex items-center gap-1">
                    <Layers className="h-3 w-3" /> {c.section || "General"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Hash className="h-3 w-3" /> {c.chunk_id}
                  </span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
