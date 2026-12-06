import { fileURLToPath } from 'node:url';
import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleConverix } from './mock-api/simulator';

/**
 * Mounts the simulated Converix dev API on the dev/preview server so the kit
 * runs as a single process (one dev command in Builder's project settings).
 * Point VITE_CONVERIX_API_URL at a real dev backend to bypass it.
 */
function converixDevApi(): Plugin {
  const mount = (server: { middlewares: Connect.Server }) => {
    server.middlewares.use('/converix-api/v1', (req, res) => {
      void handleConverix(req, res);
    });
  };
  return {
    name: 'converix-dev-api',
    configureServer: mount,
    configurePreviewServer: mount,
  };
}

export default defineConfig({
  plugins: [react(), converixDevApi()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
