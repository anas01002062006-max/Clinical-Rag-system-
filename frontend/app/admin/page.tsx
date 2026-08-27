"use client";

import { useEffect, useState } from "react";
import { Stethoscope, Lock, ShieldCheck } from "lucide-react";
import { UploadZone } from "@/components/upload/upload-zone";
import { DocumentList } from "@/components/upload/document-list";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { deleteDocument, fetchDocuments, ApiRequestError } from "@/lib/api";
import type { DocumentInfo } from "@/lib/types";
import Link from "next/link";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "admin") {
      setIsAuthenticated(true);
      toast({ title: "Logged in successfully", variant: "success" });
    } else {
      toast({ title: "Invalid password", variant: "error" });
    }
  };

  const refreshDocuments = async () => {
    try {
      setDocuments(await fetchDocuments());
    } catch {
      // Silent on first load.
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshDocuments();
    }
  }, [isAuthenticated]);

  const handleDeleteDocument = async (id: string) => {
    try {
      await deleteDocument(id);
      setDocuments((prev) => prev.filter((d) => d.document_id !== id));
      if (selectedDocId === id) setSelectedDocId(null);
      toast({ title: "Document removed", variant: "success" });
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.message : "Could not delete document.";
      toast({ title: "Delete failed", description: message, variant: "error" });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[rgb(var(--bg))] p-4">
        <div className="w-full max-w-sm space-y-6 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] p-6 shadow-sm">
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-clinical-100 text-clinical-600 dark:bg-clinical-900/30 dark:text-clinical-400">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-semibold">Admin Access</h1>
            <p className="text-sm text-[rgb(var(--fg-muted))]">
              Please enter the admin password to manage documents.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-3 py-2 text-sm focus:border-clinical-500 focus:outline-none focus:ring-1 focus:ring-clinical-500"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-clinical-600 px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-clinical-700"
            >
              Log In
            </button>
          </form>
          
          <div className="text-center text-xs text-[rgb(var(--fg-muted))]">
            <Link href="/" className="hover:underline">
              &larr; Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[rgb(var(--bg))]">
      <header className="sticky top-0 z-40 glass-panel border-b border-clinical-200 dark:border-clinical-800">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-clinical-600 text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Admin Dashboard</p>
              <p className="text-[11px] leading-tight text-[rgb(var(--fg-muted))]">
                Manage Knowledge Base
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm font-medium text-[rgb(var(--fg-muted))] hover:text-[rgb(var(--fg))]">
              User Dashboard
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1fr_300px]">
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">Indexed Guidelines</h2>
              <p className="text-sm text-[rgb(var(--fg-muted))]">
                These documents are available for the RAG assistant to answer questions.
              </p>
            </div>
            
            <div className="rounded-xl border border-[rgb(var(--border))] bg-white p-1 dark:bg-[rgb(var(--bg))]">
              <DocumentList
                documents={documents}
                selectedId={selectedDocId}
                onSelect={setSelectedDocId}
                onDelete={handleDeleteDocument}
              />
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">Upload</h2>
              <p className="text-sm text-[rgb(var(--fg-muted))]">
                Add new guidelines to the system.
              </p>
            </div>
            <UploadZone
              onUploaded={(doc) => {
                setDocuments((prev) => [doc, ...prev.filter((d) => d.document_id !== doc.document_id)]);
              }}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
