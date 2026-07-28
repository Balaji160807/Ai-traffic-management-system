# 🚦 AI Traffic Management System

A full-stack, real-time AI-powered traffic management platform for Salem City, Tamil Nadu.
Built with React, Node.js, Express, Socket.IO, and Claude AI (ARIA).

---

## 🗂 Project Structure

```
ai-traffic-system/
├── backend/
│   ├── server.js          # Express + Socket.IO server
│   ├── trafficEngine.js   # AI simulation & signal optimization
│   ├── package.json
│   └── .env               # ← Put your API key here
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js
    │   ├── index.js / index.css
    │   ├── context/
    │   │   └── TrafficContext.js   # WebSocket state
    │   ├── components/
    │   │   ├── Header.js
    │   │   └── Notifications.js
    │   └── pages/
    │       ├── Dashboard.js
    │       ├── LiveMap.js
    │       ├── Incidents.js
    │       ├── Analytics.js
    │       └── AIChat.js
    └── package.json
```

---

## ⚙️ Prerequisites

Make sure these are installed on your machine:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | (comes with Node.js) |
| VS Code | Latest | https://code.visualstudio.com |
| Git | Any | https://git-scm.com |

---

## 🚀 Step-by-Step Setup in VS Code

### Step 1 — Open the Project

```bash
# Open VS Code in the project folder
code ai-traffic-system
```

Or open VS Code → File → Open Folder → select `ai-traffic-system`

---

### Step 2 — Add Your Anthropic API Key

1. Open `backend/.env`
2. Replace `your_anthropic_api_key_here` with your actual key:

```env
PORT=5000
NODE_ENV=development
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxx
```

> **Get your key:** https://console.anthropic.com → API Keys → Create Key

---

### Step 3 — Install Backend Dependencies

Open the **VS Code Integrated Terminal** (`Ctrl+`` ` `` or Terminal → New Terminal):

```bash
cd backend
npm install
```

Expected output: installs express, socket.io, cors, dotenv, uuid, nodemon

---

### Step 4 — Install Frontend Dependencies

Open a **second terminal** (click the `+` icon in the terminal panel):

```bash
cd frontend
npm install
```

Expected output: installs react, recharts, lucide-react, socket.io-client (~2-3 minutes)

---

### Step 5 — Start the Backend Server

In the **first terminal** (backend folder):

```bash
npm run dev
```

You should see:
```
🚦 AI Traffic Management Server running on http://localhost:5000
📡 WebSocket ready for real-time streaming
🤖 ARIA AI assistant connected
```

---

### Step 6 — Start the Frontend

In the **second terminal** (frontend folder):

```bash
npm start
```

The browser will auto-open at **http://localhost:3000** 🎉

---

## 🎛 Features

| Page | Description |
|------|-------------|
| **Dashboard** | Live KPIs, congestion chart, intersection status, AI decisions |
| **Live Map** | SVG city grid with real-time density, signal phases, incidents |
| **Incidents** | Full incident log with severity filtering, AI-assisted routing |
| **Analytics** | Bar charts, radar charts, historical trends |
| **ARIA AI Chat** | Conversational AI with full live traffic context |

---

## 🔌 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/traffic/state` | Full traffic snapshot |
| GET | `/api/traffic/intersections` | Intersection metadata |
| POST | `/api/traffic/incident` | Trigger a random incident |
| PATCH | `/api/traffic/intersections/:id/toggle-ai` | Toggle AI control |
| POST | `/api/ai/chat` | ARIA AI chat (requires API key) |

## 📡 WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `traffic:state` | Server → Client | Full state broadcast every 2s |
| `request:state` | Client → Server | Request immediate state |
| `toggle:ai` | Client → Server | Toggle AI on intersection |
| `trigger:incident` | Client → Server | Simulate an incident |

---

## 🛠 Troubleshooting

**Port already in use:**
```bash
# Kill process on port 5000
npx kill-port 5000
# Then restart: npm run dev
```

**Frontend can't connect to backend:**
- Ensure backend is running on port 5000
- Check `frontend/package.json` has `"proxy": "http://localhost:5000"`

**ARIA AI not responding:**
- Verify `ANTHROPIC_API_KEY` in `backend/.env`
- Test: `curl http://localhost:5000/api/health`

**npm install fails:**
```bash
npm install --legacy-peer-deps
```

---

## 📦 Tech Stack

**Backend:** Node.js, Express, Socket.IO, Anthropic Claude API  
**Frontend:** React 18, Recharts, Socket.IO Client  
**Fonts:** Rajdhani, Share Tech Mono, Exo 2 (Google Fonts)  
**Design:** Custom CSS with CSS variables, dark cyberpunk theme

---

## 🎨 Customization

- **Add intersections:** Edit `INTERSECTIONS` array in `backend/trafficEngine.js`
- **Change city:** Update intersection names and coordinates
- **Adjust simulation speed:** Change the `setInterval` delay in `server.js` (default: 2000ms)
- **Modify AI behavior:** Edit the system prompt in the `/api/ai/chat` route
