import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

// Alternating left/right skeleton bubbles so the loading state already hints
// at the shape of the conversation about to appear.
export default function MessageSkeleton() {
  const widths = [55, 40, 62, 35, 48];
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, px: 0.5 }}>
      {widths.map((w, i) => (
        <Box key={i} sx={{ display: 'flex', justifyContent: i % 2 === 0 ? 'flex-start' : 'flex-end' }}>
          <Skeleton
            variant="rounded"
            width={`${w}%`}
            height={38}
            sx={{ borderRadius: '16px', bgcolor: 'var(--paper-dim)' }}
          />
        </Box>
      ))}
    </Box>
  );
}
