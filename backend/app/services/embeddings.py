"""
Embedding service — uses sentence-transformers locally (100% free, no API key).
Swap get_embedding() to use OpenAI/Groq if you want cloud embeddings later.
"""
import os
import math
from functools import lru_cache

USE_LOCAL = os.getenv("USE_LOCAL_EMBEDDINGS", "true").lower() == "true"


@lru_cache(maxsize=1)
def _load_model():
    """Loads once, cached for the process lifetime."""
    from sentence_transformers import SentenceTransformer
    return SentenceTransformer("all-MiniLM-L6-v2")  # 80MB, free, fast


def get_embedding(text: str) -> list[float]:
    """Returns a 384-dim embedding vector for the given text."""
    if USE_LOCAL:
        model = _load_model()
        return model.encode(text).tolist()
    else:
        # Cloud fallback — set USE_LOCAL_EMBEDDINGS=false and add your key
        raise NotImplementedError("Cloud embeddings not configured yet")


def cosine_similarity(a: list[float], b: list[float]) -> float:
    """Simple cosine similarity between two vectors."""
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


def rank_notes_by_similarity(
    query_embedding: list[float],
    notes_with_embeddings: list[tuple],  # list of (note, embedding)
    limit: int = 10,
) -> list[tuple]:
    """Returns (note, score) pairs sorted by similarity descending."""
    scored = [
        (note, cosine_similarity(query_embedding, emb))
        for note, emb in notes_with_embeddings
        if emb is not None
    ]
    scored.sort(key=lambda x: x[1], reverse=True)
    return scored[:limit]
