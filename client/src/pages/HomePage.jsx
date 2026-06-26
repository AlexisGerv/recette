import { useEffect, useState } from 'react';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import CategoryNav from '../components/CategoryNav.jsx';
import RecipeGrid from '../components/RecipeGrid.jsx';
import { listRecipes } from '../api.js';

// Accueil : navigation par catégories + toutes les recettes.
export default function HomePage() {
  const [recipes, setRecipes] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    listRecipes().then(setRecipes).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Nos recettes
      </Typography>
      <CategoryNav />
      {error && <Alert severity="error">{error}</Alert>}
      {!error && recipes == null && <CircularProgress />}
      {recipes != null && (
        <RecipeGrid
          recipes={recipes}
          emptyMessage="Aucune recette pour le moment — ajoute la première !"
        />
      )}
    </>
  );
}
