import { getConversationParticipantIds } from '../../services/conversation.service.js';
import { sendToUsers } from '../connectionManager.js';

export async function handleTyping(ws, payload) {
  const { conversationId, isTyping } = payload;
  const senderId = ws.userId;

  const participantIds = await getConversationParticipantIds(conversationId);

  sendToUsers(
    participantIds,
    { type: 'typing', payload: { conversationId, userId: senderId, isTyping } },
    { excludeUserId: senderId }
  );
}
