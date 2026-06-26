import { useState } from 'react';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid2';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import SaveIcon from '@mui/icons-material/Save';
import { CATEGORIES } from '../api.js';
import LexicalEditor from './LexicalEditor.jsx';

let nextKey = 1;
const newIngredient = () => ({ key: nextKey++, name: '', quantity: '', unit: '' });
const newStep = () => ({ key: nextKey++, content: '', timerMinutes: '' });

function move(list, index, delta) {
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(index + delta, 0, item);
  return next;
}

// Formulaire de création/édition (projet.md §3) : lignes dynamiques
// d'ingrédients et d'étapes, éditeur Lexical pour la description.
export default function RecipeForm({ initialRecipe, onSubmit, submitting, error }) {
  const [title, setTitle] = useState(initialRecipe?.title ?? '');
  const [category, setCategory] = useState(initialRecipe?.category ?? '');
  const [baseServings, setBaseServings] = useState(initialRecipe?.base_servings ?? 4);
  const [prepMinutes, setPrepMinutes] = useState(initialRecipe?.prep_minutes ?? '');
  const [cookMinutes, setCookMinutes] = useState(initialRecipe?.cook_minutes ?? '');
  const [notes, setNotes] = useState(initialRecipe?.notes ?? '');
  const [description, setDescription] = useState(initialRecipe?.description ?? null);

  const [ingredients, setIngredients] = useState(() =>
    initialRecipe?.ingredients?.length
      ? initialRecipe.ingredients.map((ing) => ({
          key: nextKey++,
          name: ing.name,
          quantity: ing.quantity ?? '',
          unit: ing.unit ?? '',
        }))
      : [newIngredient()]
  );
  const [steps, setSteps] = useState(() =>
    initialRecipe?.steps?.length
      ? initialRecipe.steps.map((s) => ({
          key: nextKey++,
          content: s.content,
          timerMinutes: s.timer_seconds != null ? String(s.timer_seconds / 60) : '',
        }))
      : [newStep()]
  );

  function patchRow(setList, index, patch) {
    setList((list) => list.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      title,
      category,
      base_servings: Number(baseServings),
      prep_minutes: prepMinutes === '' ? null : Number(prepMinutes),
      cook_minutes: cookMinutes === '' ? null : Number(cookMinutes),
      notes: notes || null,
      description,
      ingredients: ingredients
        .filter((ing) => ing.name.trim())
        .map((ing) => ({
          name: ing.name,
          quantity: ing.quantity === '' ? null : Number(String(ing.quantity).replace(',', '.')),
          unit: ing.unit || null,
        })),
      steps: steps
        .filter((s) => s.content.trim())
        .map((s) => ({
          content: s.content,
          timer_seconds:
            s.timerMinutes === ''
              ? null
              : Math.round(Number(String(s.timerMinutes).replace(',', '.')) * 60),
        })),
    });
  }

  return (
    <Stack component="form" onSubmit={handleSubmit} spacing={3}>
      {error && <Alert severity="error">{error}</Alert>}

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          La recette
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 8 }}>
            <TextField
              label="Titre"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              select
              label="Catégorie"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              fullWidth
            >
              {CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 4, sm: 4 }}>
            <TextField
              label="Portions de base"
              type="number"
              value={baseServings}
              onChange={(e) => setBaseServings(e.target.value)}
              required
              fullWidth
              inputProps={{ min: 1 }}
            />
          </Grid>
          <Grid size={{ xs: 4, sm: 4 }}>
            <TextField
              label="Préparation (min)"
              type="number"
              value={prepMinutes}
              onChange={(e) => setPrepMinutes(e.target.value)}
              fullWidth
              inputProps={{ min: 0 }}
            />
          </Grid>
          <Grid size={{ xs: 4, sm: 4 }}>
            <TextField
              label="Cuisson (min)"
              type="number"
              value={cookMinutes}
              onChange={(e) => setCookMinutes(e.target.value)}
              fullWidth
              inputProps={{ min: 0 }}
            />
          </Grid>
          <Grid size={12}>
            <LexicalEditor
              label="Description"
              placeholder="Quelques mots sur cette recette…"
              initialValue={initialRecipe?.description ?? null}
              onChange={setDescription}
            />
          </Grid>
          <Grid size={12}>
            <TextField
              label="Notes (astuces, variantes…)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Ingrédients
        </Typography>
        <Stack spacing={1.5}>
          {/* Sur téléphone : ingrédient + corbeille sur une ligne, quantité/unité dessous.
              Sur écran large : tout sur une seule ligne (ordre quantité, unité, ingrédient). */}
          {ingredients.map((ing, i) => (
            <Grid container spacing={1} key={ing.key} alignItems="center">
              <Grid size={{ xs: 'grow', sm: 'grow' }} sx={{ order: { sm: 3 } }}>
                <TextField
                  label="Ingrédient"
                  value={ing.name}
                  onChange={(e) => patchRow(setIngredients, i, { name: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size="auto" sx={{ order: { sm: 4 } }}>
                <IconButton
                  aria-label="supprimer l'ingrédient"
                  onClick={() => setIngredients((list) => list.filter((_, j) => j !== i))}
                  disabled={ingredients.length === 1}
                >
                  <DeleteIcon />
                </IconButton>
              </Grid>
              <Grid size={{ xs: 6, sm: 1.8 }} sx={{ order: { sm: 1 } }}>
                <TextField
                  label="Quantité"
                  value={ing.quantity}
                  onChange={(e) => patchRow(setIngredients, i, { quantity: e.target.value })}
                  fullWidth
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 2 }} sx={{ order: { sm: 2 } }}>
                <TextField
                  label="Unité"
                  value={ing.unit}
                  onChange={(e) => patchRow(setIngredients, i, { unit: e.target.value })}
                  fullWidth
                  size="small"
                  placeholder="g, ml…"
                />
              </Grid>
            </Grid>
          ))}
          <Button
            startIcon={<AddIcon />}
            onClick={() => setIngredients((list) => [...list, newIngredient()])}
            sx={{ alignSelf: 'flex-start' }}
          >
            Ajouter un ingrédient
          </Button>
        </Stack>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Étapes
        </Typography>
        <Stack spacing={2}>
          {steps.map((step, i) => (
            <Stack key={step.key} direction="row" spacing={1} alignItems="flex-start">
              <Typography sx={{ pt: 1.2, minWidth: 24 }} fontWeight="bold" color="primary">
                {i + 1}.
              </Typography>
              <Stack spacing={1} sx={{ flexGrow: 1 }}>
                <TextField
                  label={`Étape ${i + 1}`}
                  value={step.content}
                  onChange={(e) => patchRow(setSteps, i, { content: e.target.value })}
                  fullWidth
                  multiline
                  minRows={2}
                  size="small"
                />
                <TextField
                  label="Minuteur (minutes)"
                  value={step.timerMinutes}
                  onChange={(e) => patchRow(setSteps, i, { timerMinutes: e.target.value })}
                  sx={{ width: 180 }}
                  size="small"
                  placeholder="vide = pas de minuteur"
                />
              </Stack>
              <Stack>
                <IconButton
                  size="small"
                  aria-label="monter l'étape"
                  onClick={() => setSteps((list) => move(list, i, -1))}
                  disabled={i === 0}
                >
                  <ArrowUpwardIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="descendre l'étape"
                  onClick={() => setSteps((list) => move(list, i, 1))}
                  disabled={i === steps.length - 1}
                >
                  <ArrowDownwardIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="supprimer l'étape"
                  onClick={() => setSteps((list) => list.filter((_, j) => j !== i))}
                  disabled={steps.length === 1}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Stack>
          ))}
          <Button
            startIcon={<AddIcon />}
            onClick={() => setSteps((list) => [...list, newStep()])}
            sx={{ alignSelf: 'flex-start' }}
          >
            Ajouter une étape
          </Button>
        </Stack>
      </Paper>

      <Button
        type="submit"
        variant="contained"
        size="large"
        startIcon={<SaveIcon />}
        disabled={submitting}
        sx={{ alignSelf: 'flex-start' }}
      >
        {submitting ? 'Enregistrement…' : 'Enregistrer la recette'}
      </Button>
    </Stack>
  );
}
