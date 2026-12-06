import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { evaluateDareImageOnServer } from './src/services/openaiVisionShared.ts';

function localAiDareApiPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    name: 'local-ai-dare-api',
    configureServer(server) {
      server.middlewares.use('/api/evaluate-dare', (req, res, next) => {
        if (req.method !== 'POST') return next();

        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
        });

        req.on('end', async () => {
          try {
            const parsed = JSON.parse(rawBody || '{}');
            const { imageDataUrl, dareDescription } = parsed;

            if (!imageDataUrl || typeof imageDataUrl !== 'string') {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Missing imageDataUrl' }));
              return;
            }

            const outcome = await evaluateDareImageOnServer({
              imageDataUrl,
              dareDescription: String(dareDescription || 'Party Dare Challenge'),
              geminiKeys: [
                env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '',
                env.GEMINI_API_KEY_FALLBACK || process.env.GEMINI_API_KEY_FALLBACK || ''
              ],
              openaiKeys: [
                env.OPENAI_API_KEY || process.env.OPENAI_API_KEY || '',
                env.OPENAI_API_KEY_FALLBACK || process.env.OPENAI_API_KEY_FALLBACK || ''
              ]
            });

            res.setHeader('Content-Type', 'application/json');
            if (!outcome.ok) {
              res.statusCode = 502;
              res.end(JSON.stringify({ error: outcome.error }));
              return;
            }

            res.statusCode = 200;
            res.end(JSON.stringify(outcome.result));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err?.message || 'Server error' }));
          }
        });
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), localAiDareApiPlugin(mode)],
}));
