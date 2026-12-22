# from pathlib import Path
# import joblib

# MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

# cluster_model = None


# def load_cluster_model():

#     global cluster_model

#     model_path = MODEL_DIR / "hdbscan_model.pkl"

#     if model_path.exists():
#         cluster_model = joblib.load(model_path)


# def get_cluster_summary():

#     if cluster_model is None:
#         return {
#             "message": "HDBSCAN model not loaded",
#             "clusters": []
#         }

#     labels = cluster_model.labels_

#     cluster_ids = sorted(set(labels) - {-1})

#     clusters = []

#     for cluster_id in cluster_ids:

#         count = int((labels == cluster_id).sum())

#         clusters.append({
#             "cluster_id": int(cluster_id),
#             "ticket_count": count
#         })

#     return {
#         "total_clusters": len(clusters),
#         "noise_count": int((labels == -1).sum()),
#         "clusters": clusters
#     }