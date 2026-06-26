import Grid from '@mui/material/Grid2';
import Typography from '@mui/material/Typography';
import RecipeCard from './RecipeCard.jsx';

// Grille de cartes de recettes, avec message si la liste est vide.
export default function RecipeGrid({ recipes, emptyMessage = 'Aucune recette pour le moment.' }) {
  if (!recipes.length) {
    return <Typography color="text.secondary">{emptyMessage}</Typography>;
  }
  return (
    <Grid container spacing={2}>
      {recipes.map((r) => (
        <Grid key={r.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <RecipeCard recipe={r} />
        </Grid>
      ))}
    </Grid>
  );
}
