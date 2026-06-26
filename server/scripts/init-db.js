// Initialise la base : exécute schema.sql une seule fois.
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'recettes.db');

if (fs.existsSync(dbPath)) {
  console.error(`La base existe déjà : ${dbPath}`);
  console.error('Supprime-la d\'abord si tu veux repartir de zéro.');
  process.exit(1);
}

const db = new Database(dbPath);
db.exec(fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8'));
db.close();

console.log(`Base initialisée : ${dbPath}`);
