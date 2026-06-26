import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import CategoryNav from '../components/CategoryNav.jsx';
import RecipeGrid from '../components/RecipeGrid.jsx';
import { listRecipes } from '../api.js';

// Liste des recettes d'une catégorie.
export default function CategoryPage() {
  const { nom } = useParams();
  const [recipes, setRecipes] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setRecipes(null);
    setError(null);
    listRecipes({ category: nom }).then(setRecipes).catch((e) => setError(e.message));
  }, [nom]);

  return (
    <>
      <Typography variant="h4" gutterBottom>
        {nom}
      </Typography>
      <CategoryNav />
      {error && <Alert severity="error">{error}</Alert>}
      {!error && recipes == null && <CircularProgress />}
      {recipes != null && (
        <RecipeGrid recipes={recipes} emptyMessage="Aucune recette dans cette catégorie." />
      )}
    </>
  );
}
