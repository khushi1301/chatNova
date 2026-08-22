import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';

const STATUS_COLOR = {
  online: 'var(--mint)',
  away: '#F0A04C',
  offline: '#C7C9DA',
};

const initials = (name = '') =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export default function PresenceAvatar({ name, color, status, size = 44 }) {
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <Avatar
        sx={{
          width: size,
          height: size,
          bgcolor: color || 'var(--accent)',
          fontFamily: 'Sora, sans-serif',
          fontWeight: 600,
          fontSize: size * 0.38,
        }}
      >
        {initials(name)}
      </Avatar>
      {status && (
        <Box
          sx={{
            position: 'absolute',
            bottom: -1,
            right: -1,
            width: size * 0.28,
            height: size * 0.28,
            borderRadius: '50%',
            bgcolor: STATUS_COLOR[status],
            border: '2px solid var(--paper-card)',
          }}
        />
      )}
    </Box>
  );
}
