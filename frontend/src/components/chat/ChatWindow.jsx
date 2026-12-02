import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { nanoid } from '@reduxjs/toolkit';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ChatHeader from './ChatHeader';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import MessageInput from './MessageInput';
import DateDivider from './DateDivider';
import MessageSkeleton from './MessageSkeleton';
import {
  fetchMessages,
  markConversationReadRemote,
  messageSentLocally,
  messageStatusFailed,
  messageRetried,
  typingStatusChanged,
} from '../../store/slices/chatSlice';
import { useSocket } from '../../context/SocketContext';

// If we haven't heard an 'ack' back for a locally-sent message within this
// window, assume it failed (dropped connection, server hiccup, etc.) and let
// the user retry instead of leaving it stuck on a spinner forever.
const ACK_TIMEOUT_MS = 8000;

export default function ChatWindow() {
  const dispatch = useDispatch();
  const { sendEvent } = useSocket();
  const bottomRef = useRef(null);
  const ackTimers = useRef({});
  const [replyingTo, setReplyingTo] = useState(null);

  const user = useSelector((s) => s.auth.user);
  const activeConversationId = useSelector((s) => s.chat.activeConversationId);
  const conversation = useSelector((s) =>
    s.chat.conversations.find((c) => c.id === activeConversationId)
  );
  const contact = conversation && !conversation.isGroup
    ? conversation.participants.find((p) => p.id !== user?.id)
    : null;
  const typingUserId = useSelector((s) => s.chat.typingByConversation[activeConversationId]);
  const isOtherTyping = Boolean(typingUserId && typingUserId === contact?.id);

  useEffect(() => {
    if (activeConversationId && conversation && !conversation.messagesLoaded) {
      dispatch(fetchMessages(activeConversationId));
    }
  }, [activeConversationId, conversation, dispatch]);

  useEffect(() => {
    if (activeConversationId) {
      dispatch(markConversationReadRemote(activeConversationId));
    }
    setReplyingTo(null);
  }, [activeConversationId, dispatch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages.length, isOtherTyping]);

  // Clear any pending ack timers on unmount so they don't fire after the
  // component (or conversation) is gone.
  useEffect(() => () => {
    Object.values(ackTimers.current).forEach(clearTimeout);
  }, []);

  if (!conversation) {
    return (
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
        <Typography sx={{ color: 'var(--text-muted)' }}>Select a conversation to start chatting</Typography>
      </Box>
    );
  }

  const armAckTimeout = (clientId) => {
    clearTimeout(ackTimers.current[clientId]);
    ackTimers.current[clientId] = setTimeout(() => {
      dispatch(messageStatusFailed({ clientId }));
    }, ACK_TIMEOUT_MS);
  };

  const handleSend = (text, attachment) => {
    const clientId = nanoid();
    const replyTo = replyingTo
      ? { messageId: replyingTo.id, text: replyingTo.text, senderId: replyingTo.senderId }
      : null;

    dispatch(
      messageSentLocally({
        conversationId: conversation.id,
        text,
        senderId: user.id,
        clientId,
        replyTo,
        attachment,
      })
    );
    sendEvent('message', {
      clientId,
      conversationId: conversation.id,
      text,
      attachment,
      replyTo: replyTo?.messageId,
    });
    armAckTimeout(clientId);
    setReplyingTo(null);
  };

  const handleRetry = (message) => {
    dispatch(messageRetried({ clientId: message.clientId }));
    sendEvent('message', {
      clientId: message.clientId,
      conversationId: conversation.id,
      text: message.text,
      replyTo: message.replyTo?.messageId,
    });
    armAckTimeout(message.clientId);
  };

  const handleTyping = (isTyping) => {
    sendEvent('typing', { conversationId: conversation.id, isTyping });
    dispatch(
      typingStatusChanged({ conversationId: conversation.id, userId: isTyping ? user.id : null, isTyping })
    );
  };

  const handleToggleReaction = (messageId, emoji) => {
    const message = conversation.messages.find((m) => m.id === messageId);
    const alreadyReacted = message?.reactions.some((r) => r.userId === user.id && r.emoji === emoji);
    sendEvent('reaction', {
      conversationId: conversation.id,
      messageId,
      emoji,
      action: alreadyReacted ? 'remove' : 'add',
    });
  };

  const handleEdit = (messageId, text) => {
    sendEvent('message:edit', { conversationId: conversation.id, messageId, text });
  };

  const handleDelete = (messageId) => {
    sendEvent('message:delete', { conversationId: conversation.id, messageId });
  };

  const getParticipantName = (participantId) =>
    participantId === user?.id
      ? 'You'
      : conversation.participants.find((p) => p.id === participantId)?.name || 'Someone';

  const displayName = conversation.isGroup ? conversation.groupName || 'Group' : contact?.name;
  const headerContact = conversation.isGroup
    ? { name: displayName, avatarColor: '#7B61FF', status: undefined }
    : contact;

  // Group messages into date buckets so a DateDivider can be rendered once
  // per day instead of on every message.
  let lastDateKey = null;

  return (
<Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, height: '100%' }}>
  <ChatHeader contact={headerContact} isTyping={isOtherTyping} />

      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 3, py: 2 }} className="scroll-thin">
        {!conversation.messagesLoaded ? (
          <MessageSkeleton />
        ) : (
          conversation.messages.map((msg) => {
            const dateKey = new Date(msg.createdAt).toDateString();
            const showDivider = dateKey !== lastDateKey;
            lastDateKey = dateKey;
            return (
              <Box key={msg.id}>
                {showDivider && <DateDivider timestamp={msg.createdAt} />}
                <MessageBubble
                  message={msg}
                  isOwn={msg.senderId === user.id}
                  currentUserId={user.id}
                  replySenderName={msg.replyTo ? getParticipantName(msg.replyTo.senderId) : null}
                  onReply={setReplyingTo}
                  onToggleReaction={handleToggleReaction}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onRetry={handleRetry}
                />
              </Box>
            );
          })
        )}
        {isOtherTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </Box>

      <MessageInput
        onSend={handleSend}
        onTyping={handleTyping}
        replyingTo={replyingTo}
        replySenderName={replyingTo ? getParticipantName(replyingTo.senderId) : null}
        onCancelReply={() => setReplyingTo(null)}
      />
    </Box>
  );
}
