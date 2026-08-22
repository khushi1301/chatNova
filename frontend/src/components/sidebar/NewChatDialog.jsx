import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import Dialog from '@mui/material/Dialog';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import CircularProgress from '@mui/material/CircularProgress';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import PresenceAvatar from '../common/PresenceAvatar';
import { usersApi } from '../../services/api';
import { startConversation } from '../../store/slices/chatSlice';

export default function NewChatDialog({ open, onClose }) {
  const dispatch = useDispatch();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const { users } = await usersApi.search(query);
        setResults(users);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query, open]);

  const handleSelect = async (userId) => {
    await dispatch(startConversation(userId));
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <Box sx={{ p: 2.5 }}>
        <Typography sx={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 17, mb: 1.5 }}>
          Start a new chat
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: 'var(--paper-dim)',
            borderRadius: '10px',
            px: 1.5,
            py: 0.75,
            mb: 1.5,
          }}
        >
          <SearchRoundedIcon sx={{ color: 'var(--text-muted)', fontSize: 20 }} />
          <InputBase
            autoFocus
            placeholder="Search people by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{ flex: 1, fontSize: 14 }}
          />
        </Box>

        <Box sx={{ maxHeight: 320, overflowY: 'auto' }} className="scroll-thin">
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress size={20} />
            </Box>
          )}

          {!loading && results.length === 0 && (
            <Typography sx={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', py: 2 }}>
              {query ? 'No matching people found' : 'Type a name to find someone'}
            </Typography>
          )}

          {!loading &&
            results.map((u) => (
              <Box
                key={u._id}
                onClick={() => handleSelect(u._id)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 1,
                  py: 1,
                  borderRadius: '10px',
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'var(--paper-dim)' },
                }}
              >
                <PresenceAvatar name={u.name} color={u.avatarColor} status={u.status} size={36} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>{u.name}</Typography>
                  <Typography noWrap sx={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</Typography>
                </Box>
              </Box>
            ))}
        </Box>
      </Box>
    </Dialog>
  );
}
