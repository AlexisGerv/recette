// Remplit la base avec des recettes de test.
// Usage : npm run seed   (après npm run init-db)
const db = require('../src/db');

const recipes = [
  {
    title: 'Crêpes de Mamie',
    description: 'La recette transmise de génération en génération. Une pâte simple, sans repos obligatoire, pour des crêpes fines et moelleuses.',
    category: 'Dessert',
    base_servings: 4,
    prep_minutes: 10,
    cook_minutes: 20,
    notes: 'Pour des crêpes encore plus moelleuses, remplacer un quart du lait par de la bière.',
    ingredients: [
      { name: 'Farine', quantity: 250, unit: 'g' },
      { name: 'Œufs', quantity: 4, unit: null },
      { name: 'Lait', quantity: 500, unit: 'ml' },
      { name: 'Beurre fondu', quantity: 50, unit: 'g' },
      { name: 'Sucre', quantity: 2, unit: 'c. à soupe' },
      { name: 'Sel', quantity: 1, unit: 'pincée' },
    ],
    steps: [
      { content: 'Mélanger la farine, le sucre et le sel dans un saladier. Creuser un puits.', timer_seconds: null },
      { content: 'Casser les œufs dans le puits et commencer à mélanger au fouet.', timer_seconds: null },
      { content: 'Verser le lait petit à petit en fouettant pour éviter les grumeaux, puis ajouter le beurre fondu.', timer_seconds: null },
      { content: 'Laisser reposer la pâte (facultatif mais recommandé).', timer_seconds: 1800 },
      { content: 'Cuire chaque crêpe dans une poêle chaude légèrement beurrée, environ 1 minute par face.', timer_seconds: 60 },
    ],
  },
  {
    title: 'Gratin dauphinois',
    description: 'Un classique réconfortant : pommes de terre fondantes, crème et une pointe d\'ail.',
    category: 'Plat principal',
    base_servings: 6,
    prep_minutes: 25,
    cook_minutes: 75,
    notes: 'Pas de fromage dans le vrai gratin dauphinois — mais personne ne dira rien si tu en ajoutes.',
    ingredients: [
      { name: 'Pommes de terre à chair ferme', quantity: 1.5, unit: 'kg' },
      { name: 'Crème entière liquide', quantity: 500, unit: 'ml' },
      { name: 'Lait', quantity: 250, unit: 'ml' },
      { name: 'Ail', quantity: 2, unit: 'gousses' },
      { name: 'Beurre', quantity: 30, unit: 'g' },
      { name: 'Noix de muscade', quantity: null, unit: null },
      { name: 'Sel, poivre', quantity: null, unit: null },
    ],
    steps: [
      { content: 'Préchauffer le four à 160 °C. Frotter un plat à gratin avec une gousse d\'ail puis le beurrer.', timer_seconds: null },
      { content: 'Éplucher les pommes de terre et les couper en fines rondelles (sans les laver : l\'amidon lie le gratin).', timer_seconds: null },
      { content: 'Porter à frémissement le lait, la crème, l\'ail haché, sel, poivre et muscade.', timer_seconds: null },
      { content: 'Disposer les pommes de terre en couches dans le plat et verser le mélange chaud dessus.', timer_seconds: null },
      { content: 'Enfourner et cuire jusqu\'à ce que le dessus soit doré et les pommes de terre fondantes.', timer_seconds: 4500 },
    ],
  },
  {
    title: 'Pâte brisée maison',
    description: 'Base de toutes les tartes salées et sucrées de la famille. Rapide et inratable.',
    category: 'Pâte',
    base_servings: 6,
    prep_minutes: 10,
    cook_minutes: null,
    notes: 'Pour une version sucrée, ajouter 2 c. à soupe de sucre.',
    ingredients: [
      { name: 'Farine', quantity: 250, unit: 'g' },
      { name: 'Beurre froid', quantity: 125, unit: 'g' },
      { name: 'Eau froide', quantity: 50, unit: 'ml' },
      { name: 'Sel', quantity: 0.5, unit: 'c. à café' },
    ],
    steps: [
      { content: 'Sabler la farine, le sel et le beurre coupé en dés du bout des doigts.', timer_seconds: null },
      { content: 'Ajouter l\'eau froide et former une boule sans trop travailler la pâte.', timer_seconds: null },
      { content: 'Filmer et laisser reposer au réfrigérateur.', timer_seconds: 1800 },
    ],
  },
  {
    title: 'Soupe à l\'oignon gratinée',
    description: 'Oignons longuement caramélisés, bouillon parfumé et croûtons gratinés au comté.',
    category: 'Entrée',
    base_servings: 4,
    prep_minutes: 15,
    cook_minutes: 50,
    notes: null,
    ingredients: [
      { name: 'Oignons jaunes', quantity: 6, unit: null },
      { name: 'Beurre', quantity: 40, unit: 'g' },
      { name: 'Bouillon de volaille', quantity: 1, unit: 'L' },
      { name: 'Vin blanc sec', quantity: 100, unit: 'ml' },
      { name: 'Pain de campagne', quantity: 4, unit: 'tranches' },
      { name: 'Comté râpé', quantity: 100, unit: 'g' },
    ],
    steps: [
      { content: 'Émincer les oignons et les faire fondre à feu doux dans le beurre jusqu\'à caramélisation.', timer_seconds: 1500 },
      { content: 'Déglacer au vin blanc, puis ajouter le bouillon et laisser mijoter.', timer_seconds: 1200 },
      { content: 'Verser dans des bols, poser le pain dessus, couvrir de comté et gratiner sous le gril.', timer_seconds: 300 },
    ],
  },
  {
    title: 'Pain de campagne au levain',
    description: 'Le pain du week-end : croûte épaisse, mie alvéolée.',
    category: 'Pain',
    base_servings: 8,
    prep_minutes: 30,
    cook_minutes: 45,
    notes: 'Le temps de pousse dépend de la température de la pièce : se fier au volume (doublé) plus qu\'au minuteur.',
    ingredients: [
      { name: 'Farine T80', quantity: 500, unit: 'g' },
      { name: 'Eau', quantity: 350, unit: 'ml' },
      { name: 'Levain actif', quantity: 100, unit: 'g' },
      { name: 'Sel', quantity: 10, unit: 'g' },
    ],
    steps: [
      { content: 'Mélanger farine et eau, laisser reposer (autolyse).', timer_seconds: 2700 },
      { content: 'Ajouter le levain et le sel, pétrir quelques minutes.', timer_seconds: 600 },
      { content: 'Première pousse à température ambiante, avec quelques rabats.', timer_seconds: 10800 },
      { content: 'Façonner, puis seconde pousse au réfrigérateur (idéalement une nuit).', timer_seconds: null },
      { content: 'Cuire en cocotte préchauffée à 240 °C.', timer_seconds: 2700 },
    ],
  },
  {
    title: 'Sauce tomate de l\'été',
    description: 'À faire en grande quantité quand les tomates sont au top, puis à congeler.',
    category: 'Sauce',
    base_servings: 4,
    prep_minutes: 15,
    cook_minutes: 40,
    notes: 'Se congèle très bien en portions.',
    ingredients: [
      { name: 'Tomates bien mûres', quantity: 1, unit: 'kg' },
      { name: 'Oignon', quantity: 1, unit: null },
      { name: 'Ail', quantity: 2, unit: 'gousses' },
      { name: 'Huile d\'olive', quantity: 3, unit: 'c. à soupe' },
      { name: 'Basilic frais', quantity: 1, unit: 'bouquet' },
      { name: 'Sucre', quantity: 1, unit: 'pincée' },
    ],
    steps: [
      { content: 'Faire revenir l\'oignon émincé et l\'ail dans l\'huile d\'olive.', timer_seconds: 300 },
      { content: 'Ajouter les tomates concassées et le sucre, saler.', timer_seconds: null },
      { content: 'Laisser mijoter à découvert en remuant de temps en temps.', timer_seconds: 2100 },
      { content: 'Ajouter le basilic ciselé hors du feu.', timer_seconds: null },
    ],
  },
  {
    title: 'Cookies aux deux chocolats',
    description: 'Croquants dehors, fondants dedans. La fournée disparaît en général avant d\'avoir refroidi.',
    category: 'Pâtisserie',
    base_servings: 12,
    prep_minutes: 15,
    cook_minutes: 12,
    notes: 'La pâte se congèle très bien en boules : cuisson directe sans décongélation, +2 minutes.',
    ingredients: [
      { name: 'Farine', quantity: 220, unit: 'g' },
      { name: 'Beurre mou', quantity: 125, unit: 'g' },
      { name: 'Sucre roux', quantity: 120, unit: 'g' },
      { name: 'Œuf', quantity: 1, unit: null },
      { name: 'Chocolat noir en pépites', quantity: 100, unit: 'g' },
      { name: 'Chocolat au lait en pépites', quantity: 100, unit: 'g' },
      { name: 'Levure chimique', quantity: 0.5, unit: 'sachet' },
      { name: 'Sel', quantity: 1, unit: 'pincée' },
    ],
    steps: [
      { content: 'Préchauffer le four à 180 °C. Crémer le beurre mou et le sucre roux.', timer_seconds: null },
      { content: 'Ajouter l\'œuf, puis la farine, la levure et le sel. Incorporer les pépites.', timer_seconds: null },
      { content: 'Former des boules de pâte espacées sur une plaque.', timer_seconds: null },
      { content: 'Cuire : les bords doivent être dorés et le centre encore souple.', timer_seconds: 660 },
    ],
  },
  {
    title: 'Kir pétillant',
    description: 'L\'apéritif des grandes occasions familiales.',
    category: 'Cocktails/Boisson',
    base_servings: 6,
    prep_minutes: 5,
    cook_minutes: null,
    notes: 'Verser la crème de cassis en premier, sinon elle reste au fond.',
    ingredients: [
      { name: 'Crémant de Bourgogne bien frais', quantity: 750, unit: 'ml' },
      { name: 'Crème de cassis', quantity: 90, unit: 'ml' },
    ],
    steps: [
      { content: 'Verser la crème de cassis dans chaque flûte.', timer_seconds: null },
      { content: 'Compléter doucement avec le crémant et servir aussitôt.', timer_seconds: null },
    ],
  },
  {
    title: 'Gougères au comté',
    description: 'Petits choux salés au fromage, parfaits pour l\'apéritif.',
    category: 'Apéritif',
    base_servings: 6,
    prep_minutes: 20,
    cook_minutes: 25,
    notes: 'Ne pas ouvrir le four pendant la cuisson, les choux retomberaient.',
    ingredients: [
      { name: 'Eau', quantity: 250, unit: 'ml' },
      { name: 'Beurre', quantity: 80, unit: 'g' },
      { name: 'Farine', quantity: 150, unit: 'g' },
      { name: 'Œufs', quantity: 4, unit: null },
      { name: 'Comté râpé', quantity: 120, unit: 'g' },
      { name: 'Sel', quantity: 0.5, unit: 'c. à café' },
    ],
    steps: [
      { content: 'Préchauffer le four à 200 °C. Porter à ébullition l\'eau, le beurre et le sel.', timer_seconds: null },
      { content: 'Hors du feu, ajouter la farine d\'un coup et dessécher la panade à feu doux.', timer_seconds: 120 },
      { content: 'Incorporer les œufs un à un, puis le comté.', timer_seconds: null },
      { content: 'Dresser des petits tas sur une plaque et enfourner.', timer_seconds: 1500 },
    ],
  },
];

