import http from 'http';
import app from './app.js';
import { ENV } from './config/env.js';
import { connectDB } from './config/db.js';
import { initSockets } from './sockets/index.js';
import { registerEventListeners } from './events/listeners.js';

const startServer = async () => {
  // 1. Connect database (Mongoose / Atlas with fallback)
  await connectDB();

  // 2. Create HTTP server from Express app
  const httpServer = http.createServer(app);

  // 3. Initialize Socket.io WebSockets
  initSockets(httpServer);

  // 4. Register Event-Driven Domain Listeners
  registerEventListeners();

  // 5. Start listening
  const PORT = ENV.PORT;
  httpServer.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(` 🐟 Fish Hunter Distributed Game Server`);
    console.log(` 🚀 Listening on http://localhost:${PORT}`);
    console.log(` 🌐 Environment: ${ENV.NODE_ENV}`);
    console.log(` 🔗 External API: ${ENV.FISH_API_BASE_URL}`);
    console.log(`====================================================`);
  });
};

startServer().catch((err) => {
  console.error('Fatal Server Boot Error:', err);
  process.exit(1);
});
