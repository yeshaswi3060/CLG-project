# Project Presentation Guide: AI Interview Suite (CLG Project)

This document serves as a comprehensive guide for explaining your project to your teachers. It breaks down the "what, how, and why" of every part of your application.

---

## 1. Project Overview (The "Elevator Pitch")
**"What is this project?"**
> "I built a **Tri-Mode AI Interview Suite**. It's a SaaS-style web application designed to help job seekers practice for interviews using three distinct methods: **MCQ (Multiple Choice Questions)**, **Chat-based dialogue**, and **Voice-driven interaction**. The system analyzes the user's focus area and provides real-time AI-generated feedback and scoring."

---

## 2. The Technology Stack (The "How")
When teachers ask about the tools you used, you can break it down like this:

*   **Frontend Framework**: **React (Vite)**
    *   *Why?* Vite provides a lightning-fast development environment, and React's component-based architecture makes the UI modular and easy to maintain.
*   **State Management**: **React Context API**
    *   *Why?* Instead of complex libraries like Redux, I used Context API to manage the 'Interview State' (questions, answers, transcripts) globally across all pages.
*   **Styling**: **Vanilla CSS (Modern)**
    *   *Why?* I wanted full control over the aesthetics. I implemented modern design trends like **Glassmorphism**, smooth transitions, and a dark-themed premium interface.
*   **Persistence**: **LocalStorage API**
    *   *Why?* I integrated logic in the `InterviewContext` to save the state automatically. This ensures that if a user refreshes the page during an interview, their progress isn't lost.
*   **AI Engine**: **Google Gemini AI** (integrated via environment variables)
    *   *Why?* To generate context-aware questions and perform deep analysis of the user's performance.

---

## 3. Project Architecture (The "Structure")
Explain how the code is organized:

*   **`/src/pages`**: Contains the main views (Home, Selection, Interview modes, Report).
*   **`/src/context`**: The "brain" of the app. `InterviewContext.jsx` handles data flow.
*   **`App.jsx`**: Manages the routing between different pages.
*   **`.env`**: Stores sensitive API keys securely.

---

## 4. Key Logic Breakdowns (The "Every Single Thing")

### A. The "Analysis" Phase
*   **Process**: When a user enters their role or uploads a resume, the app sends this data to the AI.
*   **Logic**: I created an `updateAnalysis` function in the Context that resets previous sessions and prepares the state for a new interview based on the specific input.

### B. The "Tri-Mode" Strategy
1.  **MCQ Mode**: Standard technical screening. Questions are stored in an array, and the `submitAnswer` logic tracks performance.
2.  **Chat Mode**: Uses a conversational interface. Each message is appended to a `sessionTranscript`, which is then analyzed at the end.
3.  **Voice Mode**: Allows hands-free practice. It captures voice input and converts it to text for the AI to process.

### C. The "Report & Auditor"
*   After the interview, the **AI Auditor** compares the `sessionTranscript` or `userAnswers` against ideal responses.
*   It calculates a score and generates "Detailed Feedback" (strengths, weaknesses, and improvement tips).

---

## 5. Potential "Tough Questions" & Answers

**Q: "Why did you use Context API instead of just passing props?"**
*   **A**: "Passing props through multiple layers (Prop Drilling) makes the code messy. Context API allows any component—like the Report page or the Voice page—to access the same interview data directly from a central 'store'."

**Q: "How do you handle page refreshes?"**
*   **A**: "I used a `useEffect` hook in my `InterviewProvider`. Every time the state changes, it stringifies the data and saves it to `localStorage`. On the first load, it checks if that data exists and restores it."

**Q: "What was the hardest part?"**
*   **A**: "Synchronizing the AI's response with the UI in real-time, especially for the Voice and Chat modes where the state needs to update dynamically as the conversation progresses."

---

## 6. Summary of Features for Demo
1.  **Dynamic Questioning**: Not hardcoded; generated based on user input.
2.  **Responsive Design**: Works on mobile and desktop.
3.  **Persistent Sessions**: Progress is saved.
4.  **Unified Report**: A single professional dashboard for all three interview types.
