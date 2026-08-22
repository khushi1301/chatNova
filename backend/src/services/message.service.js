import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';
import { incrementUnreadForOthers } from './conversation.service.js';

export async function getMessagesForConversation(conversationId, { before, limit = 30 } = {}) {
  const filter = { conversationId };
  if (before) filter.createdAt = { $lt: new Date(before) };

  const messages = await Message.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit);

  return messages.reverse(); // chronological order for the UI
}

// Used by both the REST fallback (POST /messages) and the WebSocket message handler,
// so delivery is identical regardless of which transport the client used.
export async function persistMessage({ conversationId, senderId, text, clientId, attachment, replyTo }) {
  const conversation = await Conversation.findById(conversationId).populate('participants');
  if (!conversation) {
    const err = new Error('Conversation not found');
    err.status = 404;
    throw err;
  }

  let replySnapshot;
  if (replyTo) {
    const original = await Message.findById(replyTo).select('text senderId');
    if (original) {
      replySnapshot = {
        messageId: original._id,
        text: original.text,
        senderId: original.senderId,
      };
    }
  }

  const message = await Message.create({
    conversationId,
    senderId,
    text,
    clientId,
    attachment,
    status: 'sent',
    replyTo: replySnapshot,
  });

  conversation.lastMessage = { text, senderId, createdAt: message.createdAt };
  await conversation.save();
  await incrementUnreadForOthers(conversation, senderId);

  return { message, conversation };
}

export async function markMessagesRead(conversationId, readerUserId) {
  // Return the sender ids whose messages just flipped to "read" so the
  // socket layer can push a live update to them (rather than waiting for
  // their next conversations refetch).
  const affected = await Message.find({
    conversationId,
    senderId: { $ne: readerUserId },
    status: { $ne: 'read' },
  }).select('senderId');

  await Message.updateMany(
    { conversationId, senderId: { $ne: readerUserId }, status: { $ne: 'read' } },
    { $set: { status: 'read' } }
  );

  return [...new Set(affected.map((m) => String(m.senderId)))];
}

export async function addReaction(messageId, userId, emoji) {
  const message = await Message.findById(messageId);
  if (!message) {
    const err = new Error('Message not found');
    err.status = 404;
    throw err;
  }
  // One reaction per user per message — replace if they already reacted.
  message.reactions = message.reactions.filter((r) => String(r.userId) !== String(userId));
  message.reactions.push({ userId, emoji });
  await message.save();
  return message;
}

export async function removeReaction(messageId, userId) {
  const message = await Message.findById(messageId);
  if (!message) {
    const err = new Error('Message not found');
    err.status = 404;
    throw err;
  }
  message.reactions = message.reactions.filter((r) => String(r.userId) !== String(userId));
  await message.save();
  return message;
}

export async function editMessage(messageId, userId, text) {
  const message = await Message.findById(messageId);
  if (!message) {
    const err = new Error('Message not found');
    err.status = 404;
    throw err;
  }
  if (String(message.senderId) !== String(userId)) {
    const err = new Error('You can only edit your own messages');
    err.status = 403;
    throw err;
  }
  if (message.deletedAt) {
    const err = new Error('Cannot edit a deleted message');
    err.status = 400;
    throw err;
  }
  message.text = text;
  message.editedAt = new Date();
  await message.save();
  return message;
}

export async function deleteMessage(messageId, userId) {
  const message = await Message.findById(messageId);
  if (!message) {
    const err = new Error('Message not found');
    err.status = 404;
    throw err;
  }
  if (String(message.senderId) !== String(userId)) {
    const err = new Error('You can only delete your own messages');
    err.status = 403;
    throw err;
  }
  message.deletedAt = new Date();
  message.text = '';
  message.attachment = undefined;
  await message.save();
  return message;
}
