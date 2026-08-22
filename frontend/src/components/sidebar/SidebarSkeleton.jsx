import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

export default function SidebarSkeleton() {
  return (
    <Box sx={{ px: 2, py: 1 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.25 }}>
          <Skeleton variant="circular" width={44} height={44} sx={{ bgcolor: 'var(--ink-lighter)' }} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="55%" height={18} sx={{ bgcolor: 'var(--ink-lighter)' }} />
            <Skeleton variant="text" width="80%" height={14} sx={{ bgcolor: 'var(--ink-lighter)' }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}
