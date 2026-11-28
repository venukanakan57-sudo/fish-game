import React from 'react';
import { Layers, Zap, Globe, Shield, Utensils, Database, ArrowRight, Code } from 'lucide-react';

export const ArchitectureDocPage = () => {
  return (
    <div className="doc-page-container">
      <div className="doc-hero glass-card">
        <h1>Distributed Service Architecture</h1>
        <p className="doc-subtitle">Unit CIS045-3 Assessment Technical Blueprint &amp; Reflection</p>
      </div>

      {/* RESTAURANT ANALOGY */}
      <div className="doc-card glass-card">
        <div className="doc-card-header">
          <Utensils className="text-cyan" size={24} />
          <h2>The Restaurant Analogy (Low Coupling &amp; High Cohesion)</h2>
        </div>
        <p>
          To clearly understand the separation of concerns across our distributed software stack, consider a fine-dining restaurant:
        </p>

        <div className="analogy-grid">
          <div className="analogy-card">
            <h4>🍽️ Dining Room</h4>
            <p className="analogy-role"><strong>React 19 (Vite)</strong></p>
            <p>The visual presentation layer where customers interact, order, and view their meal.</p>
          </div>
          <div className="analogy-card">
            <h4>🤵 Waiter</h4>
            <p className="analogy-role"><strong>Express Controllers</strong></p>
            <p>Receives orders from the dining room, validates basic table requests, and serves meals. The waiter <em>never cooks</em>.</p>
          </div>
          <div className="analogy-card">
            <h4>👨‍🍳 Chef</h4>
            <p className="analogy-role"><strong>Domain Services</strong></p>
            <p>Executes complex recipes, calculates scores, and transforms raw fish ingredients. The chef <em>never talks to customers directly</em>.</p>
          </div>
          <div className="analogy-card">
            <h4>🥫 Pantry</h4>
            <p className="analogy-role"><strong>MongoDB / Mongoose</strong></p>
            <p>Where recipes, ingredients, and logs are stored persistently. Services fetch raw data from here.</p>
          </div>
        </div>
      </div>

      {/* THE 4 THEMES */}
      <div className="doc-card glass-card">
        <div className="doc-card-header">
          <Layers className="text-cyan" size={24} />
          <h2>The Four Core Academic Themes</h2>
        </div>

        <div className="themes-grid">
          <div className="theme-card">
            <div className="theme-card-title">
              <Layers size={18} className="text-cyan" />
              <h3>1. Low Coupling, High Cohesion</h3>
            </div>
            <ul>
              <li><strong>Layered Separation:</strong> Routes &rarr; Controllers &rarr; Services &rarr; Models.</li>
              <li><strong>Adapter Pattern:</strong> <code>FishService</code> isolates external third-party API changes.</li>
              <li><strong>Alternative Justified:</strong> Layered Monolith vs. Microservices (Auth vs Game service). Monolith minimizes network latency and distributed state hazards for this workload.</li>
            </ul>
          </div>

          <div className="theme-card">
            <div className="theme-card-title">
              <Zap size={18} className="text-coral" />
              <h3>2. Event-Driven Architecture</h3>
            </div>
            <ul>
              <li><strong>UI Events:</strong> Digit clicks, keyboard strokes, countdown tick subscriptions.</li>
              <li><strong>Server Events:</strong> Node <code>EventEmitter</code> (<code>round:started</code>, <code>answer:checked</code>, <code>score:updated</code>, <code>game:completed</code>).</li>
              <li><strong>WebSocket Broadcasts:</strong> Socket.io <code>leaderboard:update</code> pushed live to all connected browsers.</li>
              <li><strong>Alternative Justified:</strong> Push WebSockets vs. Client HTTP Polling. Eliminates redundant HTTP polling overhead.</li>
            </ul>
          </div>

          <div className="theme-card">
            <div className="theme-card-title">
              <Globe size={18} className="text-cyan" />
              <h3>3. Interoperability</h3>
            </div>
            <ul>
              <li><strong>Heterogeneous Systems:</strong> Node.js server interoperating with Dr. Marc Conrad's external PHP service on Apache.</li>
              <li><strong>Data Translation:</strong> Translates external JSON and CSV formats into internal domain models.</li>
              <li><strong>Resilience &amp; Anti-Cheat:</strong> Node server strips solution before replying to client; resilient fallback puzzle catalog provides high availability if external API times out.</li>
              <li><strong>Alternative Justified:</strong> Server-Side Proxy vs. Direct Browser Calls. Prevents CORS failures and inspect-element cheating.</li>
            </ul>
          </div>

          <div className="theme-card">
            <div className="theme-card-title">
              <Shield size={18} className="text-coral" />
              <h3>4. Virtual Identity &amp; Security</h3>
            </div>
            <ul>
              <li><strong>Password Security:</strong> Salted Bcrypt hashing with 10 salt rounds.</li>
              <li><strong>XSS Immunity:</strong> Signed JWT transmitted in <code>httpOnly</code> secure cookies. <code>document.cookie</code> cannot read it.</li>
              <li><strong>Identity Distinction:</strong> Guest Adventurers vs. Authenticated Virtual Identities with persistent profiles.</li>
              <li><strong>Alternative Justified:</strong> JWT in httpOnly Cookie vs. LocalStorage JWT vs. Server Sessions with Redis.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* ARCHITECTURE DIAGRAM */}
      <div className="doc-card glass-card">
        <div className="doc-card-header">
          <Code className="text-cyan" size={24} />
          <h2>Data Flow &amp; Protocol Topology</h2>
        </div>

        <div className="code-topology-box">
          <pre>{`
  Client Browser (React 19)          Node.js Express Server               External Web Service
 ┌─────────────────────────┐         ┌─────────────────────────┐         ┌───────────────────────────┐
 │ • Pages & Components    │         │ • routes/ (URIs)        │         │ Marc Conrad Fish Game API │
 │ • hooks/ (useGame, useTimer)      │ • controllers/ (waiter) │         │ (PHP on Apache Server)    │
 │ • api/ (axios withCredentials)    │ • services/ (chef) ─────┼────────>│ https://marcconrad.com/   │
 │ • Socket.io Client      │<═══════>│ • sockets/ (Socket.io)  │         │ Payload: JSON / CSV       │
 └───────────┬─────────────┘ live    │ • events/ (EventBus)    │         └───────────────────────────┘
             │               events  │ • models/ (User, Game)  │
             │ REST / JSON           └────────────┬────────────┘
             │ cookie JWT                         │ Mongoose ODM
             └────────────────────────────────────┼──────────────────────>┌───────────────────────────┐
                                                  │                       │ MongoDB Atlas / In-Memory │
                                                  └──────────────────────>│ (User, Game, Score)       │
                                                                          └───────────────────────────┘
          `}</pre>
        </div>
      </div>
    </div>
  );
};
