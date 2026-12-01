import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function documentRoutes(server) {
  // Match production document routes before Vite's React fallback.
  server.middlewares.use((req, _res, next) => {
    if (/^\/explore\/?(?:\?|$)/.test(req.url || '')) {
      req.url = req.url.replace(/^\/explore\/?/, '/explore/index.html');
    }
    if (/^\/cloud\/(privacy|terms)\/?(?:\?|$)/.test(req.url || '')) {
      req.url = req.url.replace(/^\/cloud\/(privacy|terms)\/?/, '/cloud/$1/index.html');
    }
    next();
  });
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'explore-document-route',
      configureServer: documentRoutes,
      configurePreviewServer: documentRoutes,
    },
  ],
  base: '/',
  server: {
    port: 5175,
    proxy: {
      '/api/registry/lists': {
        target: 'https://lastdb-app-registry-prod-152335099025.s3.us-east-1.amazonaws.com',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/registry\/lists/, '/v1/lists'),
      },
    },
  },
  // react-helmet-async is CJS; force Vite to bundle it for SSR prerender.
  ssr: {
    noExternal: ['react-helmet-async'],
  },
});
