import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { createUnifiedApiMiddleware } from './src/services/unifiedServerApi.mjs';

function unifiedApiDevPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '');
  const middleware = createUnifiedApiMiddleware(env);

  return {
    name: 'unified-api-dev-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void middleware(req, res, next);
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), unifiedApiDevPlugin(mode)],
}));
