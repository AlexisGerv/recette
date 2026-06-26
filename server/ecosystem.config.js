// Config PM2 pour le Raspberry Pi (projet.md §2) :
//   pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'recettes',
      script: 'src/index.js',
      cwd: __dirname,
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
    },
  ],
};
