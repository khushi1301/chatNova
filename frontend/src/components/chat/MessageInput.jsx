import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import InputBase from '@mui/material/InputBase';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import InsertEmoticonRoundedIcon from '@mui/icons-material/InsertEmoticonRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ReplyRoundedIcon from '@mui/icons-material/ReplyRounded';
import { conversationsApi } from '../../services/api';
import EmojiPickerPopover from './EmojiPickerPopover';

export default function MessageInput({ onSend, onTyping, replyingTo, replySenderName, onCancelReply }) {
  const [text, setText] = useState('');
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const [uploading, setUploading] = useState(false);
  const typingTimeout = useRef(null);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    setText(e.target.value);
    onTyping?.(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => onTyping?.(false), 1200);
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
    onTyping?.(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file twice in a row
    if (!file) return;
    setUploading(true);
    try {
      const attachment = await conversationsApi.uploadAttachment(file);
      onSend('', attachment);
    } catch {
      // Upload failures are surfaced via the app-wide snackbar in AppLayout
      // (api.request already throws with a readable .message).
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => () => clearTimeout(typingTimeout.current), []);

  return (
    <Box sx={{ flexShrink: 0, borderTop: '1px solid var(--paper-dim)', bgcolor: 'var(--paper-card)' }}>
      {replyingTo && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: 0.75,
            borderBottom: '1px solid var(--paper-dim)',
            bgcolor: 'var(--accent-soft)',
          }}
        >
          <ReplyRoundedIcon sx={{ fontSize: 16, color: 'var(--accent)' }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: 'var(--accent)' }}>
              Replying to {replySenderName}
            </Typography>
            <Typography sx={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {replyingTo.text || '📎 Attachment'}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onCancelReply}>
            <CloseRoundedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, px: 2, py: 1.5 }}>
        <input ref={fileInputRef} type="file" hidden onChange={handleFilePick} />
        <IconButton size="small" title="Attach file" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
          {uploading ? (
            <CircularProgress size={18} />
          ) : (
            <AttachFileRoundedIcon sx={{ fontSize: 20, color: 'var(--text-muted)' }} />
          )}
        </IconButton>
        <IconButton size="small" title="Emoji" onClick={(e) => setEmojiAnchor(e.currentTarget)}>
          <InsertEmoticonRoundedIcon sx={{ fontSize: 20, color: 'var(--text-muted)' }} />
        </IconButton>

        <InputBase
          multiline
          maxRows={4}
          placeholder="Type a message"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          sx={{
            flex: 1,
            bgcolor: 'var(--paper-dim)',
            borderRadius: '18px',
            px: 2,
            py: 1,
            fontSize: 14.5,
          }}
        />

        <IconButton
          onClick={handleSend}
          disabled={!text.trim()}
          sx={{
            bgcolor: text.trim() ? 'var(--accent)' : 'var(--paper-dim)',
            color: text.trim() ? '#fff' : 'var(--text-muted)',
            '&:hover': { bgcolor: text.trim() ? 'var(--accent-hover)' : 'var(--paper-dim)' },
          }}
        >
          <SendRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>

      <EmojiPickerPopover
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        onSelect={(emoji) => {
          setText((t) => t + emoji);
          setEmojiAnchor(null);
        }}
      />
    </Box>
  );
}
