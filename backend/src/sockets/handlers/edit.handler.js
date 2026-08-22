import { editMessage, deleteMessage } from '../../services/message.service.js';
import { getConversationParticipantIds } from '../../services/conversation.service.js';
import { sendToUsers } from '../connectionManager.js';

// payload: { conversationId, messageId, text }
export async function handleMessageEdit(ws, payload) {
  const { conversationId, messageId, text } = payload;
  const message = await editMessage(messageId, ws.userId, text);

  const participantIds = await getConversationParticipantIds(conversationId);
  sendToUsers(participantIds, {
    type: 'message:edited',
    payload: { conversationId, messageId, text: message.text, editedAt: message.editedAt },
  });
}

// payload: { conversationId, messageId }
export async function handleMessageDelete(ws, payload) {
  const { conversationId, messageId } = payload;
  await deleteMessage(messageId, ws.userId);

  const participantIds = await getConversationParticipantIds(conversationId);
  sendToUsers(participantIds, {
    type: 'message:deleted',
    payload: { conversationId, messageId },
  });
}