const insertRecipe = db.prepare(`
  INSERT INTO recipes (title, description, category, base_servings, prep_minutes, cook_minutes, notes)
  VALUES (@title, @description, @category, @base_servings, @prep_minutes, @cook_minutes, @notes)
`);
const insertIngredient = db.prepare(`
  INSERT INTO ingredients (recipe_id, name, quantity, unit, position)
  VALUES (?, ?, ?, ?, ?)
`);
const insertStep = db.prepare(`
  INSERT INTO steps (recipe_id, content, timer_seconds, position)
  VALUES (?, ?, ?, ?)
`);

const count = db.prepare('SELECT COUNT(*) AS n FROM recipes').get().n;
if (count > 0) {
  console.error(`La base contient déjà ${count} recette(s) — seed annulé.`);
  process.exit(1);
}

const seedAll = db.transaction(() => {
  for (const r of recipes) {
    const { lastInsertRowid: id } = insertRecipe.run({
      title: r.title,
      description: r.description,
      category: r.category,
      base_servings: r.base_servings,
      prep_minutes: r.prep_minutes,
      cook_minutes: r.cook_minutes,
      notes: r.notes,
    });
    r.ingredients.forEach((ing, i) => insertIngredient.run(id, ing.name, ing.quantity, ing.unit, i));
    r.steps.forEach((s, i) => insertStep.run(id, s.content, s.timer_seconds, i));
  }
});

seedAll();
console.log(`${recipes.length} recettes insérées.`);
