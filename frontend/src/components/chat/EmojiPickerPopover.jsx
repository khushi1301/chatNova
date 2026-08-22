import Popover from '@mui/material/Popover';
import Box from '@mui/material/Box';

// A small curated set rather than a full emoji library — keeps the bundle
// light and covers the reactions people actually reach for in chat apps.
export const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏', '🔥', '🎉'];

export default function EmojiPickerPopover({ anchorEl, onClose, onSelect }) {
  return (
    <Popover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Box sx={{ display: 'flex', gap: 0.5, p: 1 }}>
        {QUICK_EMOJIS.map((emoji) => (
          <Box
            key={emoji}
            onClick={() => onSelect(emoji)}
            sx={{
              fontSize: 20,
              cursor: 'pointer',
              px: 0.5,
              borderRadius: '8px',
              transition: 'transform 0.1s, background-color 0.1s',
              '&:hover': { bgcolor: 'var(--paper-dim)', transform: 'scale(1.2)' },
            }}
          >
            {emoji}
          </Box>
        ))}
      </Box>
    </Popover>
  );
}
