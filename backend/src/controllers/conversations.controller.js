import {
  getConversationsForUser,
  findOrCreateDirectConversation,
  markConversationRead,
  togglePin,
  toggleMute,
} from '../services/conversation.service.js';
import {
  getMessagesForConversation,
  markMessagesRead,
} from '../services/message.service.js';
import { sendToUsers } from '../sockets/connectionManager.js';

export async function listConversations(req, res, next) {
  try {
    const conversations = await getConversationsForUser(req.userId);
    res.json({ conversations });
  } catch (err) {
    next(err);
  }
}

export async function createDirectConversation(req, res, next) {
  try {
    const { otherUserId } = req.body;
    if (!otherUserId) {
      return res.status(400).json({ message: 'otherUserId is required' });
    }
    const conversation = await findOrCreateDirectConversation(req.userId, otherUserId);
    res.status(201).json({ conversation });
  } catch (err) {
    next(err);
  }
}

export async function listMessages(req, res, next) {
  try {
    const { id } = req.params;
    const { before, limit } = req.query;
    const messages = await getMessagesForConversation(id, {
      before,
      limit: limit ? Number(limit) : undefined,
    });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
}

export async function markRead(req, res, next) {
  try {
    const { id } = req.params;
    await markConversationRead(id, req.userId);
    const affectedSenderIds = await markMessagesRead(id, req.userId);

    // Push a live update to whoever sent those messages so their ✓✓ ticks
    // turn "read" immediately, instead of waiting on their next refetch.
    if (affectedSenderIds.length) {
      sendToUsers(affectedSenderIds, {
        type: 'read',
        payload: { conversationId: id, readByUserId: req.userId },
      });
    }

    res.json({ message: 'Marked as read' });
  } catch (err) {
    next(err);
  }
}

export async function pinConversation(req, res, next) {
  try {
    const { isPinned } = await togglePin(req.params.id, req.userId);
    res.json({ isPinned });
  } catch (err) {
    next(err);
  }
}

export async function muteConversation(req, res, next) {
  try {
    const { isMuted } = await toggleMute(req.params.id, req.userId);
    res.json({ isMuted });
  } catch (err) {
    next(err);
  }
}

// Returns a URL for an uploaded attachment; the frontend then sends a normal
// 'message' socket event with { attachment: { url, fileName, mimeType, size } }.
export async function uploadAttachment(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    fileName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
}
