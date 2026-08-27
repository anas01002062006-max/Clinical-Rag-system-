import type { AskResponse, DocumentInfo, HistoryItem } from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export class ApiRequestError extends Error {
  status: number;
  code: string;
  constructor(message: string, status: number, code: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`;
    let code = "UNKNOWN_ERROR";
    try {
      const body = await res.json();
      detail = body.detail || detail;
      code = body.error_code || code;
    } catch {
      // response wasn't JSON — keep the default message
    }
    // eslint-disable-next-line no-console
    console.error(`[api] ${res.status} ${code}: ${detail}`);
    throw new ApiRequestError(detail, res.status, code);
  }
  return res.json() as Promise<T>;
}

export async function uploadDocument(
  file: File,
  onProgress?: (pct: number) => void
): Promise<{ document: DocumentInfo }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    });

    xhr.addEventListener("load", () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(body);
        } else {
          // eslint-disable-next-line no-console
          console.error(`[api] upload failed: ${xhr.status}`, body);
          reject(new ApiRequestError(body.detail || "Upload failed", xhr.status, body.error_code || "UPLOAD_FAILED"));
        }
      } catch {
        reject(new ApiRequestError("Upload failed: invalid server response", xhr.status, "UPLOAD_FAILED"));
      }
    });

    xhr.addEventListener("error", () => {
      reject(new ApiRequestError("Network error during upload.", 0, "NETWORK_ERROR"));
    });

    xhr.open("POST", `${BASE_URL}/upload`);
    xhr.send(formData);
  });
}

export async function askQuestion(question: string, documentId?: string): Promise<AskResponse> {
  const res = await fetch(`${BASE_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, document_id: documentId ?? null }),
  });
  return handle<AskResponse>(res);
}

export async function fetchHistory(): Promise<HistoryItem[]> {
  const res = await fetch(`${BASE_URL}/history`);
  const data = await handle<{ items: HistoryItem[] }>(res);
  return data.items;
}

export async function fetchDocuments(): Promise<DocumentInfo[]> {
  const res = await fetch(`${BASE_URL}/documents`);
  const data = await handle<{ documents: DocumentInfo[] }>(res);
  return data.documents;
}

export async function deleteDocument(documentId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/document/${documentId}`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) {
    await handle(res);
  }
}
