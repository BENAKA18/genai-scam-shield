# 🛡️ AI Scam Shield

> **AI-powered Scam & Phishing Message Analyzer** — paste any suspicious message and get an instant threat analysis with risk score, red flags, detailed explanation, and recommended actions. Powered by Groq's ultra-fast LLM inference.

![AI Scam Shield](https://img.shields.io/badge/Powered%20by-Groq%20AI-6366f1?style=for-the-badge&logo=lightning)
![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react)
![Flask](https://img.shields.io/badge/Flask-3.1-white?style=for-the-badge&logo=flask)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript)

---

## ✨ Features

- **Instant AI Analysis** — paste any message (email, SMS, social media DM) and get a full threat report in seconds
- **Risk Score Gauge** — animated 0–100 score with color-coded severity
- **Scam Category Detection** — identifies Banking Phishing, Romance Scams, Lottery Scams, Tech Support Scams, and more
- **Red Flags Breakdown** — specific indicators that triggered the alert
- **Detailed Explanation** — plain-English reasoning from the AI
- **Recommended Actions** — step-by-step guidance on what to do
- **PDF Report Export** — download a professional report for any analysis
- **Analysis History** — full history with search, expand, delete, and stats dashboard
- **Dark Glassmorphism UI** — modern dark theme with smooth Framer Motion animations

---

## 🖥️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + Framer Motion |
| Backend | Python + Flask |
| AI | Groq API (`llama-3.3-70b-versatile`) |
| Database | SQLite |
| PDF Export | ReportLab |

---

## 📁 Project Structure

```
ai-scam-shield/
├── backend/
│   ├── app.py              # Flask API (analyze, history, PDF export)
│   ├── requirements.txt    # Python dependencies
│   └── .env.example        # Environment variable template
└── frontend/
    ├── index.html
    ├── vite.config.ts      # Vite config with API proxy
    ├── tailwind.config.js
    └── src/
        ├── App.tsx
        ├── types.ts
        ├── components/
        │   ├── Navbar.tsx
        │   ├── RiskGauge.tsx       # Animated SVG gauge
        │   ├── VerdictBadge.tsx    # Color-coded verdict chip
        │   └── AnalysisReport.tsx  # Full report layout
        └── pages/
            ├── AnalyzePage.tsx     # Main analysis page
            └── HistoryPage.tsx     # History with search & stats
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+
- **Python** 3.10+
- A free **Groq API key** → [console.groq.com](https://console.groq.com)

---

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-scam-shield.git
cd ai-scam-shield
```

### 2. Set up the Backend

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Create your environment file
cp .env.example .env
```

Open `.env` and add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key_here
```

Start the Flask server:

```bash
python app.py
```

The backend runs on **http://localhost:5000**

---

### 3. Set up the Frontend

Open a new terminal:

```bash
cd frontend

# Install Node dependencies
npm install

# Start the dev server
npm run dev
```

The frontend runs on **http://localhost:3000**

> The Vite dev server proxies all `/api` requests to Flask automatically — no CORS issues.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/analyze` | Analyze a message |
| `GET` | `/api/history` | Fetch analysis history |
| `DELETE` | `/api/history` | Clear all history |
| `DELETE` | `/api/history/:id` | Delete a single analysis |
| `GET` | `/api/report/:id` | Download PDF report |

### Example request

```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"message": "Your account has been suspended. Click here to verify: http://fake-bank.com"}'
```

### Example response

```json
{
  "id": 1,
  "risk_score": 92,
  "category": "Banking Phishing",
  "verdict": "Highly Likely Scam",
  "red_flags": [
    "Creates urgency with account suspension threat",
    "Directs to suspicious external URL",
    "Impersonates a financial institution"
  ],
  "explanation": "This message uses classic phishing tactics by threatening account suspension to pressure the recipient into clicking a fraudulent link. The URL does not match any legitimate banking domain.",
  "recommendations": [
    "Do not click the link",
    "Contact your bank through their official website or phone number",
    "Report the message to your bank's fraud team"
  ],
  "created_at": "2026-06-13T16:30:00"
}
```

---

## 📊 Risk Score Interpretation

| Score | Verdict | Color |
|-------|---------|-------|
| 0 – 24 | ✅ Likely Safe | Green |
| 25 – 44 | 🟡 Suspicious | Amber |
| 45 – 74 | 🟠 Likely Scam | Orange |
| 75 – 100 | 🔴 Highly Likely Scam | Red |

---

## 🏗️ Build for Production

### Frontend

```bash
cd frontend
npm run build
# Output in frontend/dist/
```

### Backend (with Gunicorn)

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

---

## 🔐 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | ✅ Yes | Your Groq API key from [console.groq.com](https://console.groq.com) |

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

## 🙏 Acknowledgements

- [Groq](https://groq.com) — ultra-fast LLM inference
- [Meta LLaMA 3.3](https://ai.meta.com/blog/meta-llama-3/) — the underlying language model
- [Lucide Icons](https://lucide.dev) — icon library
- [Framer Motion](https://www.framer.com/motion/) — animations
