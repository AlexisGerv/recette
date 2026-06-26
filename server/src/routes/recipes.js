const express = require('express');
const db = require('../db');

const router = express.Router();

const CATEGORIES = [
  'Entrée',
  'Plat principal',
  'Dessert',
  'Pâtisserie',
  'Pâte',
  'Sauce',
  'Pain',
  'Apéritif',
  'Cocktails/Boisson',
];

// ------------------------------------------------------------
// Validation du corps d'une recette (POST / PUT)
// Retourne { error } ou { recipe, ingredients, steps } normalisés.
// ------------------------------------------------------------
function parseRecipeBody(body) {
  if (!body || typeof body !== 'object') return { error: 'Corps de requête manquant.' };

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) return { error: 'Le titre est obligatoire.' };

  if (!CATEGORIES.includes(body.category)) {
    return { error: `Catégorie invalide. Valeurs possibles : ${CATEGORIES.join(', ')}` };
  }

  const baseServings = body.base_servings == null ? 4 : Number(body.base_servings);
  if (!Number.isInteger(baseServings) || baseServings <= 0) {
    return { error: 'base_servings doit être un entier strictement positif.' };
  }

  const optionalInt = (v, field) => {
    if (v == null || v === '') return { value: null };
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0) return { error: `${field} doit être un entier positif ou nul.` };
    return { value: n };
  };

  const prep = optionalInt(body.prep_minutes, 'prep_minutes');
  if (prep.error) return { error: prep.error };
  const cook = optionalInt(body.cook_minutes, 'cook_minutes');
  if (cook.error) return { error: cook.error };

  const ingredients = [];
  if (body.ingredients != null) {
    if (!Array.isArray(body.ingredients)) return { error: 'ingredients doit être un tableau.' };
    for (const [i, ing] of body.ingredients.entries()) {
      const name = typeof ing?.name === 'string' ? ing.name.trim() : '';
      if (!name) return { error: `Ingrédient n°${i + 1} : le nom est obligatoire.` };
      let quantity = null;
      if (ing.quantity != null && ing.quantity !== '') {
        quantity = Number(ing.quantity);
        if (!Number.isFinite(quantity) || quantity < 0) {
          return { error: `Ingrédient « ${name} » : quantité invalide.` };
        }
      }
      const unit = typeof ing.unit === 'string' && ing.unit.trim() ? ing.unit.trim() : null;
      ingredients.push({ name, quantity, unit, position: i });
    }
  }

  const steps = [];
  if (body.steps != null) {
    if (!Array.isArray(body.steps)) return { error: 'steps doit être un tableau.' };
    for (const [i, step] of body.steps.entries()) {
      const content = typeof step?.content === 'string' ? step.content : '';
      if (!content.trim()) return { error: `Étape n°${i + 1} : le contenu est obligatoire.` };
      let timerSeconds = null;
      if (step.timer_seconds != null && step.timer_seconds !== '') {
        timerSeconds = Number(step.timer_seconds);
        if (!Number.isInteger(timerSeconds) || timerSeconds <= 0) {
          return { error: `Étape n°${i + 1} : timer_seconds doit être un entier strictement positif.` };
        }
      }
      steps.push({ content, timer_seconds: timerSeconds, position: i });
    }
  }

  return {
    recipe: {
      title,
      description: typeof body.description === 'string' && body.description ? body.description : null,
      category: body.category,
      base_servings: baseServings,
      prep_minutes: prep.value,
      cook_minutes: cook.value,
      notes: typeof body.notes === 'string' && body.notes ? body.notes : null,
      image_path: typeof body.image_path === 'string' && body.image_path ? body.image_path : null,
    },
    ingredients,
    steps,
  };
}

