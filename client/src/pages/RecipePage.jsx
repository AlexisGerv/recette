import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid2';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import OutdoorGrillIcon from '@mui/icons-material/OutdoorGrill';
import ServingsAdjuster from '../components/ServingsAdjuster.jsx';
import IngredientList from '../components/IngredientList.jsx';
import StepList from '../components/StepList.jsx';
import RichText from '../components/RichText.jsx';
import { getRecipe, deleteRecipe } from '../api.js';

// Détail d'une recette : scaling des portions, étapes cochables, minuteurs.
export default function RecipePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState(null);
  const [servings, setServings] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    setRecipe(null);
    setError(null);
    getRecipe(id)
      .then((r) => {
        setRecipe(r);
        setServings(r.base_servings);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  async function handleDelete() {
    try {
      await deleteRecipe(id);
      navigate('/');
    } catch (e) {
      setError(e.message);
      setConfirmOpen(false);
    }
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!recipe) return <CircularProgress />;

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'stretch', sm: 'flex-start' }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Stack spacing={1} sx={{ flexGrow: 1 }}>
          <Typography variant="h4">{recipe.title}</Typography>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip
              label={recipe.category}
              color="secondary"
              component={RouterLink}
              to={`/categorie/${encodeURIComponent(recipe.category)}`}
              clickable
            />
            {recipe.prep_minutes != null && (
              <Chip
                icon={<AccessTimeIcon />}
                label={`Préparation : ${recipe.prep_minutes} min`}
                variant="outlined"
                size="small"
              />
            )}
            {recipe.cook_minutes != null && (
              <Chip
                icon={<OutdoorGrillIcon />}
                label={`Cuisson : ${recipe.cook_minutes} min`}
                variant="outlined"
                size="small"
              />
            )}
          </Stack>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
          <Button
            startIcon={<EditIcon />}
            variant="outlined"
            component={RouterLink}
            to={`/recette/${recipe.id}/modifier`}
            sx={{ flexGrow: { xs: 1, sm: 0 } }}
          >
            Modifier
          </Button>
          <Button
            startIcon={<DeleteIcon />}
            color="error"
            variant="outlined"
            onClick={() => setConfirmOpen(true)}
            sx={{ flexGrow: { xs: 1, sm: 0 } }}
          >
            Supprimer
          </Button>
        </Stack>
      </Stack>

      {recipe.description && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <RichText content={recipe.description} />
        </Paper>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Ingrédients
            </Typography>
            <ServingsAdjuster servings={servings} onChange={setServings} />
            <IngredientList
              ingredients={recipe.ingredients}
              servings={servings}
              baseServings={recipe.base_servings}
            />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Étapes
            </Typography>
            <StepList steps={recipe.steps} />
          </Paper>
          {recipe.notes && (
            <Paper sx={{ p: 2, mt: 3, bgcolor: '#fdf3df' }}>
              <Typography variant="h6" gutterBottom>
                Notes
              </Typography>
              <Typography sx={{ whiteSpace: 'pre-line' }}>{recipe.notes}</Typography>
            </Paper>
          )}
        </Grid>
      </Grid>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Supprimer « {recipe.title} » ?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Annuler</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
