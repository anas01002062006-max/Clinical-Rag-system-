export type RetrievalStatus = "supported" | "partially_supported" | "unsupported" | "unsafe";
export type Confidence = "High Evidence" | "Medium Evidence" | "Low Evidence";
export type DocumentStatus = "uploading" | "indexing" | "ready" | "failed";

export interface DocumentInfo {
  document_id: string;
  filename: string;
  title: string;
  status: DocumentStatus;
  page_count: number;
  chunk_count: number;
  uploaded_at: string;
  error?: string | null;
}

export interface Citation {
  source: string;
  document_id: string;
  section?: string | null;
  page?: number | null;
  chunk_id: string;
  similarity: number;
  text: string;
}

export interface AskResponse {
  answer: string;
  citations: Citation[];
  retrieval_status: RetrievalStatus;
  confidence: Confidence;
  next_action: string;
}

export interface HistoryItem {
  id: string;
  question: string;
  answer: string;
  confidence: Confidence;
  retrieval_status: RetrievalStatus;
  asked_at: string;
}

export type RetrievalStage = "idle" | "searching" | "retrieving" | "generating" | "done";

export interface ApiError {
  detail: string;
  error_code: string;
}
