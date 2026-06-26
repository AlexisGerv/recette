# Site de recettes familiales — Document de projet

Document de référence du projet : objectifs, architecture, conception du site et base de données.

**Stack** : React JS + MUI + Lexical (front) · Express + SQLite via better-sqlite3 (back)
**Hébergement** : Raspberry Pi 5 (Raspberry Pi OS Bookworm), accès en réseau local uniquement
**Pas d'authentification** : le réseau local fait office de barrière d'accès.

---

## 1. Objectif et contexte

Site web privé de recettes familiales, accessible uniquement sur le réseau domestique, auto-hébergé sur un Raspberry Pi 5. Projet personnel / loisir.

### Objectifs de conception

- Navigation simple par catégorie, avec des cartes de recettes.
- Par recette :
  - ajustement des quantités d'ingrédients (scaling), 4 portions par défaut ;
  - instructions étape par étape avec cases à cocher et suivi de progression ;
  - minuteur à rebours par étape.
- Formulaire de création de recette simple mais détaillé.
- Recherche simple.
- Aucun système de connexion / authentification.

### Catégories

Entrée · Plat principal · Dessert · Pâtisserie · Pâte · Sauce · Pain · Apéritif · Cocktails/Boisson

---

## 2. Architecture générale

L'application est séparée en deux parties (contrairement à l'ancienne approche Next.js monolithique) :

```
┌─────────────────────────┐        HTTP/JSON        ┌─────────────────────────┐
│   Front  (React + Vite) │ ─────────────────────►  │   Back  (Express)       │
│   MUI + Lexical         │ ◄─────────────────────  │   better-sqlite3        │
│   React Router          │       /api/...          │                         │
└─────────────────────────┘                         └───────────┬─────────────┘
                                                                 │
                                                          ┌──────▼──────┐
                                                          │  SQLite     │
                                                          │ recettes.db │
                                                          └─────────────┘
```

### Sur le Raspberry Pi

Deux options de service :

1. **Express sert tout** : le build statique de React (`express.static`) et l'API sur `/api`. Le plus simple, un seul process.
2. **Nginx en frontal** : sert le build statique et fait du reverse proxy vers Express pour `/api`. Plus proche d'une config de prod classique.

Pour un usage familial en réseau local, l'option 1 suffit largement. PM2 garde le process Express en vie.

---

## 3. Conception du front

### Pages / routes (React Router)

| Route | Page | Contenu |
|-------|------|---------|
| `/` | Accueil | Navigation par catégories + cartes de recettes |
| `/categorie/:nom` | Catégorie | Liste des recettes d'une catégorie |
| `/recette/:id` | Détail | Scaling des portions, étapes, minuteurs |
| `/nouvelle` | Création | Formulaire de nouvelle recette |
| `/recette/:id/modifier` | Édition | Même formulaire, pré-rempli |
| `/recherche?q=...` | Résultats | Résultats de recherche |

### Composants clés

- **CategoryNav** : navigation entre les catégories.
- **RecipeCard** : carte d'aperçu (titre, image, catégorie, temps).
- **ServingsAdjuster** : sélecteur de portions qui recalcule les quantités à la volée.
- **IngredientList** : liste des ingrédients avec quantités recalculées.
- **StepList** : étapes avec cases à cocher et barre de progression.
- **StepTimer** : minuteur à rebours par étape (basé sur `timer_seconds`).
- **RecipeForm** : formulaire de création/édition, avec lignes dynamiques d'ingrédients et d'étapes, et éditeur Lexical pour les textes riches.
- **SearchBar** : barre de recherche dans le header.

### Logique de scaling (côté front)

```js
quantiteAffichee = quantity * (portionsVoulues / base_servings);
```

Le suivi de progression (cases cochées) et l'état des minuteurs vivent dans l'état React, ils ne sont pas persistés en base.

### Lexical

Utilisé pour les textes riches (description de la recette, contenu des étapes). Le contenu est stocké en JSON natif Lexical dans la base. À l'affichage : soit un éditeur Lexical en lecture seule, soit une conversion en HTML.

---

## 4. Conception du back (API Express)

### Endpoints

| Méthode | Route | Rôle |
|---------|-------|------|
| `GET` | `/api/recipes` | Liste (filtres : `?category=` et `?q=`) |
| `GET` | `/api/recipes/:id` | Détail d'une recette + ingrédients + étapes |
| `POST` | `/api/recipes` | Créer une recette |
| `PUT` | `/api/recipes/:id` | Modifier une recette |
| `DELETE` | `/api/recipes/:id` | Supprimer une recette (cascade ingrédients + étapes) |

### Flux de données

```
React (fetch) → Express (route) → better-sqlite3 (requête) → SQLite → réponse JSON
```

### Bonnes pratiques

- Toujours utiliser des **requêtes préparées** (`db.prepare(...)`) avec paramètres `?` pour éviter les injections SQL.
- Réactiver `foreign_keys` à chaque ouverture de connexion (voir section 7).
- Envelopper création/édition d'une recette (recette + ingrédients + étapes) dans une **transaction** pour garder la cohérence.

---

## 5. Base de données — Vue d'ensemble

Trois tables :

| Table | Rôle |
|-------|------|
| `recipes` | Les recettes (titre, description, catégorie, portions...) |
| `ingredients` | Les ingrédients, liés à une recette |
| `steps` | Les étapes, liées à une recette, avec minuteur optionnel |

Les ingrédients et les étapes sont rattachés à une recette par une clé étrangère avec `ON DELETE CASCADE` : supprimer une recette supprime automatiquement tout ce qui lui est associé.

---

## 6. Schéma SQL

