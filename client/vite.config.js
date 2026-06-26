import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // En dev, les appels /api sont relayés vers l'API Express.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
