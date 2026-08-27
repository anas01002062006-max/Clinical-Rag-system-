# Clinical RAG Assistant — Backend

FastAPI + LangChain + ChromaDB + Groq.

## Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then paste your GROQ_API_KEY into .env
```

Get a free Groq API key at https://console.groq.com/keys — never commit it to git.

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

## Endpoints

| Method | Path                | Purpose                          |
|--------|---------------------|-----------------------------------|
| POST   | /upload              | Upload + parse + chunk + index a PDF |
| POST   | /ask                 | Ask a question, get grounded JSON answer |
| GET    | /history             | Recent questions                 |
| GET    | /documents           | List indexed documents           |
| DELETE | /document/{id}       | Remove a document + its chunks   |

## Notes

- The vector store persists to `./data/chroma`. Delete that folder to reset the index.
- Embeddings run locally via `sentence-transformers` — no API key needed for embedding.
- Retrieval threshold and confidence tiers are tuned in `app/services/retrieval_service.py`.
