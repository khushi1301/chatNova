import Conversation from '../models/Conversation.js';

const PARTICIPANT_FIELDS = 'name email avatarColor status lastSeenAt';

export async function getConversationsForUser(userId) {
  const conversations = await Conversation.find({ participants: userId })
    .populate('participants', PARTICIPANT_FIELDS)
    .sort({ updatedAt: -1 });

  // Flatten the Map for JSON responses and surface this user's own unread count
  // + list preferences (pin/mute are per-user, not global on the conversation).
  return conversations.map((c) => {
    const obj = c.toObject();
    obj.unreadCount = c.unreadCounts.get(String(userId)) || 0;
    obj.isPinned = (c.pinnedBy || []).some((id) => String(id) === String(userId));
    obj.isMuted = (c.mutedBy || []).some((id) => String(id) === String(userId));
    delete obj.unreadCounts;
    delete obj.pinnedBy;
    delete obj.mutedBy;
    return obj;
  });
}

export async function findOrCreateDirectConversation(userId, otherUserId) {
  let conversation = await Conversation.findOne({
    isGroup: false,
    participants: { $all: [userId, otherUserId], $size: 2 },
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [userId, otherUserId],
      isGroup: false,
    });
  }

  return conversation.populate('participants', PARTICIPANT_FIELDS);
}

export async function getConversationParticipantIds(conversationId) {
  const conversation = await Conversation.findById(conversationId).select('participants');
  return conversation ? conversation.participants.map(String) : [];
}

export async function getAllContactIdsForUser(userId) {
  const conversations = await Conversation.find({ participants: userId }).select('participants');
  const ids = new Set();
  conversations.forEach((c) => c.participants.forEach((p) => ids.add(String(p))));
  ids.delete(String(userId));
  return [...ids];
}

export async function markConversationRead(conversationId, userId) {
  await Conversation.updateOne(
    { _id: conversationId },
    { $set: { [`unreadCounts.${userId}`]: 0 } }
  );
}

export async function incrementUnreadForOthers(conversation, senderId) {
  const updates = {};
  conversation.participants.forEach((p) => {
    const participantId = p._id ? String(p._id) : String(p);
    if (participantId !== String(senderId)) {
      const current = conversation.unreadCounts.get(participantId) || 0;
      updates[`unreadCounts.${participantId}`] = current + 1;
    }
  });

  await Conversation.updateOne({ _id: conversation._id }, { $set: updates });
}

// Pin/mute are per-user toggles stored as arrays on the shared conversation
// document. Returns the new boolean state so the controller/socket layer
// doesn't need a second read.
export async function togglePin(conversationId, userId) {
  const conversation = await Conversation.findById(conversationId).select('pinnedBy');
  if (!conversation) {
    const err = new Error('Conversation not found');
    err.status = 404;
    throw err;
  }
  const isPinned = conversation.pinnedBy.some((id) => String(id) === String(userId));
  await Conversation.updateOne(
    { _id: conversationId },
    isPinned ? { $pull: { pinnedBy: userId } } : { $addToSet: { pinnedBy: userId } }
  );
  return { isPinned: !isPinned };
}

export async function toggleMute(conversationId, userId) {
  const conversation = await Conversation.findById(conversationId).select('mutedBy');
  if (!conversation) {
    const err = new Error('Conversation not found');
    err.status = 404;
    throw err;
  }
  const isMuted = conversation.mutedBy.some((id) => String(id) === String(userId));
  await Conversation.updateOne(
    { _id: conversationId },
    isMuted ? { $pull: { mutedBy: userId } } : { $addToSet: { mutedBy: userId } }
  );
  return { isMuted: !isMuted };
}
