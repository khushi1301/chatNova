import http from 'node:http';
import fs from 'node:fs';
import { createApp } from './src/app.js';
import { connectDB } from './src/config/db.js';
import { attachWebSocketServer } from './src/sockets/index.js';
import { env } from './src/config/env.js';

async function main() {
  fs.mkdirSync(env.uploadDir, { recursive: true });

  await connectDB();

  const app = createApp();
  const server = http.createServer(app);

  attachWebSocketServer(server);

  server.listen(env.port, () => {
    console.log(`[server] REST + WS listening on http://localhost:${env.port}`);
    console.log(`[server] WebSocket path: ws://localhost:${env.port}/ws`);
  });
}

main().catch((err) => {
  console.error('[server] failed to start:', err);
  process.exit(1);
});
