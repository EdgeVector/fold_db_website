import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function documentRoutes(server) {
  // Match production document routes before Vite's React fallback.
  server.middlewares.use((req, _res, next) => {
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
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url?.split('?')[0] === '/assets/ambient.js') req.url = '/src/ambient.js';
          if (/^\/explore(?:\/index\.html|\/)?(?:\?|$)/.test(req.url || '')) req.url = '/index.html';
          next();
        });
        documentRoutes(server);
      },
      configurePreviewServer: documentRoutes,
    },
  ],
  base: '/',
  build: {
    rollupOptions: {
      input: { main: 'index.html', ambient: 'src/ambient.js' },
      output: {
        entryFileNames: chunk => chunk.name === 'ambient' ? 'assets/ambient.js' : 'assets/[name]-[hash].js',
      },
    },
  },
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
