# 🚀 SupportIQ – AI-Powered Customer Support Intelligence Platform

### 💡 Making Customer Support Smarter, Faster & More Intelligent

SupportIQ is an AI-powered customer support intelligence platform designed to help businesses streamline ticket management, identify customer issues, prioritize urgent requests, and generate context-aware support responses.

Combining **Machine Learning, NLP, and Generative AI**, SupportIQ transforms traditional customer support workflows into an intelligent, data-driven process.

---

## ✨ Key Features

### 🎯 1. Intelligent Ticket Classification
- Automatically predicts customer support ticket categories using Machine Learning.
- Uses TF-IDF feature extraction and trained classification models.
- Helps organize incoming customer complaints and requests.

### 🚨 2. Urgency Detection
- Identifies high-priority and normal-priority tickets.
- Uses keyword-based analysis to identify urgent customer issues.
- Helps support teams prioritize critical requests.

### 🤖 3. AI-Powered Response Generation
- Integrates Groq API to generate natural-language customer support responses.
- Produces professional, concise, and context-aware suggestions.
- Avoids claiming that customer issues have been resolved without verification.

### 🧠 4. Retrieval-Augmented Generation (RAG)
- Uses Sentence Transformers to generate semantic embeddings.
- Stores and retrieves relevant knowledge using ChromaDB.
- Retrieves information from support documentation before generating responses.
- Provides relevant knowledge-base source references alongside AI-generated answers.

### 🎫 5. Ticket Management
- Creates and stores customer support tickets.
- Uses MySQL for persistent ticket storage.
- Built with FastAPI and SQLAlchemy.

### 📚 6. Knowledge Base Management
Currently includes support documentation covering:
- 💰 Refund policies
- 💳 Payment FAQs
- 📦 Order cancellation
- 🚚 Shipping and delivery
- 👤 Account support

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| 🎨 Frontend | React.js, JavaScript, HTML, CSS |
| ⚙️ Backend | Python, FastAPI |
| 🤖 Machine Learning | Scikit-learn, TF-IDF, LinearSVC, Logistic Regression |
| 🧠 Generative AI | Groq API |
| 🔢 Embeddings | Sentence Transformers (all-MiniLM-L6-v2) |
| 🗄️ Vector Database | ChromaDB |
| 💾 Database | MySQL |
| 🔗 ORM | SQLAlchemy |
| 🧪 API Testing | Swagger UI |
| 🔧 Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```text
             👤 Customer / Support Agent
                        |
                        v
                 🎨 React Frontend
                        |
                        v
                  ⚙️ FastAPI Backend
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
       🎫 Ticket      🤖 ML-Based     🧠 AI Response
       Management    Classification   Generation
          |             |             |
          v             v             v
        MySQL       TF-IDF + SVC    RAG Pipeline
                                      |
                                      v
                             Sentence Transformers
                                      |
                                      v
                                  ChromaDB
                                      |
                              Retrieve Relevant
                               Knowledge Context
                                      |
                                      v
                                   Groq API
                                      |
                                      v
                              💬 Suggested Response
```

---

## 📂 Project Structure

```text
SupportIQ/
│
├── 📁 backend/
│   ├── 📁 app/
│   │   ├── 📁 models/
│   │   ├── 📁 routes/
│   │   │   ├── ai.py
│   │   │   ├── predictions.py
│   │   │   └── tickets.py
│   │   │
│   │   ├── 📁 services/
│   │   │   ├── classification.py
│   │   │   ├── urgency.py
│   │   │   ├── llmservice.py
│   │   │   ├── embedding_service.py
│   │   │   └── rag_service.py
│   │   │
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── 📁 knowledge_base/
│   │   ├── account_support.txt
│   │   ├── order_cancellation.txt
│   │   ├── payment_faq.txt
│   │   ├── refund_policy.txt
│   │   └── shipping_delivery.txt
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── 📁 frontend/
│
├── .gitignore
└── README.md
```

---

## ⚡ Installation & Setup

### 📌 Prerequisites

Make sure you have installed:

- Python 3.10+
- Node.js and npm
- MySQL
- Git
- A Groq API key

### 1️⃣ Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SupportIQ
```

### 2️⃣ Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

**Windows:**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**Linux / macOS:**
```bash
python -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3️⃣ Configure Environment Variables 🔐

Create a `.env` file inside the backend directory.

