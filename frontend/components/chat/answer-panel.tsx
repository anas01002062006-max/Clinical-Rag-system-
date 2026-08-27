"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ConfidenceBadge } from "@/components/chat/confidence-badge";
import { EvidenceAccordion } from "@/components/chat/evidence-accordion";
import { NextAction } from "@/components/chat/next-action";
import { SafetyBanner } from "@/components/chat/safety-banner";
import type { AskResponse } from "@/lib/types";

export function AnswerPanel({ question, response }: { question: string; response: AskResponse }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-3"
    >
      <p className="px-1 text-xs font-medium uppercase tracking-wide text-[rgb(var(--fg-muted))]">
        {question}
      </p>

      <Card>
        <CardContent className="space-y-4 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-clinical-500" />
              <p className="text-[15px] leading-relaxed">{response.answer}</p>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-[rgb(var(--border))] pt-3">
            <ConfidenceBadge confidence={response.confidence} />
            <span className="text-[11px] text-[rgb(var(--fg-muted))]">
              {response.citations.length} evidence chunk{response.citations.length === 1 ? "" : "s"}
            </span>
          </div>
        </CardContent>
      </Card>

      <SafetyBanner status={response.retrieval_status} />

      <div>
        <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-[rgb(var(--fg-muted))]">
          Evidence
        </p>
        <EvidenceAccordion citations={response.citations} />
      </div>

      <div className="px-1">
        <NextAction text={response.next_action} />
      </div>
    </motion.div>
  );
}
