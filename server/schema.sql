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
