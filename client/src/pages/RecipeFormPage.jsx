import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import RecipeForm from '../components/RecipeForm.jsx';
import { getRecipe, createRecipe, updateRecipe } from '../api.js';

// /nouvelle (création) et /recette/:id/modifier (édition, pré-rempli).
export default function RecipeFormPage({ edit = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialRecipe, setInitialRecipe] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!edit) return;
    getRecipe(id).then(setInitialRecipe).catch((e) => setLoadError(e.message));
  }, [edit, id]);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const saved = edit ? await updateRecipe(id, payload) : await createRecipe(payload);
      navigate(`/recette/${saved.id}`);
    } catch (e) {
      setSubmitError(e.message);
      setSubmitting(false);
    }
  }

  if (loadError) return <Alert severity="error">{loadError}</Alert>;
  if (edit && !initialRecipe) return <CircularProgress />;

  return (
    <>
      <Typography variant="h4" gutterBottom>
        {edit ? `Modifier « ${initialRecipe.title} »` : 'Nouvelle recette'}
      </Typography>
      <RecipeForm
        initialRecipe={initialRecipe}
        onSubmit={handleSubmit}
        submitting={submitting}
        error={submitError}
      />
    </>
  );
}
