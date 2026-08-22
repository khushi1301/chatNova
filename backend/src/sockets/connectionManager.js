// userId -> Set<WebSocket>
const connections = new Map();

export function registerConnection(userId, ws) {
  if (!connections.has(userId)) connections.set(userId, new Set());
  connections.get(userId).add(ws);
}

export function removeConnection(userId, ws) {
  const sockets = connections.get(userId);
  if (!sockets) return;
  sockets.delete(ws);
  if (sockets.size === 0) connections.delete(userId);
}

export function isUserOnline(userId) {
  return connections.has(userId);
}

function send(ws, envelope) {
  if (ws.readyState === 1 /* OPEN */) {
    ws.send(JSON.stringify(envelope));
  }
}

export function sendToUser(userId, envelope) {
  const sockets = connections.get(String(userId));
  if (!sockets) return false; // user offline — caller decides how to handle that
  sockets.forEach((ws) => send(ws, envelope));
  return true;
}

export function sendToUsers(userIds, envelope, { excludeUserId } = {}) {
  userIds
    .map(String)
    .filter((id) => id !== String(excludeUserId))
    .forEach((id) => sendToUser(id, envelope));
}
