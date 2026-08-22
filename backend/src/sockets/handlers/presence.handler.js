import { setUserStatus } from '../../services/user.service.js';
import { getAllContactIdsForUser } from '../../services/conversation.service.js';
import { sendToUsers } from '../connectionManager.js';

export async function broadcastPresence(userId, status) {
  const user = await setUserStatus(userId, status);
  const contactIds = await getAllContactIdsForUser(userId);
  sendToUsers(contactIds, {
    type: 'presence',
    payload: { userId, status, lastSeenAt: user?.lastSeenAt },
  });
}

// Explicit client-sent presence update (e.g. switching to "away" on blur).
export async function handlePresence(ws, payload) {
  const { status } = payload;
  await broadcastPresence(ws.userId, status);
}
