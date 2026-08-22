import Box from '@mui/material/Box';

export default function TypingIndicator() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 1 }}>
      <Box
        sx={{
          display: 'flex',
          gap: '4px',
          px: 2,
          py: 1.5,
          borderRadius: '16px 16px 16px 4px',
          bgcolor: 'var(--paper-card)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            sx={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              bgcolor: 'var(--text-muted)',
              animation: 'typing-dot 1.2s infinite',
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
      </Box>
    </Box>
  );
}
