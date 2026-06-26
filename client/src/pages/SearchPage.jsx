import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import RecipeGrid from '../components/RecipeGrid.jsx';
import { listRecipes } from '../api.js';

// Résultats de recherche (/recherche?q=...), LIKE sur le titre côté API.
export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [recipes, setRecipes] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setRecipes(null);
    setError(null);
    listRecipes({ q }).then(setRecipes).catch((e) => setError(e.message));
  }, [q]);

  return (
    <>
      <Typography variant="h4" gutterBottom>
        Recherche : « {q} »
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {!error && recipes == null && <CircularProgress />}
      {recipes != null && (
        <RecipeGrid recipes={recipes} emptyMessage="Aucune recette ne correspond à cette recherche." />
      )}
    </>
  );
}
