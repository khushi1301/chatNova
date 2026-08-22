import { addReaction, removeReaction } from '../../services/message.service.js';
import { getConversationParticipantIds } from '../../services/conversation.service.js';
import { sendToUsers } from '../connectionManager.js';

// payload: { conversationId, messageId, emoji, action: 'add' | 'remove' }
export async function handleReaction(ws, payload) {
  const { conversationId, messageId, emoji, action = 'add' } = payload;
  const userId = ws.userId;

  const message =
    action === 'remove'
      ? await removeReaction(messageId, userId)
      : await addReaction(messageId, userId, emoji);

  const participantIds = await getConversationParticipantIds(conversationId);
  sendToUsers(participantIds, {
    type: 'reaction',
    payload: { conversationId, messageId, reactions: message.reactions },
  });
}
