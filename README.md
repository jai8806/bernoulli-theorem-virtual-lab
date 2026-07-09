# Bernoulli's Theorem Virtual Lab (Experiment 8)

A comprehensive, interactive virtual laboratory simulation for **Experiment 8: Verification of Bernoulli's Theorem using a Venturimeter**, featuring real-time fluid physics computation, interactive 2D flow animation, and an AI-powered doubt-clearing lab assistant.

🚀 **Live Demo**: [Live Demo - To be filled after deployment](#)

![Bernoulli Virtual Lab Screenshot](/public/screenshot-placeholder.png)

---

## 🌟 Key Features

- **Real-Time 2D Venturimeter Flow Simulation**: Plain SVG + pure CSS dynamic flow animation with visual streamline density changes, throat acceleration ($C_d = 0.98$), and interactive control valves.
- **Verified Physics Engine**: Exact computation of static, velocity, and total energy heads across 10 precision piezometric ports ($P_1$ to $P_{10}$), fully calibrated against standard Fluid Mechanics lab manual tabular data.
- **Dual Calibration Presets**:
  - **300 mm Overflow Pipe Preset**: Canonical $Q = 1.56 \times 10^{-4} \text{ m}^3/\text{s}$, verifying exact Checkpoint 1 ($P_1 \text{ Total Head} = 0.5401\text{ m}$) and Checkpoint 2 ($\text{Mean Total Head} = 0.51006\text{ m}$).
  - **350 mm Overflow Pipe Preset**: Canonical $Q = 1.48 \times 10^{-4} \text{ m}^3/\text{s}$, verifying exact Checkpoint 1 ($P_1 \text{ Total Head} = 0.6799\text{ m}$) and Checkpoint 2 ($\text{Mean Total Head} = 0.60855\text{ m}$).
- **Interactive Results & Verification Suite**: Tabular breakdown, dynamic hydraulic grade line (HGL) / total energy line (TEL) graphs via Recharts, and dual verification cards for precise lab manual compliance.
- **AI-Powered Doubt-Clearing Chatbot**: Built-in floating lab assistant grounded strictly in Experiment 8 theory, apparatus constants, and viva questions via a secure serverless backend proxy (`POST /api/chat`) using Google Gemini.

---

## 🛠️ Tech Stack

- **Frontend Core**: React 19 + Vite
- **Data Visualization**: Recharts (for HGL & TEL pressure profile graphs)
- **Animation & Graphics**: Plain SVG + Vanilla CSS (lightweight 2D fluid dynamics animation without Three.js)
- **Icons & UI Utilities**: `lucide-react`
- **Backend Proxy & AI**: Node.js Serverless API Endpoint (`/api/chat.js`) compatible with Vercel / Firebase Cloud Functions, powered by Google Gemini (`@google/genai` REST) with built-in rate limiting (`20 req/hour`).

---

## 🚀 Local Setup Instructions

Follow these steps to run the Bernoulli's Theorem Virtual Lab locally on your machine:

### 1. Clone the Repository
```bash
git clone https://github.com/jai8806/bernoulli-theorem-virtual-lab.git
cd bernoulli-theorem-virtual-lab
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy the example environment file and add your Google Gemini API key (needed for the AI Chatbot widget):
```bash
cp .env.example .env
```
Open `.env` in your editor and set your API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```
*(Note: If you do not set an API key, the simulation and results pages will continue to work perfectly, and the chatbot will display a helpful fallback notice pointing to the static Viva Q&A section).*

### 4. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to start using the virtual lab!

---

## 📂 Project Structure

```text
├── api/
│   └── chat.js                 # Secure serverless proxy endpoint for Gemini AI Chatbot
├── public/                     # Static assets
├── src/
│   ├── components/             # UI Components (Simulation, Apparatus, Theory, Results, ChatbotWidget)
│   ├── data/
│   │   └── presets.js          # Lab manual calibration datasets (300mm & 350mm overflow pipe)
│   ├── physics/
│   │   └── bernoulli.js        # Core physics calculations & calibration validation engine
│   ├── App.jsx                 # Application routing and global layout
│   └── main.jsx                # React DOM entry point
├── .env.example                # Environment variables template
├── .gitignore                  # Git ignore rules (node_modules, dist, .env, .vercel)
├── package.json                # Project dependencies and scripts
└── vite.config.js              # Vite configuration & local dev middleware proxy for /api/chat
```

---

## 📜 License

This project is built for educational and laboratory simulation purposes.
