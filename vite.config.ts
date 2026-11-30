import { defineConfig } from 'vitest/config';
import { loadEnv, type ViteDevServer, type PreviewServer } from 'vite';
import react from '@vitejs/plugin-react';
import { createMovieHandler } from './api/movies.mjs';
import { createRecommendHandler } from './api/recommend.mjs';
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), ['OMDB_', 'GEMINI_']);
  const handler = createMovieHandler({getKey: () => env.OMDB_API_KEY || process.env.OMDB_API_KEY});
  const recommend = createRecommendHandler({getGeminiKey:()=>env.GEMINI_API_KEY || process.env.GEMINI_API_KEY,getOmdbKey:()=>env.OMDB_API_KEY || process.env.OMDB_API_KEY,getModel:()=>env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'});
  const mount = (server: ViteDevServer | PreviewServer) => {server.middlewares.use('/api/movies', handler);server.middlewares.use('/api/recommend', recommend);};
  return {plugins:[react(),{name:'movie-api',configureServer:mount,configurePreviewServer:mount}],test:{environment:'jsdom',include:['src/**/*.test.tsx','server/**/*.test.mjs'],setupFiles:['./src/test/setup.ts']}};
});
