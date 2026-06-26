import { Link as RouterLink, useParams } from 'react-router-dom';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { CATEGORIES } from '../api.js';

// Navigation entre les catégories sous forme de puces cliquables.
export default function CategoryNav() {
  const { nom } = useParams();

  return (
    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 3 }}>
      <Chip
        label="Toutes"
        component={RouterLink}
        to="/"
        clickable
        color={!nom ? 'primary' : 'default'}
      />
      {CATEGORIES.map((cat) => (
        <Chip
          key={cat}
          label={cat}
          component={RouterLink}
          to={`/categorie/${encodeURIComponent(cat)}`}
          clickable
          color={nom === cat ? 'primary' : 'default'}
        />
      ))}
    </Stack>
  );
}
