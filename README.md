# Fish Hunter - Distributed Service Architectures (CIS045-3)

A full-stack, distributed web game built for the **CIS045-3 Distributed Service Architectures** assessment at the University of Bedfordshire.

## 🐟 System Architecture Overview

The system interfaces with the third-party **Fish Game API** (`https://marcconrad.com/uob/fish/api.php`) created by Dr Marc Conrad.

```
 React 19 (Vite)              Express + Node.js             External
┌──────────────┐  REST/JSON  ┌────────────────────┐      ┌─────────────────────────┐
│ Pages        │────────────>│ routes             │      │ Marc Conrad Fish API    │
│ Components   │  cookie JWT │  -> controllers    │      │ (HTTP/HTTPS, JSON/CSV)  │
│ hooks        │<────────────│  -> services ──────┼─────>│ https://marcconrad.com/ │
│ api client   │             │  -> models         │      └─────────────────────────┘
│ socket client│<═Socket.io═>│ socket handlers    │
└──────────────┘  live events│ EventEmitter bus   │      ┌─────────────────────────┐
                             └────────┬───────────┘      │ MongoDB Atlas / Mongoose│
                                      └─────────────────>│ (User, Game, Score)     │
                                                         └─────────────────────────┘
```

## 🎯 The Four Academic Core Themes
1. **Low Coupling & High Cohesion**: Clean layered architecture (Routes -> Controllers -> Services -> Models). The `FishService` adapter completely encapsulates external API integration.
2. **Event-Driven Programming**: React UI state events, Node.js `EventEmitter` business events (`round:started`, `answer:checked`, `score:updated`), and real-time Socket.io broadcast events (`leaderboard:update`, `player:activity`).
3. **Interoperability**: Heterogeneous runtime integration between external PHP/Apache service, Node.js Express server, and modern React client using standard JSON/REST protocols, with error resilience and fallback mechanisms.
4. **Virtual Identity**: Secure authentication with `bcrypt` salted password hashing, JWT transmission in `httpOnly` + `SameSite=Strict` secure cookies to prevent XSS attacks, protected route middleware, guest mode, and per-user historical records.
