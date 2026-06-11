# AI Debate Partner - Implementation Plan

An adversarial multi-agent debate platform that stress-tests user ideas by simulating a panel of specialized critics (Skeptical VC, Grumpy Tech Lead, UX Purist, Security Auditor) who debate and critique the proposal in real-time, resulting in a structured "Viability Scorecard."

## User Review Required

> [!IMPORTANT]
> **Adversarial Design:** The prompts are engineered to make agents critique *both* the user's idea and *each other's* feedback. This avoids simple echo-chambers.
> **Real-Time Streaming:** The debate will be streamed to the frontend in real-time. We propose using **Server-Sent Events (SSE)** or **WebSockets** so the user can watch the debate unfold like a live chat room.

## Decisions Made

> [!TIP]
> **LLM Provider:** Use Google Gemini API Free Tier (via Google AI Studio).
> * **Reason:** Free tier (15 requests/minute), high reasoning capacity (comparable to GPT-4o/Claude 3.5 Sonnet), no credit card required. Avoids poor performance of small local models and costs of paid APIs.
> * **Backup:** Groq API Free Tier (Llama 3 70B) or OpenRouter Free Models.
>
> **Configuration:** Create local `.env` file in `backend/` directory for API keys (`GEMINI_API_KEY`).

## Proposed Architecture & Tech Stack

We propose a monorepo structure with a frontend and backend to keep development simple and fast for a solo developer.

* **Frontend:** React (TypeScript) + Vite.
  * Sleek, high-end, glassmorphic dark-mode UI ("The Boardroom").
  * Vanilla CSS for custom animations (typing indicators, active agent glowing borders, slide-in reports).
* **Backend:** Node.js + Express (TypeScript).
  * Agent orchestration engine (orchestrates turns, manages conversation state, builds persona prompts).
  * Direct LLM integration (or SDK) with streaming support.

### Folder Structure

We will initialize the project in `D:\Workspace\Projects\AI Debate Partner` with the following structure:

```text
AI Debate Partner/
├── package.json                 # Monorepo workspace config
├── .gitignore
├── README.md
├── backend/                     # Node/Express Service
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── server.ts            # Express server & endpoints
│   │   ├── agents/
│   │   │   ├── engine.ts        # Agent orchestration loop
│   │   │   └── personas.ts      # Agent system prompts (VC, Tech Lead, etc.)
│   │   └── types.ts
├── frontend/                    # Vite + React SPA
│   ├── package.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── Boardroom.tsx    # Interactive debate arena
│   │   │   ├── SetupForm.tsx    # Idea submission & agent selectors
│   │   │   ├── AgentCard.tsx    # Critic visual display
│   │   │   └── Scorecard.tsx    # Final report & charts
│   │   ├── index.css            # Base styles and design tokens
│   │   └── types.ts
```

---

## Proposed Changes & Development Phases

### Phase 1: Workspace Initialization
* Create directories, initialize monorepo `package.json`, and set up TypeScript configs for both frontend and backend.
* Install dependencies (`express`, `cors`, `dotenv`, `openai` for backend; `react`, `lucide-react` for frontend).

### Phase 2: Agent Orchestration Engine (Backend)
* Define agent system prompts in [personas.ts](file:///D:/Workspace/Projects/AI%20Debate%20Partner/backend/src/agents/personas.ts).
* Build the debate flow engine in [engine.ts](file:///D:/Workspace/Projects/AI%20Debate%20Partner/backend/src/agents/engine.ts). It will:
  1. Receive the user's idea and setup.
  2. Run a loop where Agent A responds to the idea -> Agent B critiques Agent A's feedback -> Agent C critiques Agent B -> Agent A synthesizes final thoughts.
  3. Stream the output chunk-by-chunk using Server-Sent Events.

### Phase 3: The Boardroom UI (Frontend)
* Implement design tokens, typography, and base CSS in [index.css](file:///D:/Workspace/Projects/AI%20Debate%20Partner/frontend/src/index.css) using a high-end dark slate/neon palette.
* Build [SetupForm.tsx](file:///D:/Workspace/Projects/AI%20Debate%20Partner/frontend/src/components/SetupForm.tsx) for project entry.
* Build [Boardroom.tsx](file:///D:/Workspace/Projects/AI%20Debate%20Partner/frontend/src/components/Boardroom.tsx) featuring:
  * Animated avatar cards for each agent.
  * Active speaker glow animations.
  * Streaming chat bubbles with markdown support.

### Phase 4: Final Scorecard & Reporting
* Generate a structured Markdown report after the debate finishes.
* Render the report in a responsive split-screen pane with visual risk scores (represented by radial charts or custom bars).

---

## Verification Plan

### Manual Verification
1. Start the backend on `localhost:3001` and frontend on `localhost:5173`.
2. Input a test business idea (e.g., *"Uber for cats"* or *"An AI calendar app"*).
3. Select three agents (VC, Tech Lead, UX Purist) and click **"Begin Debate"**.
4. Verify that:
   * The agents debate each other in real-time (streaming responses visible).
   * Visual indicators shift to highlight the currently active/speaking agent.
   * A final scorecard is rendered with correct categories and grades.
