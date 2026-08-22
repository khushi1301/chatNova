import { WebSocketServer } from 'ws';
import { URL } from 'node:url';
import { verifyAccessToken } from '../utils/jwt.js';
import { registerConnection, removeConnection, isUserOnline } from './connectionManager.js';
import { handleMessage } from './handlers/message.handler.js';
import { handleTyping } from './handlers/typing.handler.js';
import { broadcastPresence, handlePresence } from './handlers/presence.handler.js';
import { handleReaction } from './handlers/reaction.handler.js';
import { handleMessageEdit, handleMessageDelete } from './handlers/edit.handler.js';
import { logger } from '../utils/logger.js';

// Envelope protocol (matches the frontend's useWebSocket hook exactly):
//   { type: 'message' | 'typing' | 'presence' | 'reaction' | 'message:edit' | 'message:delete', payload }
const HANDLERS = {
  message: handleMessage,
  typing: handleTyping,
  presence: handlePresence,
  reaction: handleReaction,
  'message:edit': handleMessageEdit,
  'message:delete': handleMessageDelete,
};

export function attachWebSocketServer(httpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', async (ws, req) => {
    // Browsers can't set custom headers on the WS handshake, so the JWT
    // travels as a query param instead: ws://host/ws?token=<accessToken>
    const { searchParams } = new URL(req.url, `http://${req.headers.host}`);
    const token = searchParams.get('token');

    let userId;
    try {
      const decoded = verifyAccessToken(token);
      userId = decoded.sub;
    } catch {
      ws.close(4001, 'Invalid or expired token');
      return;
    }

    ws.userId = userId;
    ws.isAlive = true;
    registerConnection(userId, ws);

    try {
      await broadcastPresence(userId, 'online');
    } catch (err) {
      logger.error('failed to broadcast online presence:', err.message);
    }

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', async (raw) => {
      let envelope;
      try {
        envelope = JSON.parse(raw.toString());
      } catch {
        return; // ignore malformed frames
      }

      const handler = HANDLERS[envelope.type];
      if (!handler) return;

      try {
        await handler(ws, envelope.payload || {});
      } catch (err) {
        logger.error(`socket handler "${envelope.type}" failed:`, err.message);
      }
    });

    ws.on('close', async () => {
      removeConnection(userId, ws);
      // Only mark fully offline if this was the user's last open connection/tab
      // (they may have the app open in another browser tab).
      if (!isUserOnline(userId)) {
        try {
          await broadcastPresence(userId, 'offline');
        } catch (err) {
          logger.error('failed to broadcast offline presence:', err.message);
        }
      }
    });
  });

  // Heartbeat: drop dead connections (e.g. laptop went to sleep) every 30s.
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => clearInterval(interval));

  logger.info('[ws] server attached at /ws');
  return wss;
}
