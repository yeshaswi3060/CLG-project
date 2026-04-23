# Technical Deep Dive: AI Interview Suite Logic

This document explains the advanced technical logic behind the most complex features of your project.

---

## 1. Document Ingestion & Text Extraction
The first step of the pipeline is turning a binary file into readable text.

### A. PDF Processing
*   **Engine**: `pdfjs-dist`
*   **Logic**: 
    1.  The file is loaded as an `ArrayBuffer`.
    2.  The engine initializes a worker to parse the PDF without blocking the main UI thread.
    3.  A loop iterates through `pdf.numPages`.
    4.  `page.getTextContent()` extracts text "items" which are individual strings with coordinate data.
    5.  These items are joined into a single coherent string for the AI.

### B. Image OCR
*   **Engine**: `Tesseract.js`
*   **Logic**: 
    1.  Uses a pre-trained neural network (LSTM) to recognize characters from pixel patterns.
    2.  Processes the image in stages: Adaptive Binarization (turning it into black/white) -> Layout Analysis -> Character Recognition.

---

## 2. The AI Structuring Pipeline (NLP)
Once text is extracted, it is often "noisy." We use the **Groq LPU (Llama-3 model)** to structure it.

*   **System Prompting**: We use a "Zero-Shot" prompt that mandates a JSON response.
*   **Profile Matrix**: The AI maps raw text into a schema containing:
    *   `skills[]`: A sanitized list of technical keywords.
    *   `experience[]`: Every job bullet point preserved for context.
    *   `summary`: A high-level professional narrative.

---

## 3. Live Session State Management
The "Live" feeling of the Chat and Voice interviews comes from how we manage React State.

*   **Conversation History**: We maintain a `useRef` array of the entire conversation. Every time the user speaks, the history is updated and sent back to the AI. This is called **Contextual Memory**.
*   **Global State (Context API)**: When the user finishes, the transcript is moved from the local page state to the `InterviewContext`. This "persists" the data so the Report page can access it without re-fetching.

---

## 4. The AI Auditor (Evaluation Logic)
The final report isn't just a summary; it's a gap analysis.

*   **Logic**: The AI is given the `Candidate Profile` (what they said they can do) and the `Interview Transcript` (what they actually did).
*   **Sentiment & Depth Analysis**: The AI looks for technical keywords in the user's responses. If a user claimed "React" in their resume but couldn't explain "Virtual DOM" in the chat, the AI calculates a lower `scorePercentage`.

---

## 5. Performance Optimization
*   **Vite**: Used for lightning-fast HMR (Hot Module Replacement) and optimized production builds.
*   **Groq Inference**: We chose Groq because it provides sub-second latency for large models (Llama-3 70B), which is essential for a "Live" conversation feel.
