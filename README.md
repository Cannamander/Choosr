<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind-3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Supabase-2-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/OpenRouter-AI-FF6B00?style=for-the-badge" alt="OpenRouter" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License" />
</p>

# 🧠 Decision Fatigue Reducer

> **AI-enhanced web app** that helps you make quick decisions when you're stuck. Get personalized recommendations based on your preferences and past behavior—less overthinking, more doing.

---

## 📋 Project Overview

| Area | What it does |
|------|----------------|
| 🔐 **Auth & profiles** | Log in with email, Google, or Apple (Supabase Auth). Preferences and past decisions sync across devices. |
| 📂 **Decision categories** | Seven core categories that adapt to how you use the app. |
| 🤖 **AI recommendations** | OpenRouter powers dynamic, context-aware suggestions. |
| 🔄 **Feedback loop** | Your choices are logged to make future recommendations smarter. |

---

## 🛠 Tech Stack

| Layer | Tech | Role |
|-------|------|------|
| **Frontend** | React, Tailwind CSS, React Router, React Icons | UI and navigation |
| **State** | Zustand | Global state |
| **Backend** | Express, Supabase, Node-Fetch | API, auth, DB, and OpenRouter calls |
| **AI** | OpenRouter | Recommendations |
| **Hosting** | Vercel, Supabase | Deploy and backend services |

---

## ✨ Features

- **🔑 User auth & profile** — Sign up / log in (email, Google, Apple). View and update preferences.
- **🎯 Decisions & recommendations** — Get suggestions by category. Selections are saved to improve future suggestions.
- **🖥 UI flow** — Landing → “Stuck? Let’s decide” → category picker → decision screen → learning from your choices.

---

## 🚀 Development Setup

### Prerequisites

- **Node.js & npm** installed
- **Supabase** account for backend

### Installation

1. **Clone the repo**
   ```bash
   git clone https://github.com/yourusername/decision-fatigue-reducer.git
   cd decision-fatigue-reducer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a project at [Supabase](https://supabase.com).
   - Configure auth and database per project needs.

4. **Environment variables**
   - Copy `.env.example` → `.env` in the project root.
   - Fill in (and **never commit** `.env`):
     ```env
     OPENROUTER_API_KEY=your_openrouter_api_key
     VITE_SUPABASE_URL=your_supabase_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

5. **Run the app**
   - **Dev (Vite):**
     ```bash
     npm run dev
     ```
   - **Build:**
     ```bash
     npm run build
     ```
   - **Preview:**
     ```bash
     npm run serve
     ```

6. **Run the API server**
   ```bash
   node server.js
   ```

---

## 🌐 Deployment (Vercel)

1. **Connect** — Push to GitHub and connect the repo to Vercel.
2. **Env vars** — In Vercel, set `OPENROUTER_API_KEY`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`.
3. **Deploy** — Vercel deploys on push to the connected branch.

---

## 📡 API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/auth/signup` | Create account |
| `POST` | `/auth/login` | Log in |
| `GET`  | `/user/preferences` | Get preferences |
| `POST` | `/user/preferences` | Update preferences |
| `POST` | `/api/chat` | Send message to OpenRouter, get AI reply |

---

## 🔄 Data Flow

- **User** → UI (categories & choices) → **OpenRouter** for suggestions.
- **Selections** → Stored (Supabase) → Used to refine future recommendations.

---

## 🏗 Supabase Setup

1. **Create project** — New project in Supabase; copy API URL and `anon` key.
2. **Auth** — Enable the sign-in methods you need (e.g. email).
3. **React** — Use the Supabase client in the app for auth and data.

---

## 🤝 Contributing

Contributions are welcome: fork, change, and open a pull request.

---

## 📄 License

MIT License.
