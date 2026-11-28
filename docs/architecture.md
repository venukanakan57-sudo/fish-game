# Distributed Service Architecture & Technical Specification

**Unit:** CIS045-3 Distributed Service Architectures  
**Level:** Undergraduate (UG)  
**System:** Fish Hunter Distributed Game Application  
**Assessment:** Video Reflection & Codebase Artefact (Grade A+ Specification)  

---

## 1. Executive Summary & System Overview

Fish Hunter is a full-stack, distributed web-based game application designed to meet and exceed the first-class (70%+) grading criteria for Unit CIS045-3. The system interfaces with an external third-party web service—the **Fish Game API** (`https://marcconrad.com/uob/fish/api.php`) created by Dr. Marc Conrad—to provide dynamic, visual math puzzles.

The primary architectural goal of this project is to embody four core computer science paradigms:
1. **Software Design Principles**: Low Coupling & High Cohesion across multi-tiered layers.
2. **Event-Driven Programming**: React UI state hooks, Node.js `EventEmitter` business decoupling, and bidirectional Socket.io WebSockets.
3. **Interoperability**: Heterogeneous runtime integration between PHP/Apache, Node.js/Express, and React/Vite, featuring data format translation (JSON & CSV) and fault-tolerant fallbacks.
4. **Virtual Identity**: Cryptographic authentication using salted Bcrypt hashing and XSS-immune JSON Web Tokens transmitted via `httpOnly` secure cookies.

---

## 2. System Architecture & Topology

```
 React 19 Client (SPA)           Node.js Express Server               External Web Service
┌───────────────────────┐       ┌────────────────────────┐         ┌───────────────────────────┐
│ • Pages (Play, Profile)│  REST │ • routes/ (URIs)       │  HTTP   │ Marc Conrad Fish Game API │
│ • Components (NumberPad)├──────>│ • controllers/ (HTTP)  │  JSON   │ (PHP on Apache Server)    │
│ • hooks/ (useGame)    │  JSON │ • services/ (Business) ┼────────>│ https://marcconrad.com/   │
│ • Socket.io Client    │<══════│ • sockets/ (Socket.io) │  CSV    │ Payload: Image & Solution │
└───────────────────────┘ live  │ • events/ (EventBus)   │         └───────────────────────────┘
                          events│ • models/ (User, Game) │
                                └───────────┬────────────┘
                                            │ Mongoose ODM
                                            ▼
                                ┌────────────────────────┐
                                │ MongoDB Atlas Database │
                                │ (Users, Games, Scores) │
                                └────────────────────────┘
```

---

## 3. The Restaurant Analogy

To intuitively communicate the separation of concerns (Theme 1), the system mirrors a structured restaurant:

```
  Dining Room               Waiters                     Chefs                       Pantry
┌─────────────┐       ┌─────────────────┐       ┌────────────────────┐       ┌──────────────────┐
│ React (Vite)│<═════>│ Express         │<═════>│ Domain Services    │<═════>│ MongoDB Atlas    │
│ Client SPA  │       │ Controllers     │       │ (fish, game, score)│       │ (User, Game, etc)│
└─────────────┘       └─────────────────┘       └────────────────────┘       └──────────────────┘
Customer View         Takes Orders Only         Prepares Recipes             Stores Raw Goods
```

- **The Dining Room (React Client)**: Focuses exclusively on presentation, displaying visual puzzles, receiving user clicks, and providing immediate sensory feedback.
- **The Waiters (Express Controllers)**: Receive incoming HTTP requests, perform initial boundary validation, invoke the appropriate kitchen service, and return standard HTTP response envelopes. **The waiter never cooks.**
- **The Chefs (Domain Services)**: Execute core business logic (calculating time bonuses, checking answer accuracy, translating external API payloads). **The chef never speaks directly with the customer.**
- **The Pantry (MongoDB Models)**: Organizes and persists raw records (user profiles, active game sessions, high scores).

---

## 4. In-Depth Reflection on the Four Academic Themes

### Theme 1: Software Design Principles (Low Coupling & High Cohesion)

#### Architectural Realization:
- **High Cohesion**: Every component has a singular, unambiguous purpose. `fish.service.js` is solely responsible for external web service translation; `auth.ctrl.js` handles only authentication endpoints; `NumberPad.jsx` manages only digit input presentation.
- **Low Coupling via the Adapter & Facade Pattern**: The external Fish API endpoint, format, and network quirks are encapsulated entirely inside `fish.service.js`. If Dr. Marc Conrad updates the API schema or URL tomorrow, **not a single controller, model, route, or React component needs to be touched**.
- **Frontend Cohesion**: Clean division into `api/` (data transportation), `context/` & `hooks/` (state and logic), and `components/` (pure UI rendering).

#### Critical Justification & Alternative Chosen:
> **"I chose a Modular Layered Architecture over a Microservices Architecture because..."**  
> While a microservices pattern (e.g. separate Auth Service, Game Engine Service, and Leaderboard Service communicating via gRPC or message brokers) provides independent deployability, it introduces significant network serialization overhead, distributed transaction complexity, and network partition hazards. For this interactive game, a modular layered architecture guarantees zero-latency, in-process event dispatching and atomic database consistency while maintaining strict logical decoupling between layers.

---

### Theme 2: Event-Driven Programming

