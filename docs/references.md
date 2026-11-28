# References and External Code Log

**Unit:** CIS045-3 Distributed Service Architectures  
**Coursework:** Unit Assessment 1 (Video Presentation & Supporting Codebase)  
**Academic Year:** 2026-2027 (SEM1)  
**Author:** Student Submission  

---

## 1. Compliance Statement & Academic Integrity

In accordance with the assessment brief for **CIS045-3 Distributed Service Architectures** (specifically lines 73, 85–86 regarding use of third-party scripts, open-source libraries, and generative AI), this document provides a comprehensive log of all external references, software dependencies, architectural patterns, and AI tools utilized during the conception, development, and testing of this project.

All third-party assets and concepts have been critically adapted, synthesized, and integrated into our layered distributed system architecture.

---

## 2. External Web Services & APIs

| Resource Name | Provider / Author | URL / Specification | Purpose & Integration in Code |
| :--- | :--- | :--- | :--- |
| **Fish Game API** | Dr. Marc Conrad (University of Bedfordshire) | `https://marcconrad.com/uob/fish/api.php` | Core third-party puzzle generator consumed by `server/src/services/fish.service.js`. Integrated with both `out=json` and `out=csv` parameters. |
| **Fish Game Documentation** | Dr. Marc Conrad | `https://marcconrad.com/uob/fish/doc.php` | Specification of API parameters (`out`, `base64`) and response schemas. |
| **Sanfoh Image CDN** | Dr. Marc Conrad | `https://www.sanfoh.com/uob/fish/data/...` | Content delivery network hosting puzzle challenge images. |

---

## 3. Coursework Materials & Sample Code Adapted

| Component | Source Reference | Adaptation & Architectural Transformation |
| :--- | :--- | :--- |
| **Java GameServer & GameEngine** | `material/FishGame26/com/perisic/fish/engine/GameServer.java` | The original synchronous Java desktop logic was transformed into a decoupled asynchronous Node.js Express service (`fish.service.js` and `game.service.js`) implementing the Adapter and Facade patterns. |
| **GameGUI & Number Buttons** | `material/FishGame26/com/perisic/fish/peripherals/GameGUI.java` | The original Java Swing desktop GUI was re-architected into a modern, responsive Single Page Application using React 19 (`client/src/components/PuzzleImage.jsx`, `NumberPad.jsx`). |
| **LoginData & Credentials** | `material/FishGame26/com/perisic/fish/peripherals/LoginData.java` | Hardcoded desktop authentication (`Marc / hello26`) was replaced with industry-standard cryptographic Virtual Identity: Bcrypt password hashing (10 salt rounds) and stateless JWT issued via `httpOnly` secure cookies (`server/src/middleware/auth.js`). |

---

## 4. Open-Source Libraries & Frameworks

### 4.1 Backend (`server/package.json`)
- **Express.js (v4.21.2)**: Minimalist web server framework powering our REST API routing.
- **Socket.io (v4.8.1)**: Distributed WebSocket server facilitating real-time leaderboard push notifications and player activity broadcasts.
- **Mongoose (v8.10.0)**: Object Data Modeling (ODM) library for MongoDB Atlas, providing schemas for User, Game, and Score.
- **bcryptjs (v3.0.2)**: Implementation of the Blowfish-based adaptive hashing algorithm for irreversible password hashing.
- **jsonwebtoken (v9.0.2)**: HMAC-SHA256 token signing and verification for session management.
- **cookie-parser (v1.4.7)**: Middleware for parsing and securing HTTP cookies.
- **helmet (v8.0.0)**: HTTP security header middleware protecting against common web vulnerabilities.
- **axios (v1.7.9)**: Promise-based HTTP client used inside `fish.service.js` with configured timeouts.
- **dotenv (v16.4.7)**: Environment variable loader.
- **Jest (v29.7.0) & Supertest (v7.0.0)**: Automated test framework and HTTP assertion harness for unit and integration testing.

### 4.2 Frontend (`client/package.json`)
- **React (v19.3.1) & React-DOM**: Component-based declarative user interface library.
- **Vite (v8.4.0)**: Next-generation frontend build tooling and local development server.
- **React Router DOM (v7.3.0)**: Declarative client-side routing and protected view transitions.
- **Socket.io Client (v4.8.1)**: Client WebSocket adapter subscribing to live broadcast channels.
- **Lucide React (v1.16.0)**: SVG icon component library.
- **Canvas-Confetti (v1.9.4)**: Celebratory animation engine triggered on successful puzzle completions.

---

## 5. Architectural Patterns & References

- **Layered Architecture (N-Tier)**: Fowler, M. (2002) *Patterns of Enterprise Application Architecture*. Addison-Wesley. Separation into Presentation (React), Controller (Waiters), Service (Chefs), and Persistence (Pantry).
- **Adapter & Facade Pattern**: Gamma, E., Helm, R., Johnson, R., and Vlissides, J. (1994) *Design Patterns: Elements of Reusable Object-Oriented Software*. Addison-Wesley. Encapsulating external third-party APIs within `fish.service.js`.
- **Observer / Publish-Subscribe Pattern**: Node.js `events.EventEmitter` core API. Decoupling game domain events from WebSocket push notifications.
- **Stateless Tokens in HttpOnly Cookies**: OWASP Foundation (2024) *Cross-Site Scripting (XSS) Prevention Cheat Sheet*. Recommending HttpOnly cookie flags to prevent script-based token access.

---

## 6. Generative AI Log (Transparence Declaration)

- **AI Tools Used**: Google DeepMind Antigravity Agent (Gemini 3.8 Flash).
- **Scope of Assistance**: Assistance in scaffolding boilerplate file structures, constructing initial Jest test suites, CSS styling rules, and validating Markdown technical documentation.
- **Human Verification & Ownership**: All business logic, scoring formulas, dynamic timer scaling, anti-cheat validation, and architectural justifications were critically reviewed, verified, and tested by the student. The 10-minute presentation video is recorded authentically using the student's own voice.
