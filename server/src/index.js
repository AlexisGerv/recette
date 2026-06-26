const path = require('path');
const fs = require('fs');
const express = require('express');
const recipesRouter = require('./routes/recipes');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: '2mb' }));

app.use('/api/recipes', recipesRouter);

// Option 1 de projet.md §2 : Express sert aussi le build statique du front
// (client/dist) quand il existe — un seul process sur le Raspberry Pi.
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Toute route non-API renvoie index.html (React Router gère le reste).
  app.get(/^(?!\/api\/).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Gestion d'erreurs : JSON plutôt que la page HTML par défaut d'Express.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur.' });
});

app.listen(PORT, () => {
  console.log(`API recettes démarrée sur http://localhost:${PORT}`);
});
