"use client";

import { useEffect, useState } from "react";
import { Activity, Stethoscope } from "lucide-react";
import Link from "next/link";
import { DocumentList } from "@/components/upload/document-list";
import { AskBox } from "@/components/chat/ask-box";
import { RetrievalStatusBar } from "@/components/chat/retrieval-status";
import { AnswerPanel } from "@/components/chat/answer-panel";
import { AnswerSkeleton } from "@/components/chat/answer-skeleton";
import { ErrorCard } from "@/components/chat/error-card";
import { HistorySidebar } from "@/components/sidebar/history-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { askQuestion, deleteDocument, fetchDocuments, fetchHistory, ApiRequestError } from "@/lib/api";
import type { AskResponse, DocumentInfo, HistoryItem, RetrievalStage } from "@/lib/types";

export default function HomePage() {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [stage, setStage] = useState<RetrievalStage>("idle");
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [response, setResponse] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  const refreshDocuments = async () => {
    try {
      setDocuments(await fetchDocuments());
    } catch {
      // Silent — the document list is non-critical on first load.
    }
  };

  const refreshHistory = async () => {
    try {
      setHistory(await fetchHistory());
    } catch {
      // Silent — history is non-critical on first load.
    }
  };

  useEffect(() => {
    refreshDocuments();
    refreshHistory();
  }, []);

  const handleAsk = async (question: string) => {
    setCurrentQuestion(question);
    setResponse(null);
    setError(null);
    setStage("searching");

    const searchingTimer = setTimeout(() => setStage("retrieving"), 500);
    const retrievingTimer = setTimeout(() => setStage("generating"), 1100);

    try {
      const result = await askQuestion(question, selectedDocId ?? undefined);
      setStage("done");
      setResponse(result);
      refreshHistory();
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.message : "Unable to reach the server.";
      setError(message);
      toast({ title: "Question failed", description: message, variant: "error" });
      setStage("idle");
    } finally {
      clearTimeout(searchingTimer);
      clearTimeout(retrievingTimer);
    }
  };



  const scopeLabel = selectedDocId
    ? documents.find((d) => d.document_id === selectedDocId)?.title || "Selected document"
    : "Searching across all indexed guidelines";

  const isAsking = stage !== "idle" && stage !== "done";

  return (
    <div className="min-h-screen bg-[rgb(var(--bg))]">
      <header className="sticky top-0 z-40 glass-panel border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-clinical-500 text-white">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Clinical RAG Assistant</p>
              <p className="text-[11px] leading-tight text-[rgb(var(--fg-muted))]">
                Evidence-grounded guideline Q&amp;A
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-sm font-medium text-[rgb(var(--fg-muted))] hover:text-[rgb(var(--fg))]">
              Admin
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1 scrollbar-thin">
          <section className="space-y-3">
            <h2 className="px-1 text-xs font-semibold uppercase tracking-wide text-[rgb(var(--fg-muted))]">
              Guidelines
            </h2>
            <DocumentList
              documents={documents}
              selectedId={selectedDocId}
              onSelect={setSelectedDocId}
            />
            <p className="text-[11px] text-[rgb(var(--fg-muted))] px-1">
              Documents are managed by administrators.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-[rgb(var(--fg-muted))]">
              <Activity className="h-3 w-3" /> Recent Questions
            </h2>
            <HistorySidebar items={history} onSelect={handleAsk} />
          </section>
        </aside>

        {/* Main content */}
        <section className="space-y-4">
          <AskBox onAsk={handleAsk} disabled={isAsking} scopeLabel={scopeLabel} />

          {stage !== "idle" && stage !== "done" && <RetrievalStatusBar stage={stage} />}

          {isAsking && <AnswerSkeleton />}

          {error && !isAsking && <ErrorCard message={error} onRetry={() => handleAsk(currentQuestion)} />}

          {response && stage === "done" && !error && (
            <AnswerPanel question={currentQuestion} response={response} />
          )}

          {!response && !isAsking && !error && (
            <div className="flex flex-col items-center gap-2 rounded-xl2 border border-dashed border-[rgb(var(--border))] px-6 py-16 text-center">
              <Stethoscope className="h-6 w-6 text-[rgb(var(--fg-muted))]" />
              <p className="text-sm font-medium">Ask a question to get started</p>
              <p className="max-w-sm text-xs text-[rgb(var(--fg-muted))]">
                Select a clinical guideline on the left, then ask a question grounded in that
                evidence.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
