import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InputBase from '@mui/material/InputBase';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import SearchIcon from '@mui/icons-material/Search';

// Barre de recherche du header : redirige vers /recherche?q=...
export default function SearchBar() {
  const [value, setValue] = useState('');
  const navigate = useNavigate();

  function submit(e) {
    e.preventDefault();
    const q = value.trim();
    if (q) navigate(`/recherche?q=${encodeURIComponent(q)}`);
  }

  return (
    <Paper
      component="form"
      onSubmit={submit}
      sx={{
        display: 'flex',
        alignItems: 'center',
        px: 1,
        // Sur téléphone la barre occupe l'espace restant du header
        flexGrow: { xs: 1, sm: 0 },
        width: { xs: 'auto', sm: 260 },
        minWidth: 0,
      }}
    >
      <InputBase
        placeholder="Rechercher une recette…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        sx={{ ml: 1, flex: 1 }}
        inputProps={{ 'aria-label': 'rechercher une recette' }}
      />
      <IconButton type="submit" aria-label="rechercher" size="small">
        <SearchIcon />
      </IconButton>
    </Paper>
  );
}
