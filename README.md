# 🔥 Pitch Crucible: Adversarial AI Boardroom

> Stress-test your startup ideas and technical stacks against a panel of cynical, domain-specific AI critics before spending a dime on code.

Pitch Crucible is a premium, state-of-the-art SaaS application designed for indie hackers, developers, and product builders who ship fast and think harder. It simulates an adversarial corporate boardroom where multiple AI personas—from a skeptical Venture Capitalist to a grumpy Tech Lead—debate the utility, UX, security, and scalability of your project.

---

## ✨ Features

- **🏛️ Multi-Agent Adversarial Debate**: Watch domain experts (Skeptical VC, Grumpy Tech Lead, UX Purist, Security Auditor, and category-specific advisors) stress-test your concept in a dynamic 2-round debate.
- **🎨 Dynamic Domain Mentorship**: The boardroom adapts based on your selected domain (SaaS, Fintech, Social Media, AI/ML, E-Commerce), loading custom industry mentors and marketing analysts.
- **📊 Detailed Scorecard & Summary**: Receive an aggregate viability score (0–100) alongside individual grades for market viability, technical feasibility, user experience, and compliance.
- **🕵️ Key Blindspots & Mitigations**: Get immediate, actionable check-lists detailing hidden risks and step-by-step mitigation paths.
- **🌓 Premium SaaS UI**: Clean dark/light theme, modern typography (Space Grotesk & Inter), micro-animations, neon hover glows, and fully styled Lucide vector icons (zero raw emojis).
- **💾 Local History & Persistence**: Your past audits are saved in local browser storage, allowing you to reload or delete past reports instantly.
- **📝 Export to Markdown**: Export the full courtroom debate transcript, scorecard metrics, and blindspot breakdowns into a clean, GitHub-ready Markdown report.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Premium Custom Vanilla CSS (custom variables, backdrop blur filters, custom animation keyframes)
- **Icons**: Lucide React
- **Build Tooling**: LightningCSS compilation pipeline

### Backend
- **Server**: Node.js + Express + TypeScript
- **AI Engine**: Google Gemini API (`gemini-3.1-flash-lite` model for speed and accuracy)
- **Streaming**: Server-Sent Events (SSE) for real-time live debate generation

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Google Gemini API Key (obtained from [Google AI Studio](https://aistudio.google.com/))

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/DivyaJaviya01/Pitch-Crucible.git
   cd Pitch-Crucible
   ```

2. **Configure Backend Environment**:
   Create a `.env` file in the `backend/` directory:
   ```env
   PORT=3001
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Install dependencies**:
   Run in the root folder:
   ```bash
   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

### Running Locally

You can launch both development servers concurrently:

1. **Start the Backend**:
   ```bash
   cd backend
   npm run dev
   ```
   *Runs by default on `http://localhost:3001`*

2. **Start the Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```
   *Runs by default on `http://localhost:5173`*

---

## 🎯 Boardroom Personas

- **Alistair Sterling (Venture Capitalist)**: Evaluates monetization, TAM, customer acquisition costs, and competitive moats. Sarcastic and business-first.
- **Dave 'Linus' Miller (Grumpy Tech Lead)**: Critiques over-engineering, checks scaling bottlenecks, and gives developer-focused stack advice.
- **Chloe Vance (UX Purist)**: Analyzes user onboarding friction, screen layout patterns, and user journey flow.
- **Marcus Vance (Security Auditor)**: Detects PII leaks, privacy liabilities, compliance pitfalls (GDPR, SOC2), and auth flaws.
- **Domain Experts**: Dynamic mentors customized per domain category to review operational viability.

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.