```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/supportiq
GROQ_API_KEY=your_groq_api_key
```

Replace the placeholders with your actual MySQL credentials and Groq API key.

⚠️ **Never commit your `.env` file to GitHub.**

### 4️⃣ Configure MySQL 🗄️

Create the database:

```sql
CREATE DATABASE supportiq;
```

Ensure your MySQL server is running before starting the backend.

### 5️⃣ Initialize the Knowledge Base 📚

Make sure the five knowledge-base `.txt` files are present.

Run the knowledge-base ingestion function once to generate embeddings and populate ChromaDB:

```python
from app.services.rag_service import load_knowledge_base

count = load_knowledge_base()
print(f"Loaded {count} knowledge chunks.")
```

The vector database is persisted locally in `backend/chroma_db/` and can be rebuilt from the knowledge-base documents.

### 6️⃣ Run the Backend ⚙️

From the backend directory:

```bash
uvicorn app.main:app --reload
```

The API will be available at:

🌐 `http://127.0.0.1:8000`

📖 Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 7️⃣ Run the Frontend 🎨

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend development URL will be displayed in your terminal.

---

## 🔌 API Overview

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/ai/suggest-response` | POST | Generate an AI-powered support response using RAG |
| `/api/tickets/create` | POST | Create a customer support ticket |
| `/api/tickets/` | GET | Retrieve customer support tickets |

📌 Refer to Swagger UI for available request schemas and additional API routes.

### 💬 Example: AI Response Generation

**Request:**

```json
{
  "instruction": "I was charged twice for my recent purchase. I want a refund immediately."
}
```

**Response format:**

```json
{
  "success": true,
  "ticket": "I was charged twice for my recent purchase. I want a refund immediately.",
  "suggested_response": "We understand your concern regarding the duplicate charge...",
  "sources": [
    "payment_faq.txt",
    "refund_policy.txt"
  ]
}
```

The generated response and retrieved sources depend on the submitted ticket and available knowledge-base content.

---

## 🔬 Machine Learning & RAG Workflow

### 🎯 Ticket Classification
1. Customer submits a support ticket.
2. Text is transformed into numerical features using TF-IDF.
3. The trained classification model predicts the ticket category.

### 🚨 Urgency Detection
1. Ticket text is analysed for urgency-related keywords.
2. The system identifies whether the ticket requires high or normal priority.

### 🧠 RAG-Based Response Generation
1. Customer query is converted into an embedding using Sentence Transformers.
2. ChromaDB retrieves semantically relevant knowledge-base chunks.
3. Retrieved context is passed to the Groq LLM.
4. The LLM generates a context-aware support response.
5. Relevant source documents are returned with the response.

---

## 📊 Dataset

The classification models were developed using the **Bitext Customer Support LLM Chatbot Training Dataset**.

🔗 Dataset: [Bitext Customer Support Dataset – Hugging Face](https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset)

The dataset contains customer support queries across multiple categories and intents.

📌 **Note:** This is a synthetic customer-support dataset. Model performance on this dataset should not be interpreted as proof of equivalent accuracy on real-world customer tickets.

---

## 🔮 Future Enhancements

- 🔍 HDBSCAN-based emerging issue detection and ticket clustering.
- 📈 Advanced analytics and interactive business dashboards.
- ⏱️ Improved ticket prioritization and SLA monitoring.
- 👥 Human-in-the-loop AI response approval.
- 🔐 Authentication and role-based access control.
- ☁️ Cloud deployment and production scalability.

---

## ⚠️ Important Notes

- AI-generated responses are suggestions and should be reviewed by support agents before being sent to customers.
- Refunds, cancellations, and other business actions are not automatically executed by the response-generation pipeline.
- Demo knowledge-base documents should be replaced with verified business policies before production use.
- API keys and database credentials must be stored securely in environment variables.

---

## 👩‍💻 Author

### Ariba Razi

🎓 B.Tech – Computer Science and Engineering

🐙 GitHub: [Your GitHub Profile](https://github.com/YOUR_USERNAME)

💼 LinkedIn: [Your LinkedIn Profile](https://www.linkedin.com/in/YOUR_USERNAME/)

---

### ⭐ SupportIQ

*Making customer support smarter, faster, and more intelligent.*

If you find this project interesting, consider giving it a ⭐ on GitHub!
