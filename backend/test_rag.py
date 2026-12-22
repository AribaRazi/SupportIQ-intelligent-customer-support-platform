from app.services.rag_service import (
    load_knowledge_base,
    retrieve_context
)

count = load_knowledge_base()
print("Knowledge chunks stored:", count)

query = "I was charged twice for my purchase. How can I get a refund?"

results = retrieve_context(query)

print("\nRetrieved documents:")

for item in results:
    print("\nSource:", item["source"])
    print(item["content"])