#### Architectural Realization:
The system orchestrates events across three distinct architectural boundaries:
1. **UI Presentation Events**: React event listeners capture button clicks on the number pad (digits 0–9), keyboard events (`keydown`), and timer tick intervals within `useTimer.js`.
2. **Server-Side Domain Event Bus**: The Node.js `EventEmitter` (`server/src/events/bus.js`) completely decouples answer checking from auxiliary side effects:
   - `round:started`: Triggers round logging and timer synchronization.
   - `answer:checked`: Evaluates correctness and emits streak updates.
   - `score:updated`: Fires score calculations and user profile increments.
   - `game:completed`: Downstream listeners persist final scores and trigger WebSocket broadcasts.
3. **Distributed Network Events (WebSockets)**: Socket.io bridges server events to all connected clients:
   - `leaderboard:update`: Emitted to all active browser sessions whenever any player completes a game or sets a new record.
   - `player:activity`: Streams live ticker events (e.g., *"Captain Nemo scored 450 points on Round 5!"*).

#### Critical Justification & Alternative Chosen:
> **"I chose Push-based WebSockets over Client HTTP Polling because..."**  
> Traditional client polling (either short-polling every 2 seconds or long-polling) creates massive redundant HTTP request headers, keeps server connection threads occupied, and introduces artificial latency between score updates. WebSockets maintain a persistent, lightweight TCP duplex connection, enabling immediate sub-millisecond leaderboard pushes with negligible network bandwidth.

---

### Theme 3: Interoperability

#### Architectural Realization:
- **Heterogeneous Runtime Interoperability**: The Node.js Express server interfaces seamlessly with Dr. Marc Conrad's external PHP web service hosted on an Apache web server (`https://marcconrad.com/uob/fish/api.php`).
- **Multi-Format Protocol Translation**: Our `fish.service.js` adapter supports both JSON (`out=json`) and CSV (`out=csv`) payloads, safely translating remote string data into strongly typed internal integer representations.
- **Fault-Tolerant Fallback Resilience**: Network requests to the external server are wrapped in an Axios instance with a 4.5-second timeout. If the external university server experiences network partitions or downtime, our adapter automatically serves deterministic fallback puzzle challenges from a verified local catalog, guaranteeing 100% game uptime.
- **Critical Anti-Cheat Architecture**: **The Node server calls the Fish API, not the browser**. The external API returns `{ question: "...", fish: 3 }`. The server extracts and securely stores `fish: 3` in the backend database and strips the answer before forwarding only the image URL to the browser. This eliminates client-side "Inspect Element" cheating and overcomes Cross-Origin Resource Sharing (CORS) restrictions.

#### Critical Justification & Alternative Chosen:
> **"I chose a Server-Side API Adapter over Direct Client-Side Browser Calls because..."**  
> Direct client-to-API calls would leak the hidden solution in the browser's Network tab, allowing users to trivially inspect the JSON payload and cheat. Furthermore, direct browser calls would expose the application to third-party CORS limitations, mixed-content browser warnings (HTTP vs HTTPS), and lack of fallback caching when the third-party service is offline.

---

### Theme 4: Virtual Identity & Security

#### Architectural Realization:
- **Cryptographic Password Hashing**: Passwords submitted during registration are salted and hashed using `bcryptjs` with 10 salt rounds before being stored. Plaintext passwords are never saved and are stripped from all JSON responses.
- **XSS-Immune Session Tokens**: User sessions are established using JSON Web Tokens (JWT) signed with a backend HMAC-SHA256 secret. The token is transmitted inside an `httpOnly`, `SameSite=Lax`, `secure` cookie. Because `httpOnly` cookies are inaccessible to client-side JavaScript (`document.cookie`), the system is completely immune to token theft via Cross-Site Scripting (XSS).
- **Identity & Role Distinction**: The application cleanly distinguishes between:
  - **Guest Adventurers**: Can immediately play the game without logging in, but scores are temporary.
  - **Authenticated Virtual Identities**: Benefit from protected routes, verified user profiles, permanent leaderboard rankings, and personal expedition history tables.

#### Critical Justification & Alternative Chosen:
> **"I chose JWT in HttpOnly Cookies over LocalStorage JWT and Stateful Sessions because..."**  
> Storing JWTs in browser `localStorage` or `sessionStorage` leaves tokens vulnerable to XSS extraction scripts. Stateful server sessions (using session IDs stored in Redis or server RAM) introduce distributed session replication hurdles. Placing JWTs inside `httpOnly` cookies achieves the best of both worlds: stateless horizontal scalability without compromising client-side credential security.

---

## 5. RESTful API Endpoint Specification

| Method | Endpoint | Auth | Purpose | Response Payload |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create new user account | `{ success: true, user, token }` + Sets httpOnly cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user credentials | `{ success: true, user, token }` + Sets httpOnly cookie |
| `POST` | `/api/auth/logout` | Protected | Invalidate active session | `{ success: true }` + Clears cookie |
| `GET` | `/api/auth/me` | Protected | Retrieve authenticated user profile | `{ success: true, user }` |
| `POST` | `/api/game/start` | Optional | Initialize a new 10-round game session | `{ success: true, game }` |
| `GET` | `/api/game/round` | Optional | Retrieve current puzzle challenge (image only) | `{ success: true, round: { imageUrl, timeLimit } }` |
| `POST` | `/api/game/answer` | Optional | Submit answer digit (0–9) & validate against solution | `{ success: true, roundResult, gameState }` |
| `POST` | `/api/game/hint` | Optional | Spend 50 pts to eliminate 3 wrong choices | `{ success: true, eliminatedDigits, currentScore }` |
| `GET` | `/api/leaderboard` | Public | Fetch top 10 global player rankings | `{ success: true, count, leaderboard }` |
| `GET` | `/api/users/me/history`| Protected | Fetch personal game history for current user | `{ success: true, history: [...] }` |
