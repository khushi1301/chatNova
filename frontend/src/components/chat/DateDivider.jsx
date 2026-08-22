import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { formatDateDivider } from '../../utils/formatTime';

export default function DateDivider({ timestamp }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', my: 1.5 }}>
      <Typography
        sx={{
          fontSize: 11.5,
          fontWeight: 600,
          color: 'var(--text-muted)',
          bgcolor: 'var(--paper-dim)',
          px: 1.25,
          py: 0.35,
          borderRadius: '999px',
        }}
      >
        {formatDateDivider(timestamp)}
      </Typography>
    </Box>
  );
}
