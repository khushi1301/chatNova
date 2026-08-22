import InputBase from '@mui/material/InputBase';
import Box from '@mui/material/Box';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

export default function SearchBar({ value, onChange }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        bgcolor: 'var(--ink-lighter)',
        borderRadius: '10px',
        px: 1.5,
        py: 0.75,
        mx: 2,
        mb: 1,
      }}
    >
      <SearchRoundedIcon sx={{ color: 'var(--text-inverse-muted)', fontSize: 20 }} />
      <InputBase
        placeholder="Search conversations"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{
          flex: 1,
          color: 'var(--text-inverse)',
          fontSize: 14,
          '& input::placeholder': { color: 'var(--text-inverse-muted)', opacity: 1 },
        }}
      />
    </Box>
  );
}
