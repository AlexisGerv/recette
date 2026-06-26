import { Link as RouterLink } from 'react-router-dom';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';

// Carte d'aperçu d'une recette : titre, image, catégorie, temps total.
export default function RecipeCard({ recipe }) {
  const totalMinutes = (recipe.prep_minutes || 0) + (recipe.cook_minutes || 0);

  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea
        component={RouterLink}
        to={`/recette/${recipe.id}`}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        {recipe.image_path ? (
          <CardMedia component="img" height="140" image={recipe.image_path} alt={recipe.title} />
        ) : (
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{ height: 140, bgcolor: 'primary.light', color: 'primary.contrastText' }}
          >
            <RestaurantMenuIcon sx={{ fontSize: 48, opacity: 0.7 }} />
          </Stack>
        )}
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography variant="h6" gutterBottom noWrap title={recipe.title}>
            {recipe.title}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={recipe.category} size="small" color="secondary" variant="outlined" />
            {totalMinutes > 0 && (
              <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                <AccessTimeIcon fontSize="inherit" />
                <Typography variant="body2">{totalMinutes} min</Typography>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
