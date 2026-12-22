import joblib
from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

def load_models():
    global  vectorizer,log_model

    vectorizer = joblib.load(MODEL_DIR / "tfidf_vectorizer.pkl")
    # svc_model = joblib.load(MODEL_DIR / "svc_model.pkl")
    log_model = joblib.load(MODEL_DIR / "logistic_classifier_model.pkl")



# def predict_category(text: str):
#     if svc_model is None or vectorizer is None:
#         raise RuntimeError("Classification models are not loaded")

#     # print(text)
#     text_vector = vectorizer.transform([text])
#     prediction = svc_model.predict(text_vector)

#     return prediction[0]
def predict_category(text: str):

    if log_model is None or vectorizer is None:
        raise RuntimeError("Classification models are not loaded")

    print("MODEL CLASSES:", log_model.classes_)

    text_vector = vectorizer.transform([text])

    prediction = log_model.predict(text_vector)

    print("RAW PREDICTION:", prediction)

    return prediction[0]

def predict_all(text: str):
    print("classification.py ", predict_category(text))
    return {
        "category": predict_category(text),
        # "intent": predict_intent(text)
    }


# import joblib
# from pathlib import Path

# MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

# vectorizer = joblib.load(MODEL_DIR / "tfidf_vectorizer.pkl")
# svc_model = joblib.load(MODEL_DIR / "svc_model.pkl")

# def predict_category(text):
#     text_vector = vectorizer.transform([text])
#     prediction = svc_model.predict(text_vector)
#     return prediction[0]