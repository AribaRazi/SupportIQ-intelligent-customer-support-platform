
from pathlib import Path
import chromadb

from app.services.embedding_service import generate_embeddings
from app.services.llmservice import generate_response


BASE_DIR = Path(__file__).resolve().parents[2]
KNOWLEDGE_DIR = BASE_DIR / "knowledge_base"
CHROMA_DIR = BASE_DIR / "chroma_db"

client = chromadb.PersistentClient(path=str(CHROMA_DIR))

collection = client.get_or_create_collection(
    name="supportiq_knowledge"
)


# Split documents into smaller chunks
def split_text(text, chunk_size=1000, overlap=150):
    chunks = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        start += chunk_size - overlap

    return chunks


# Load documents and store embeddings in ChromaDB
def load_knowledge_base():

    documents = []
    ids = []
    metadata = []

    for file_path in KNOWLEDGE_DIR.glob("*.txt"):

        text = file_path.read_text(encoding="utf-8")
        chunks = split_text(text)

        for index, chunk in enumerate(chunks):

            documents.append(chunk)
            ids.append(f"{file_path.stem}_{index}")
            metadata.append({"source": file_path.name})

    if not documents:
        raise ValueError("No knowledge-base documents found.")

    embeddings = generate_embeddings(documents)

    collection.upsert(
        ids=ids,
        documents=documents,
        embeddings=embeddings,
        metadatas=metadata
    )

    return len(documents)


# Retrieve relevant documents from ChromaDB
def retrieve_context(query, top_k=3):

    total_documents = collection.count()

    if total_documents == 0:
        raise ValueError(
            "Knowledge base is empty. Run load_knowledge_base() first."
        )

    query_embedding = generate_embeddings([query])

    results = collection.query(
        query_embeddings=query_embedding,
        n_results=min(top_k, total_documents)
    )

    documents = results.get("documents", [[]])[0]
    sources = results.get("metadatas", [[]])[0]

    return [
        {
            "content": document,
            "source": source["source"]
        }
        for document, source in zip(documents, sources)
    ]


# Complete RAG pipeline: Retrieval + Groq generation
def generate_rag_response(ticket):

    retrieved_docs = retrieve_context(ticket)

    context = "\n\n".join(
        [
            f"Source: {doc['source']}\n{doc['content']}"
            for doc in retrieved_docs
        ]
    )

    answer = generate_response(
        ticket_text=ticket,
        context=context
    )

    return {
        "answer": answer,
        "sources": list(set(
            doc["source"] for doc in retrieved_docs
        ))
    }
