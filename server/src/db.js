const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'recettes.db');

const db = new Database(DB_PATH);

// Les PRAGMA du schéma ne valent que pour son exécution :
// on les réactive à chaque ouverture de connexion (projet.md §8).
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

module.exports = db;
