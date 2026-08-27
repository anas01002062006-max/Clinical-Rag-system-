"use client";

import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileUp, Loader2, UploadCloud } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { uploadDocument, ApiRequestError } from "@/lib/api";
import type { DocumentInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_SIZE_MB = 25;

export function UploadZone({ onUploaded }: { onUploaded: (doc: DocumentInfo) => void }) {
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [stage, setStage] = useState<"idle" | "uploading" | "indexing">("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFile = useCallback(
    async (file: File) => {
      if (file.type !== "application/pdf") {
        toast({ title: "Only PDF files are supported", variant: "error" });
        return;
      }
      if (file.size / (1024 * 1024) > MAX_SIZE_MB) {
        toast({ title: `File exceeds ${MAX_SIZE_MB}MB limit`, variant: "error" });
        return;
      }

      setStage("uploading");
      setProgress(0);
      try {
        const { document } = await uploadDocument(file, (pct) => {
          setProgress(pct);
          if (pct >= 100) setStage("indexing");
        });
        toast({
          title: "Upload complete",
          description: `${document.chunk_count} chunks indexed from ${document.page_count} pages.`,
          variant: "success",
        });
        onUploaded(document);
      } catch (err) {
        const message = err instanceof ApiRequestError ? err.message : "Upload failed unexpectedly.";
        toast({ title: "Indexing failed", description: message, variant: "error" });
      } finally {
        setStage("idle");
        setProgress(null);
      }
    },
    [onUploaded, toast]
  );

  const busy = stage !== "idle";

  return (
    <motion.div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
      }}
      onClick={() => !busy && inputRef.current?.click()}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl2 border-2 border-dashed p-8 text-center transition-colors",
        isDragging
          ? "border-clinical-500 bg-clinical-50 dark:bg-clinical-900/20"
          : "border-[rgb(var(--border))] hover:border-clinical-400 hover:bg-clinical-50/50 dark:hover:bg-clinical-900/10",
        busy && "pointer-events-none opacity-80"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full bg-clinical-100 text-clinical-600 transition-transform dark:bg-clinical-900/50 dark:text-clinical-300",
          isDragging && "scale-110"
        )}
      >
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
      </div>

      {stage === "idle" && (
        <>
          <p className="text-sm font-medium">Drop a clinical guideline PDF here</p>
          <p className="text-xs text-[rgb(var(--fg-muted))]">or click to browse · up to {MAX_SIZE_MB}MB</p>
        </>
      )}
      {stage === "uploading" && (
        <div className="w-full max-w-xs space-y-2">
          <p className="text-sm font-medium">Uploading…</p>
          <Progress value={progress ?? 0} />
        </div>
      )}
      {stage === "indexing" && (
        <div className="flex items-center gap-2 text-sm font-medium text-clinical-600 dark:text-clinical-300">
          <FileUp className="h-4 w-4 animate-pulse" />
          Parsing, chunking, and embedding…
        </div>
      )}
    </motion.div>
  );
}
