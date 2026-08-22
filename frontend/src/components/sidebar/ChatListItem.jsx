import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import PushPinRoundedIcon from '@mui/icons-material/PushPinRounded';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import NotificationsOffRoundedIcon from '@mui/icons-material/NotificationsOffRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import VolumeOffRoundedIcon from '@mui/icons-material/VolumeOffRounded';
import PresenceAvatar from '../common/PresenceAvatar';
import { formatRelativeTime } from '../../utils/formatTime';

// Wraps the substring of `text` matching `query` in a highlight span —
// used so search results are easy to scan at a glance.
function HighlightedText({ text = '', query, sx }) {
  if (!query) return <Typography noWrap sx={sx}>{text}</Typography>;

  const lower = text.toLowerCase();
  const idx = lower.indexOf(query.toLowerCase());
  if (idx === -1) return <Typography noWrap sx={sx}>{text}</Typography>;

  return (
    <Typography noWrap sx={sx}>
      {text.slice(0, idx)}
      <Box component="span" sx={{ bgcolor: 'var(--mint)', color: '#0c2a22', borderRadius: '3px', px: '2px' }}>
        {text.slice(idx, idx + query.length)}
      </Box>
      {text.slice(idx + query.length)}
    </Typography>
  );
}

export default function ChatListItem({
  contact,
  lastMessage,
  lastMessageAt,
  unreadCount,
  isActive,
  isTyping,
  isPinned,
  isMuted,
  query,
  onClick,
  onTogglePin,
  onToggleMute,
}) {
  const [menuAnchor, setMenuAnchor] = useState(null);

  const openMenu = (e) => {
    e.stopPropagation();
    setMenuAnchor(e.currentTarget);
  };
  const closeMenu = () => setMenuAnchor(null);

  return (
    <Box
      onClick={onClick}
      className={isActive ? 'row-selected' : ''}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: 1.25,
        mx: 1,
        borderRadius: '12px',
        cursor: 'pointer',
        position: 'relative',
        bgcolor: isActive ? 'var(--ink-lighter)' : 'transparent',
        '&:hover': { bgcolor: 'var(--ink-light)' },
        '&:hover .row-menu-btn': { opacity: 1 },
        transition: 'background-color 120ms ease',
      }}
    >
      <PresenceAvatar name={contact?.name} color={contact?.avatarColor} status={contact?.status} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {isPinned && <PushPinRoundedIcon sx={{ fontSize: 13, color: 'var(--mint)', flexShrink: 0 }} />}
          <HighlightedText
            text={contact?.name}
            query={query}
            sx={{ color: 'var(--text-inverse)', fontWeight: 600, fontSize: 14.5, fontFamily: 'Sora, sans-serif', flex: 1 }}
          />
          {isMuted && <VolumeOffRoundedIcon sx={{ fontSize: 14, color: 'var(--text-inverse-muted)', flexShrink: 0 }} />}
          <Typography className="mono" sx={{ color: 'var(--text-inverse-muted)', fontSize: 11, flexShrink: 0, ml: 0.5 }}>
            {formatRelativeTime(lastMessageAt)}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.25 }}>
          {isTyping ? (
            <Typography sx={{ color: 'var(--mint)', fontSize: 13, fontStyle: 'italic' }}>typing…</Typography>
          ) : (
            <Typography noWrap sx={{ color: 'var(--text-inverse-muted)', fontSize: 13, maxWidth: 150 }}>
              {lastMessage}
            </Typography>
          )}
          {unreadCount > 0 && (
            <Badge
              badgeContent={unreadCount}
              sx={{
                '& .MuiBadge-badge': {
                  position: 'static',
                  transform: 'none',
                  bgcolor: isMuted ? 'var(--text-inverse-muted)' : 'var(--coral)',
                  color: '#fff',
                  fontWeight: 700,
                  minWidth: 20,
                  height: 20,
                },
              }}
            />
          )}
        </Box>
      </Box>

      <IconButton
        className="row-menu-btn"
        size="small"
        onClick={openMenu}
        sx={{ opacity: menuAnchor ? 1 : 0, transition: 'opacity 0.15s', flexShrink: 0 }}
      >
        <MoreVertRoundedIcon sx={{ fontSize: 18, color: 'var(--text-inverse-muted)' }} />
      </IconButton>

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} onClick={(e) => e.stopPropagation()}>
        <MenuItem onClick={() => { onTogglePin(); closeMenu(); }}>
          <ListItemIcon>
            {isPinned ? <PushPinOutlinedIcon fontSize="small" /> : <PushPinRoundedIcon fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{isPinned ? 'Unpin conversation' : 'Pin conversation'}</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { onToggleMute(); closeMenu(); }}>
          <ListItemIcon>
            {isMuted ? <NotificationsActiveRoundedIcon fontSize="small" /> : <NotificationsOffRoundedIcon fontSize="small" />}
          </ListItemIcon>
          <ListItemText>{isMuted ? 'Unmute' : 'Mute notifications'}</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
}
