# Recettes familiales

Site web privé de recettes familiales, auto-hébergé sur Raspberry Pi 5, réseau local uniquement.
Document de référence : [projet.md](projet.md).

**Stack** : React + Vite + MUI + Lexical (front) · Express + better-sqlite3 (back) · SQLite

## Structure

```
server/   API Express + base SQLite (recettes.db)
client/   Front React (Vite)
```

## Démarrage (développement)

```bash
# 1. Backend
cd server
npm install
npm run init-db     # crée recettes.db depuis schema.sql
npm run seed        # recettes de test (optionnel)
npm run dev         # API sur http://localhost:3001

# 2. Front (autre terminal)
cd client
npm install
npm run dev         # http://localhost:5173, /api proxifié vers :3001
```

## Production sur le Raspberry Pi

Option 1 de projet.md §2 : Express sert le build statique du front et l'API, un seul process gardé en vie par PM2.

```bash
# Build du front (client/dist est servi automatiquement par Express)
cd client && npm install && npm run build

# Base de données (première fois seulement)
cd ../server && npm install
npm run init-db && npm run seed

# Lancement avec PM2
sudo npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup          # suivre l'instruction affichée pour le démarrage au boot
```

Le site est alors accessible sur `http://<ip-du-pi>:3001` depuis le réseau local.

## API

| Méthode | Route | Rôle |
|---------|-------|------|
| `GET` | `/api/recipes` | Liste (filtres : `?category=` et `?q=`) |
| `GET` | `/api/recipes/:id` | Détail + ingrédients + étapes |
| `POST` | `/api/recipes` | Créer une recette |
| `PUT` | `/api/recipes/:id` | Modifier une recette |
| `DELETE` | `/api/recipes/:id` | Supprimer (cascade ingrédients + étapes) |
