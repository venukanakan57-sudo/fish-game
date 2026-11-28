# 🐟 Fish Hunter — Distributed Service Architectures (CIS045-3)

> **A Long Time Ago in a Galaxy Underwater...**
> A Star Wars Aquarium-themed full-stack MERN game built for the CIS045-3 Distributed Service Architectures assessment at the University of Bedfordshire.

---

## 🌌 System Architecture

```
React 19 (Vite)              Express + Node.js             External
┌──────────────┐  REST/JSON  ┌────────────────────┐      ┌──────────────────────────┐
│ Pages        │────────────>│ routes             │      │ Marc Conrad Fish API     │
│ Components   │  cookie JWT │  -> controllers    │      │ (HTTP/HTTPS, JSON/CSV)   │
│ hooks        │<────────────│  -> services ──────┼─────>│ https://marcconrad.com/  │
│ api client   │             │  -> models         │      └──────────────────────────┘
│ socket client│<═Socket.io═>│ socket handlers    │
└──────────────┘  live events│ EventEmitter bus   │      ┌──────────────────────────┐
                             └────────┬───────────┘      │ MongoDB Atlas / Mongoose │
                                      └─────────────────>│ (User, Game, Score)      │
                                                         └──────────────────────────┘
```

---

## 🎯 Four Academic Core Themes

| # | Theme | Implementation |
|---|-------|----------------|
| 1 | **Low Coupling & High Cohesion** | Clean layered architecture: Routes → Controllers → Services → Models. `FishService` adapter fully encapsulates external API integration. |
| 2 | **Event-Driven Programming** | React UI state events, Node.js `EventEmitter` business events (`round:started`, `answer:checked`, `score:updated`), and real-time Socket.io broadcasts (`leaderboard:update`, `player:activity`). |
| 3 | **Interoperability** | Heterogeneous runtime integration: external PHP/Apache Fish API ↔ Node.js Express ↔ React client via standard JSON/REST. CORS configured, error resilience with fallback and retry. |
| 4 | **Virtual Identity** | `bcrypt` salted password hashing, JWT in `httpOnly` + `SameSite=Lax` secure cookies (blocks XSS theft), protected route middleware, guest mode, and per-user score history. |

---

## 🗂️ Project Structure

```
fish-hunter/
├── server/                        # Express + Node.js backend
│   ├── src/
│   │   ├── config/                # db.js (MongoDB + in-memory fallback), env.js
│   │   ├── models/                # User.js, Game.js, Score.js (Mongoose)
│   │   ├── routes/                # auth.routes.js, game.routes.js, leaderboard.routes.js
│   │   ├── controllers/           # auth.ctrl.js, game.ctrl.js, leaderboard.ctrl.js
│   │   ├── services/              # fish.service.js ← Fish API adapter
│   │   │                          # game.service.js, score.service.js
│   │   ├── middleware/            # auth.js (JWT verify), errorHandler.js, rateLimit.js
│   │   ├── events/                # bus.js (EventEmitter), listeners.js
│   │   ├── sockets/               # index.js (Socket.io real-time layer)
│   │   ├── app.js                 # Express app setup
│   │   └── server.js              # HTTP server + Socket.io attach
│   ├── tests/                     # Jest + Supertest API tests (17 tests, 4 suites)
│   ├── .env.example               # Environment template (copy to .env)
│   └── package.json
├── client/                        # React 19 + Vite frontend
│   ├── src/
│   │   ├── api/                   # http.js, authApi.js, gameApi.js, leaderboardApi.js
│   │   ├── hooks/                 # useAuth, useGame, useTimer, useSocket
│   │   ├── context/               # AuthContext.jsx
│   │   ├── components/            # Navbar, PuzzleImage, NumberPad, Timer,
│   │   │                          # ScoreBoard, LivesDisplay, ThemeExplainerModal
│   │   ├── pages/                 # Login, Register, Play, Leaderboard, Profile, ArchitectureDoc
│   │   ├── utils/                 # audio.js (Web Audio API SFX)
│   │   ├── App.jsx
│   │   └── index.css              # Star Wars Aquarium theme (Orbitron, Exo 2 fonts)
│   ├── .env.example               # Environment template (copy to .env)
│   └── package.json
├── docs/
│   ├── references.md              # AI / external code log (required for submission)
│   ├── architecture.md            # Design decisions and alternatives analysis
│   ├── video-script.md            # 10-minute video script
│   └── test-evidence.md           # Test screenshots and evidence
└── material/                      # Course materials (CIS045-3 guidelines)
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MongoDB Atlas account (or use the in-memory fallback for local dev)
- Git

### 1. Clone & Install

```bash
git clone https://github.com/venukanakan57-sudo/fish-game.git
cd fish-game

