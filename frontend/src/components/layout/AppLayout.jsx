import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Sidebar from '../sidebar/Sidebar';
import ChatWindow from '../chat/ChatWindow';
import { useSocket } from '../../context/SocketContext';
import { fetchConversations } from '../../store/slices/chatSlice';

const STATUS_CHIP = {
  connecting: { label: 'Connecting…', color: '#F0A04C' },
  open: { label: 'Live', color: 'var(--mint)' },
  closed: { label: 'Disconnected', color: 'var(--coral)' },
};

export default function AppLayout() {
  const dispatch = useDispatch();
  const { status } = useSocket();
  const chip = STATUS_CHIP[status];

  // Reconnect/disconnect toast: only fires on a transition, and only once
  // we've actually seen a real connection (so the very first "connecting…"
  // on page load doesn't flash a "lost connection" toast).
  const [toast, setToast] = useState(null);
  const everConnected = useRef(false);
  const prevStatus = useRef(status);

  useEffect(() => {
    if (status === 'open') everConnected.current = true;

    if (prevStatus.current !== status && everConnected.current) {
      if (status === 'closed') {
        setToast({ message: 'Connection lost — reconnecting…', severity: 'warning' });
      } else if (status === 'open' && prevStatus.current === 'closed') {
        setToast({ message: 'Back online', severity: 'success' });
      }
    }
    prevStatus.current = status;
  }, [status]);

  useEffect(() => {
    dispatch(fetchConversations());
    // Ask once, upfront, so background-tab notifications actually have
    // permission to fire later (browsers require this ahead of time).
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [dispatch]);

  return (
    <Box sx={{ display: 'flex', height: '100dvh', width: '100%', overflow: 'hidden' }}>
      <Sidebar />
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', minWidth: 0, minHeight: 0 }}>
        <Box
          sx={{
            position: 'absolute',
            top: 14,
            right: 20,
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            bgcolor: 'var(--paper-card)',
            border: '1px solid var(--paper-dim)',
            borderRadius: '999px',
            px: 1.25,
            py: 0.5,
          }}
        >
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: chip.color }} />
          <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-muted)' }}>
            {chip.label}
          </Typography>
        </Box>
        <ChatWindow />
      </Box>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3500}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={toast?.severity} onClose={() => setToast(null)} variant="filled" sx={{ borderRadius: '10px' }}>
          {toast?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
