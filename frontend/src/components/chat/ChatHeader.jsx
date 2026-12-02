import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CallRoundedIcon from '@mui/icons-material/CallRounded';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PresenceAvatar from '../common/PresenceAvatar';
import { formatLastSeen } from '../../utils/formatTime';

const STATUS_LABEL = { online: 'Online', away: 'Away', offline: 'Offline' };

function TypingDots() {
  return (
    <Box sx={{ display: 'inline-flex', gap: '3px', ml: 0.5 }}>
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          sx={{
            width: 4,
            height: 4,
            borderRadius: '50%',
            bgcolor: 'var(--mint)',
            animation: 'typing-dot 1.2s infinite',
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </Box>
  );
}

export default function ChatHeader({ contact, isTyping }) {
  if (!contact) return null;

  const subtitle = isTyping
    ? null
    : contact.status === 'offline' && contact.lastSeenAt
      ? formatLastSeen(contact.lastSeenAt)
      : STATUS_LABEL[contact.status];

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pl: 3,
        pr: 13,
        py: 1.75,
        flexShrink: 0,
        borderBottom: '1px solid var(--paper-dim)',
        bgcolor: 'var(--paper-card)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <PresenceAvatar name={contact.name} color={contact.avatarColor} status={contact.status} size={40} />
        <Box>
          <Typography sx={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: 15 }}>
            {contact.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography sx={{ fontSize: 12.5, color: isTyping ? 'var(--mint)' : 'var(--text-muted)' }}>
              {isTyping ? 'typing' : subtitle}
            </Typography>
            {isTyping && <TypingDots />}
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 0.5 }}>
        <IconButton size="small"><CallRoundedIcon sx={{ fontSize: 20, color: 'var(--text-muted)' }} /></IconButton>
        <IconButton size="small"><VideocamRoundedIcon sx={{ fontSize: 20, color: 'var(--text-muted)' }} /></IconButton>
        <IconButton size="small"><InfoOutlinedIcon sx={{ fontSize: 20, color: 'var(--text-muted)' }} /></IconButton>
      </Box>
    </Box>
  );
}
