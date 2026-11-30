import { defineConfig } from 'vitest/config';
import { loadEnv, type ViteDevServer, type PreviewServer } from 'vite';
import react from '@vitejs/plugin-react';
import { createMovieHandler } from './api/movies.mjs';
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), ['OMDB_', 'GEMINI_']);
  const handler = createMovieHandler({getKey: () => env.OMDB_API_KEY || process.env.OMDB_API_KEY});
  const mount = (server: ViteDevServer | PreviewServer) => {server.middlewares.use('/api/movies', handler);};
  return {plugins:[react(),{name:'movie-api',configureServer:mount,configurePreviewServer:mount}],test:{environment:'jsdom',include:['src/**/*.test.tsx','server/**/*.test.mjs'],setupFiles:['./src/test/setup.ts']}};
});