// ------------------------------------------------------------
// Requêtes préparées
// ------------------------------------------------------------
const selectRecipe = db.prepare('SELECT * FROM recipes WHERE id = ?');
const selectIngredients = db.prepare(
  'SELECT id, name, quantity, unit, position FROM ingredients WHERE recipe_id = ? ORDER BY position, id'
);
const selectSteps = db.prepare(
  'SELECT id, content, timer_seconds, position FROM steps WHERE recipe_id = ? ORDER BY position, id'
);
const insertRecipe = db.prepare(`
  INSERT INTO recipes (title, description, category, base_servings, prep_minutes, cook_minutes, notes, image_path)
  VALUES (@title, @description, @category, @base_servings, @prep_minutes, @cook_minutes, @notes, @image_path)
`);
const updateRecipe = db.prepare(`
  UPDATE recipes SET
    title = @title, description = @description, category = @category,
    base_servings = @base_servings, prep_minutes = @prep_minutes,
    cook_minutes = @cook_minutes, notes = @notes, image_path = @image_path
  WHERE id = @id
`);
const deleteRecipe = db.prepare('DELETE FROM recipes WHERE id = ?');
const insertIngredient = db.prepare(`
  INSERT INTO ingredients (recipe_id, name, quantity, unit, position)
  VALUES (@recipe_id, @name, @quantity, @unit, @position)
`);
const insertStep = db.prepare(`
  INSERT INTO steps (recipe_id, content, timer_seconds, position)
  VALUES (@recipe_id, @content, @timer_seconds, @position)
`);
const deleteIngredients = db.prepare('DELETE FROM ingredients WHERE recipe_id = ?');
const deleteSteps = db.prepare('DELETE FROM steps WHERE recipe_id = ?');

function insertChildren(recipeId, ingredients, steps) {
  for (const ing of ingredients) insertIngredient.run({ recipe_id: recipeId, ...ing });
  for (const step of steps) insertStep.run({ recipe_id: recipeId, ...step });
}

// Création et mise à jour en transaction : la recette et ses
// ingrédients/étapes restent cohérents (projet.md §4).
const createRecipeTx = db.transaction((recipe, ingredients, steps) => {
  const { lastInsertRowid } = insertRecipe.run(recipe);
  insertChildren(lastInsertRowid, ingredients, steps);
  return lastInsertRowid;
});

const updateRecipeTx = db.transaction((id, recipe, ingredients, steps) => {
  updateRecipe.run({ id, ...recipe });
  // Remplacement complet des lignes enfants : plus simple qu'un diff.
  deleteIngredients.run(id);
  deleteSteps.run(id);
  insertChildren(id, ingredients, steps);
});

function fullRecipe(id) {
  const recipe = selectRecipe.get(id);
  if (!recipe) return null;
  recipe.ingredients = selectIngredients.all(id);
  recipe.steps = selectSteps.all(id);
  return recipe;
}

// ------------------------------------------------------------
// GET /api/recipes — liste, filtres ?category= et ?q=
// ------------------------------------------------------------
router.get('/', (req, res) => {
  const { category, q } = req.query;
  const clauses = [];
  const params = [];

  if (category) {
    clauses.push('category = ?');
    params.push(category);
  }
  if (q) {
    clauses.push('title LIKE ?');
    params.push(`%${q}%`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT * FROM recipes ${where} ORDER BY title COLLATE NOCASE`)
    .all(...params);
  res.json(rows);
});

// ------------------------------------------------------------
// GET /api/recipes/:id — détail + ingrédients + étapes
// ------------------------------------------------------------
router.get('/:id', (req, res) => {
  const recipe = fullRecipe(req.params.id);
  if (!recipe) return res.status(404).json({ error: 'Recette introuvable.' });
  res.json(recipe);
});

// ------------------------------------------------------------
// POST /api/recipes — création
// ------------------------------------------------------------
router.post('/', (req, res) => {
  const parsed = parseRecipeBody(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });

  const id = createRecipeTx(parsed.recipe, parsed.ingredients, parsed.steps);
  res.status(201).json(fullRecipe(id));
});

// ------------------------------------------------------------
// PUT /api/recipes/:id — modification
// ------------------------------------------------------------
router.put('/:id', (req, res) => {
  const existing = selectRecipe.get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Recette introuvable.' });

  const parsed = parseRecipeBody(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });

  updateRecipeTx(existing.id, parsed.recipe, parsed.ingredients, parsed.steps);
  res.json(fullRecipe(existing.id));
});

// ------------------------------------------------------------
// DELETE /api/recipes/:id — suppression (cascade en base)
// ------------------------------------------------------------
router.delete('/:id', (req, res) => {
  const { changes } = deleteRecipe.run(req.params.id);
  if (!changes) return res.status(404).json({ error: 'Recette introuvable.' });
  res.status(204).end();
});

module.exports = router;
module.exports.CATEGORIES = CATEGORIES;
