# Clinical RAG Assistant

An evidence-grounded question-answering app for physicians and researchers:
upload a clinical guideline PDF, ask a question, and get a short answer with
expandable citations (document, section, page, chunk ID, similarity score),
an evidence-quality badge (High/Medium/Low — never a fake confidence %), and
safety warnings when the answer isn't well supported.

```
clinical-rag-assistant/
├── backend/     FastAPI + LangChain + ChromaDB + Groq
└── frontend/    Next.js 15 + TypeScript + Tailwind + shadcn-style UI
```

## Quick start

### 1. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Open `backend/.env` and paste in a Groq API key from https://console.groq.com/keys.

> **Revoke your old key first.** The key hardcoded in your original notebook
> (`Untitled5...ipynb`, cell 10) is exposed now that the notebook has been
> shared — rotate it in the Groq console before using it anywhere else.

```bash
uvicorn app.main:app --reload --port 8000
```

Backend runs at http://localhost:8000 (docs at `/docs`).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
npm run dev
```

Frontend runs at http://localhost:3000.

## How it works

```
Upload PDF → Parse (pypdf) → Chunk (RecursiveCharacterTextSplitter)
  → Embed (local sentence-transformers) → Store (Chroma)
  → [Ask] Retrieve Top-K → Apply relevance threshold
  → Build citation-ready evidence → Prompt Groq LLM → Return structured JSON
```

The backend never lets the LLM answer outside the retrieved evidence — the
system prompt in `backend/app/prompts/clinical_prompt.py` forces it to say
so explicitly when the evidence doesn't cover the question, and the API
layer converts that into `retrieval_status: "unsupported"` or `"unsafe"`,
which the UI renders as an amber or red banner respectively.

## Design notes

- Confidence is derived purely from retrieval similarity scores (see
  `backend/app/services/retrieval_service.py`) — there's no LLM
  self-reported confidence, by design.
- The vector store (`backend/data/chroma`) and document/history JSON files
  persist across restarts. Delete `backend/data/` to reset everything.
- UI tokens (medical blue / emerald / amber / red, IBM Plex Sans + Mono)
  live in `frontend/tailwind.config.ts` and `frontend/app/globals.css`.
