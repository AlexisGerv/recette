import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import PeopleIcon from '@mui/icons-material/People';

// Sélecteur de portions : les quantités sont recalculées à la volée
// par IngredientList (projet.md §3).
export default function ServingsAdjuster({ servings, onChange }) {
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <PeopleIcon color="action" />
      <IconButton
        aria-label="moins de portions"
        onClick={() => onChange(Math.max(1, servings - 1))}
        disabled={servings <= 1}
        size="small"
      >
        <RemoveIcon />
      </IconButton>
      <Typography variant="h6" sx={{ minWidth: 110, textAlign: 'center' }}>
        {servings} portion{servings > 1 ? 's' : ''}
      </Typography>
      <IconButton aria-label="plus de portions" onClick={() => onChange(servings + 1)} size="small">
        <AddIcon />
      </IconButton>
    </Stack>
  );
}