# Install server dependencies
npm --prefix server install

# Install client dependencies
npm --prefix client install
```

### 2. Configure Environment

```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret

# Client
cp client/.env.example client/.env
# Edit if using a non-default port
```

**`server/.env` variables:**

| Variable | Description |
|----------|-------------|
| `PORT` | Express port (default: `5000`) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Strong random secret for JWT signing |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `24h`) |
| `CLIENT_URL` | React dev server URL (e.g. `http://localhost:5173`) |
| `FISH_API_BASE_URL` | `https://marcconrad.com/uob/fish/api.php` |

### 3. Run

```bash
# Terminal 1 — Start server
npm --prefix server run dev

# Terminal 2 — Start client
npm --prefix client run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🎮 Game Rules

- **10 rounds** per game, **3 lives**
- Each round: a Fish API puzzle image appears — count the fish, pick the digit (0–9)
- **Timer scales with level:** Level 1 (rounds 1–3) = 30s, Level 2 (4–7) = 20s, Level 3 (8–10) = 10s
- **Score formula:** `(100 + remaining_seconds × 10) × multiplier`
  - Streak ≥ 3 → ×1.5, Streak ≥ 5 → ×2.0
- Wrong answer or timeout → lose 1 life + reset streak
- **Hint power-up** (costs 50 pts) → eliminates 3 wrong digits
- Server-side validation — client timer is display only (anti-cheat)

---

## 🧪 Running Tests

```bash
npm --prefix server test
# 17 tests, 4 suites (auth, fish service, game, events)
```

---

## 🔀 Git Branch Strategy

Every feature is developed on a named branch and merged to `main` with `--no-ff`:

| Branch | Feature |
|--------|---------|
| `feature/setup-monorepo` | Vite + Express scaffold, project structure |
| `feature/fish-adapter-service` | Fish API adapter, interoperability layer |
| `feature/virtual-identity-auth` | bcrypt, JWT cookies, auth middleware |
| `feature/game-engine-and-rules` | Game/Score models, round logic, anti-cheat |
| `feature/event-driven-bus-sockets` | EventEmitter bus, Socket.io real-time layer |
| `feature/react-frontend-ui` | Full React SPA with Star Wars Aquarium theme |
| `feature/documentation-and-evidence` | Docs, references log, video script |
| `feature/advanced-mern-polish` | Rate limiting, Web Audio API SFX, polish |
| `feature/final-bugfix-and-env-setup` | useGame.js fix, .env.example, README |

---

## 🛡️ Security Notes

- Passwords hashed with `bcrypt` (10 salt rounds)
- JWT stored in `httpOnly` cookie — JavaScript cannot read it → blocks XSS token theft
- `helmet` middleware sets security headers
- `express-rate-limit` on auth routes (10 req/15 min) and game routes (60 req/min)
- **Solution integer NEVER sent to client** — stored server-side only, compared server-side

---

## 📚 External References

See [`docs/references.md`](docs/references.md) for the full AI and external code attribution log required for academic submission.

---

## 🎓 Academic Submission Checklist

- [x] Game fully uses Marc Conrad Fish API (server-side calls)
- [x] 4 academic themes clearly addressed (see `docs/architecture.md` and in-game Architecture tab)
- [x] Virtual Identity: bcrypt + JWT httpOnly cookies
- [x] Event-Driven: EventEmitter + Socket.io
- [x] Interoperability: JSON/REST across heterogeneous runtimes
- [x] Low Coupling & High Cohesion: layered architecture
- [x] Tests with evidence (Jest + Supertest, 17/17 passing)
- [x] Version control: proper branch-per-feature Git history
- [x] Own voice in video demo
- [x] Code submitted separately from video
- [x] `docs/references.md` with AI/external code log

---

*Built with ❤️ and the Force for CIS045-3 — University of Bedfordshire*
