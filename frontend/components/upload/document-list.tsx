"use client";

import { FileText, Loader2, Trash2, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DocumentInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DocumentList({
  documents,
  selectedId,
  onSelect,
  onDelete,
}: {
  documents: DocumentInfo[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onDelete?: (id: string) => void;
}) {
  if (documents.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <button
        onClick={() => onSelect(null)}
        className={cn(
          "w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors",
          selectedId === null
            ? "bg-clinical-500 text-white"
            : "text-[rgb(var(--fg-muted))] hover:bg-[rgb(var(--fg)/0.06)]"
        )}
      >
        Search all documents
      </button>

      {documents.map((doc) => (
        <div
          key={doc.document_id}
          className={cn(
            "group flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer",
            selectedId === doc.document_id
              ? "bg-clinical-50 dark:bg-clinical-900/30"
              : "hover:bg-[rgb(var(--fg)/0.05)]"
          )}
          onClick={() => doc.status === "ready" && onSelect(doc.document_id)}
        >
          {doc.status === "indexing" ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-clinical-500" />
          ) : doc.status === "failed" ? (
            <TriangleAlert className="h-3.5 w-3.5 shrink-0 text-danger" />
          ) : (
            <FileText className="h-3.5 w-3.5 shrink-0 text-clinical-500" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium leading-tight">{doc.title}</p>
            <p className="truncate text-[11px] text-[rgb(var(--fg-muted))]">
              {doc.status === "ready"
                ? `${doc.page_count} pages · ${doc.chunk_count} chunks`
                : doc.status === "indexing"
                ? "Indexing…"
                : doc.error || "Failed"}
            </p>
          </div>
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(doc.document_id);
              }}
              className="opacity-0 transition-opacity group-hover:opacity-100 text-[rgb(var(--fg-muted))] hover:text-danger"
              aria-label={`Delete ${doc.title}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