```sql
-- ============================================================
--  Site de recettes familiales - Schéma SQLite
--  À exécuter une fois pour initialiser la base.
-- ============================================================

-- Active les clés étrangères (désactivées par défaut dans SQLite)
PRAGMA foreign_keys = ON;

-- Mode WAL : meilleures performances en lecture/écriture concurrente,
-- bien adapté à un petit serveur comme le Raspberry Pi.
PRAGMA journal_mode = WAL;


-- ============================================================
--  Table : recipes
-- ============================================================
CREATE TABLE recipes (
  id            INTEGER PRIMARY KEY,
  title         TEXT    NOT NULL,
  description   TEXT,                       -- contenu Lexical (JSON sérialisé) ou NULL
  category      TEXT    NOT NULL CHECK (category IN (
                  'Entrée',
                  'Plat principal',
                  'Dessert',
                  'Pâtisserie',
                  'Pâte',
                  'Sauce',
                  'Pain',
                  'Apéritif',
                  'Cocktails/Boisson'
                )),
  base_servings INTEGER NOT NULL DEFAULT 4 CHECK (base_servings > 0),

  -- Champs optionnels (supprime-les si tu n'en veux pas) :
  prep_minutes  INTEGER,                    -- temps de préparation
  cook_minutes  INTEGER,                    -- temps de cuisson
  notes         TEXT,                       -- astuces, variantes
  image_path    TEXT,                       -- nom/chemin de l'image

  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);


-- ============================================================
--  Table : ingredients
--  Quantité en REAL pour permettre le scaling (0.5, 1.5, etc.)
-- ============================================================
CREATE TABLE ingredients (
  id        INTEGER PRIMARY KEY,
  recipe_id INTEGER NOT NULL,
  name      TEXT    NOT NULL,
  quantity  REAL,                           -- NULL = "à volonté" / "selon le goût"
  unit      TEXT,                           -- g, ml, c. à soupe, pincée... NULL si aucune
  position  INTEGER NOT NULL DEFAULT 0,     -- ordre d'affichage
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);


-- ============================================================
--  Table : steps
--  timer_seconds permet le minuteur par étape.
-- ============================================================
CREATE TABLE steps (
  id            INTEGER PRIMARY KEY,
  recipe_id     INTEGER NOT NULL,
  content       TEXT    NOT NULL,           -- texte de l'étape (Lexical JSON ou texte simple)
  timer_seconds INTEGER,                    -- durée du minuteur en secondes, NULL si aucun
  position      INTEGER NOT NULL DEFAULT 0, -- ordre des étapes
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);


-- ============================================================
--  Index pour accélérer les requêtes courantes
-- ============================================================
CREATE INDEX idx_ingredients_recipe ON ingredients(recipe_id);
CREATE INDEX idx_steps_recipe       ON steps(recipe_id);
CREATE INDEX idx_recipes_category   ON recipes(category);


-- ============================================================
--  Trigger : met à jour updated_at à chaque modification
--  (SQLite ne le fait pas automatiquement)
-- ============================================================
CREATE TRIGGER trg_recipes_updated_at
AFTER UPDATE ON recipes
FOR EACH ROW
BEGIN
  UPDATE recipes SET updated_at = datetime('now') WHERE id = OLD.id;
END;
```

---

## 7. Choix de conception (base de données)

### Les catégories
Gérées par une contrainte `CHECK` (SQLite n'a pas de type ENUM). Une catégorie hors liste est refusée par la base, ce qui garde les données propres.

### Le scaling des portions
`quantity` est en `REAL` pour gérer les demi et quarts après recalcul. `base_servings` vaut 4 par défaut, et le `CHECK (base_servings > 0)` évite une division par zéro lors du scaling.

### Les minuteurs
`timer_seconds` sur chaque étape, en secondes, `NULL` quand l'étape n'a pas de minuteur.

### Lexical
`description` (recette) et `content` (étape) sont en `TEXT` et accueillent le JSON natif de Lexical. Stocker du HTML à la place fonctionne aussi, le type ne change pas.

### Champs optionnels
`prep_minutes`, `cook_minutes`, `notes` et `image_path` sont facultatifs. Retire-les si tu n'en as pas besoin.

---

## 8. Initialiser la base

Avec `better-sqlite3` :

```js
const Database = require('better-sqlite3');
const fs = require('fs');

const db = new Database('recettes.db');
db.exec(fs.readFileSync('./schema.sql', 'utf8'));

console.log('Base initialisée.');
```

À chaque ouverture de connexion dans l'app Express, réactive les PRAGMA (celui du fichier ne vaut que pour l'exécution du schéma) :

```js
const db = new Database('recettes.db');
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');
```

---

## 9. Recherche

Pour une recherche simple, un `LIKE` sur le titre suffit :

```sql
SELECT * FROM recipes WHERE title LIKE '%' || ? || '%';
```

Pour chercher aussi dans les ingrédients et les descriptions, SQLite propose **FTS5** (full-text search natif), plus performant. À ajouter via une table virtuelle quand le besoin se présente.

---

## 10. À faire ensuite

- [x] Backend Express (routes CRUD recettes / ingrédients / étapes) — `server/`
- [x] Fichier d'init avec des recettes de test (seed) — `server/scripts/init-db.js` + `seed.js`
- [x] Front React + Vite + MUI (pages et composants ci-dessus) — `client/`
- [x] Intégration de Lexical dans le formulaire de création (description ; les étapes restent en texte simple, le schéma accepte les deux)
- [x] Recherche (LIKE puis FTS5 si besoin) — LIKE sur le titre, FTS5 à ajouter si besoin
- [ ] Déploiement sur le Raspberry Pi (Express + PM2, éventuellement Nginx) — voir README.md