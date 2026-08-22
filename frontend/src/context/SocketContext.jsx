import { createContext, useContext, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useWebSocket } from '../hooks/useWebSocket';
import { store } from '../store/store';
import {
  fetchConversations,
  messageAckReceived,
  messageReceived,
  messageReactionUpdated,
  messageEditedRemote,
  messageDeletedRemote,
  messagesMarkedReadRemote,
  presenceChanged,
  typingStatusChanged,
} from '../store/slices/chatSlice';
import { playNotificationSound, showBrowserNotification } from '../utils/notificationSound';

// Why Context *and* Redux: Redux owns the chat data (conversations, messages —
// state the whole app reads/writes). Context owns the socket connection itself
// (an infrastructure concern — status + a send function), which components
// need access to without threading it through props or duplicating it in the
// store.
const SocketContext = createContext(null);

function notifyIncomingMessage(payload) {
  // Only ping/notify when the tab isn't focused — no point interrupting
  // someone who's already looking at the conversation.
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') return;

  const state = store.getState();
  const convo = state.chat.conversations.find((c) => c.id === payload.conversationId);
  if (convo?.isMuted) return;

  playNotificationSound();

  const sender = convo?.participants.find((p) => p.id === payload.senderId);
  showBrowserNotification(sender?.name || 'New message', {
    body: payload.attachment ? '📎 Sent an attachment' : payload.text,
    tag: payload.conversationId, // collapse rapid-fire messages into one notification
  });
}

export function SocketProvider({ children }) {
  const dispatch = useDispatch();

  const { status, sendEvent } = useWebSocket({
    onEvent: (envelope) => {
      switch (envelope.type) {
        case 'message': {
          // A message may arrive for a conversation we don't have locally yet
          // (someone started a new chat with us) — refetch the list so it appears.
          const known = store
            .getState()
            .chat.conversations.some((c) => c.id === envelope.payload.conversationId);
          dispatch(messageReceived(envelope.payload));
          if (!known) dispatch(fetchConversations());
          notifyIncomingMessage(envelope.payload);
          break;
        }
        case 'ack':
          dispatch(messageAckReceived(envelope.payload));
          break;
        case 'typing':
          dispatch(typingStatusChanged(envelope.payload));
          break;
        case 'presence':
          dispatch(presenceChanged(envelope.payload));
          break;
        case 'reaction':
          dispatch(messageReactionUpdated(envelope.payload));
          break;
        case 'message:edited':
          dispatch(messageEditedRemote(envelope.payload));
          break;
        case 'message:deleted':
          dispatch(messageDeletedRemote(envelope.payload));
          break;
        case 'read':
          dispatch(messagesMarkedReadRemote(envelope.payload));
          break;
        default:
          break;
      }
    },
  });

  const value = useMemo(() => ({ status, sendEvent }), [status, sendEvent]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within a SocketProvider');
  return ctx;
}
