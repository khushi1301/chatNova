import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

// Message envelope protocol shared with the Node.js server:
//   { type: 'message' | 'typing' | 'presence' | 'ack', payload: {...} }
//
// Connects to the real backend at VITE_WS_URL (default ws://localhost:4000),
// authenticating via the JWT access token as a query param, and
// auto-reconnects with a fixed backoff if the connection drops.
const RECONNECT_DELAY_MS = 2000;

export function useWebSocket({ onEvent } = {}) {
  const [status, setStatus] = useState('connecting'); // connecting | open | closed
  const socketRef = useRef(null);
  const onEventRef = useRef(onEvent);
  const reconnectTimerRef = useRef(null);
  const mountedRef = useRef(false);
  onEventRef.current = onEvent;

  const connect = useCallback(() => {
    const wsBase = import.meta.env.VITE_WS_URL || 'ws://localhost:4000';
    const { accessToken } = api.getTokens();
    if (!accessToken) {
      setStatus('closed');
      return;
    }

    setStatus('connecting');
    const socket = new WebSocket(`${wsBase}/ws?token=${encodeURIComponent(accessToken)}`);
    socketRef.current = socket;

    socket.addEventListener('open', () => setStatus('open'));

    socket.addEventListener('close', () => {
      setStatus('closed');
      if (mountedRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = setTimeout(connect, RECONNECT_DELAY_MS);
      }
    });

    socket.addEventListener('error', () => {
      socket.close();
    });

    socket.addEventListener('message', (event) => {
      try {
        const envelope = JSON.parse(event.data);
        onEventRef.current?.(envelope);
      } catch {
        // ignore malformed frames
      }
    });
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      clearTimeout(reconnectTimerRef.current);
      socketRef.current?.close();
    };
  }, [connect]);

  const sendEvent = useCallback((type, payload) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== 1) return;
    socket.send(JSON.stringify({ type, payload }));
  }, []);

  return { status, sendEvent };
}
