import { fileURLToPath } from 'node:url';
import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { converixSandbox } from './sandbox-api/server';

/**
 * Serves the Converix sandbox stand-in (sandbox-api/server.ts) next to the app,
 * so `npm run dev` starts the whole stack in one command, locally and in Builder.
 */
function sandbox(): Plugin {
  const mount = (server: { middlewares: Connect.Server }) => {
    server.middlewares.use('/converix-sandbox/v1', (req, res) => {
      void converixSandbox(req, res);
    });
  };
  return { name: 'converix-sandbox', configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig({
  plugins: [react(), sandbox()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
