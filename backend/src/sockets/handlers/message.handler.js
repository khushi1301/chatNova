import { persistMessage } from '../../services/message.service.js';
import { sendToUsers } from '../connectionManager.js';

export async function handleMessage(ws, payload) {
  const { conversationId, text, clientId, attachment, replyTo } = payload;
  const senderId = ws.userId;

  const { message, conversation } = await persistMessage({
    conversationId,
    senderId,
    text,
    clientId,
    attachment,
    replyTo,
  });

  const wireMessage = {
    id: message.id,
    conversationId,
    senderId,
    text: message.text,
    attachment: message.attachment?.url ? message.attachment : null,
    replyTo: message.replyTo?.messageId ? message.replyTo : null,
    createdAt: message.createdAt,
    status: message.status,
  };

  // 1. Ack the sender so their optimistic local message flips to "delivered".
  sendToUsers([senderId], {
    type: 'ack',
    payload: { clientId, status: 'delivered', messageId: message.id },
  });

  // 2. Deliver the real message to every other participant who's online.
  const participantIds = conversation.participants.map((p) => p._id || p);
  sendToUsers(participantIds, { type: 'message', payload: wireMessage }, { excludeUserId: senderId });
}
