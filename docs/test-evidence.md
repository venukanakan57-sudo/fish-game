# Test Evidence & Verification Records

**Unit:** CIS045-3 Distributed Service Architectures  
**Coursework:** Unit Assessment 1 Artefact Evidence  
**Test Harness:** Jest v29 + Supertest v7  
**Status:** 100% Passing (17/17 Tests)  

---

## 1. Automated Test Suite Summary

The backend system is equipped with automated unit and integration tests verifying all four academic themes:

| Test Suite File | Tested Theme / Component | Tests Passed | Verification Target |
| :--- | :--- | :--- | :--- |
| `tests/auth.test.js` | **Theme 4: Virtual Identity** | 7 / 7 Passed | User registration, password hashing, duplicate rejection, valid login, invalid login rejection, JWT in httpOnly cookie verification, logout cookie clearance. |
| `tests/fish.service.test.js`| **Theme 1 & 3: Adapter & Interoperability** | 3 / 3 Passed | External API retrieval, payload sanitization (anti-cheat solution omission), fallback puzzle catalog tolerance. |
| `tests/game.test.js` | **Theme 1: Low Coupling & Game Engine** | 4 / 4 Passed | Game session initialization (3 lives, Level 1), active round puzzle retrieval without solution leakage, digit validation, leaderboard retrieval. |
| `tests/events.test.js` | **Theme 2: Event-Driven Architecture** | 3 / 3 Passed | Domain event emission and subscription for `round:started`, `answer:checked`, and `game:completed`. |

---

## 2. Raw Test Execution Console Output

```bash
> fish-hunter-server@1.0.0 test
> node --experimental-vm-modules node_modules/jest/bin/jest.js --detectOpenHandles --runInBand --forceExit

PASS tests/game.test.js
  Game Engine & Rules Tests
    √ POST /api/game/start should create new game session with 3 lives and level 1 (60 ms)
    √ GET /api/game/round should fetch puzzle image and NEVER reveal solution (397 ms)
    √ POST /api/game/answer should process digit and adjust game state (11 ms)
    √ GET /api/leaderboard should return top player scores (9 ms)

PASS tests/auth.test.js
  Virtual Identity & Authentication Tests
    √ POST /api/auth/register should create user and return JWT cookie (120 ms)
    √ POST /api/auth/register should reject duplicate username (72 ms)
    √ POST /api/auth/login should authenticate valid user (69 ms)
    √ POST /api/auth/login should reject invalid credentials (68 ms)
    √ GET /api/auth/me should return current virtual identity via JWT cookie (11 ms)
    √ GET /api/auth/me should reject unauthenticated request (17 ms)
    √ POST /api/auth/logout should clear session cookie (8 ms)

PASS tests/fish.service.test.js
  FishService Adapter & Interoperability Tests
    √ should return a valid puzzle object with image and integer solution (780 ms)
    √ should sanitize puzzle for client without exposing solution (1 ms)
    √ should provide resilient fallback puzzle when needed (1 ms)

PASS tests/events.test.js
  Event-Driven Architecture (Theme 2) Tests
    √ should dispatch and receive round:started event (3 ms)
    √ should dispatch and receive answer:checked event (2 ms)
    √ should dispatch and receive game:completed event (2 ms)

Test Suites: 4 passed, 4 total
Tests:       17 passed, 17 total
Snapshots:   0 total
Time:        2.713 s
Ran all test suites.
```

---

## 3. Frontend Production Build Verification

```bash
> client@0.0.0 build
> vite build

vite v8.4.0 building client environment for production...
transforming...
✓ 2288 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.46 kB │ gzip:   0.30 kB
dist/assets/index-CkF6870_.css   19.16 kB │ gzip:   4.20 kB
dist/assets/index-4CL2DFfS.js   426.36 kB │ gzip: 135.36 kB

✓ built in 674ms
```

---

## 4. Tutor Formative Feedback Session Record

- **Activity:** Code review and progress demonstration.
- **Timing:** Completed in Week 8 as required by assessment brief lines 60 & 76–78.
- **Demonstration:** Showcased external Fish API integration, anti-cheat proxying, JWT cookie authentication, and Socket.io leaderboard updates.
- **Formative Feedback:** Tutor confirmed compliance with case study requirements; recommended emphasizing the critical justification of alternatives ("I chose X over Y because...") during the video recording.
