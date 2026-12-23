# # app/services/embedding_service.py

# from sentence_transformers import SentenceTransformer

# embedding_model = SentenceTransformer("all-MiniLM-L6-v2")


# def generate_embeddings(texts):
#     embeddings = embedding_model.encode(
#         texts,
#         convert_to_numpy=True,
#         normalize_embeddings=True
#     )
#     return embeddings.tolist()

from functools import lru_cache

import numpy as np


@lru_cache(maxsize=1)
def get_embedding_model():
    from chromadb.utils.embedding_functions import ONNXMiniLM_L6_V2
    return ONNXMiniLM_L6_V2()


def generate_embeddings(texts):
    single = isinstance(texts, str)
    batch = [texts] if single else list(texts)

    if not batch:
        return []

    embeddings = np.asarray(get_embedding_model()(batch), dtype=np.float32)

    # keep vectors normalized, as before
    norms = np.linalg.norm(embeddings, axis=1, keepdims=True)
    embeddings = embeddings / np.clip(norms, 1e-12, None)

    return embeddings[0].tolist() if single else embeddings.tolist()
