# AI Compliance Checker

An AI-powered document compliance analysis platform designed to automate technical document review, detect compliance violations, and provide evidence-based recommendations using Natural Language Processing (NLP), Machine Learning, Retrieval-Augmented Generation (RAG), and Large Language Models (LLMs).

## Key Features

- Multi-format document processing and OCR
- Rule-based and ML-driven compliance validation
- Sentence-level violation detection and correction
- Semantic search and knowledge retrieval
- Evidence-based LLM reasoning
- Explainable AI (XAI) and recommendation traceability
- Automated compliance reports and analytics
- Conversational interface with document, image and voice input
- Privacy-oriented architecture supporting offline AI processing

## System Architecture

```mermaid
flowchart TD
    A[Document Input] --> B[Document Processing]
    B --> C[Sentence Segmentation]

    K[Compliance Knowledge Base] --> E[Embeddings]
    E --> V[Vector Database]
    V --> F[RAG Retriever]

    C --> D[Rule-Based Engine]
    C --> M[ML Classifier]
    C --> F

    D --> G[Evidence Aggregation]
    M --> G
    F --> G

    G --> H[LLM Reasoning and Explainable AI]
    H --> I[Compliance Reports and Recommendations]
    I --> J[Interactive Dashboard]
```

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Next.js, TypeScript, CSS |
| Backend | Python, FastAPI |
| Document Processing | PyMuPDF, pdfplumber, PaddleOCR |
| NLP Classification | DeBERTa-v3, RoBERTa |
| Embeddings | BGE-Large, E5-Large-v2, Snowflake Arctic Embed, GTE-Large |
| Vector Database | Qdrant, FAISS, Milvus |
| AI Reasoning | Qwen3, Llama 3.1, Mistral Small |
| Explainable AI | Captum, LIME, SHAP |
| Database | PostgreSQL |
| Deployment | Docker, Docker Compose, Vercel |
| Version Control | Git, GitHub |


## Project Status

The frontend is operational, with the modular AI analysis pipeline undergoing incremental development and integration. The listed AI models and databases represent architectural alternatives.

## Objective

To deliver a scalable, explainable, and privacy-oriented compliance analysis platform that improves technical document quality, reduces manual review effort, and supports intelligent, evidence-based decision-making.
